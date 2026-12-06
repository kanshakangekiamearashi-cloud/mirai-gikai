import { google } from "@ai-sdk/google";
import type { Database } from "@mirai-gikai/supabase";
import {
  convertToModelMessages,
  type LanguageModel,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import {
  findBillContentByDifficulty,
  findPublishedBillById,
} from "@/features/bills/server/repositories/bill-repository";
import type { BillWithContent } from "@/features/bills/shared/types";
import { getChatValidationFacts } from "@/features/chat/server/loaders/get-chat-validation-facts";
import { createAnswerValidationTransform } from "@/features/chat/server/utils/answer-validation-transform";
import {
  CHAT_MAX_STEPS,
  hasTextInLastStep,
  selectActiveChatTools,
} from "@/features/chat/server/utils/chat-step-control";
import { runCostLimitChecks } from "@/features/chat/server/utils/cost-limit-check";
import { extractGatewayCost } from "@/features/chat/server/utils/extract-gateway-cost";
import {
  SUGGEST_INTERVIEW_TOOL_NAME,
  SUGGEST_INTERVIEW_TOOL_TYPE,
} from "@/features/chat/shared/constants";
import { ChatError, ChatErrorCode } from "@/features/chat/shared/types/errors";
import { pickChatKnowledgeSource } from "@/features/chat/shared/utils/pick-chat-knowledge-source";
import { getCouncilChatDigest } from "@/features/council/server/loaders/get-council-chat-digest";
import { findPublicInterviewConfigByBillId } from "@/features/interview-config/server/repositories/interview-config-repository";
import { env } from "@/lib/env";
import {
  type CompiledPrompt,
  createPromptProvider,
  type PromptProvider,
} from "@/lib/prompt";
import { isWithinDailyCostLimit, recordChatUsage } from "./cost-tracker";
import {
  checkSystemDailyCostLimit,
  checkSystemMonthlyCostLimit,
} from "./system-cost-guard";

export type ChatMessageMetadata = {
  billContext?: BillWithContent;
  hasInterviewConfig?: boolean;
  pageContext?: {
    type: "home" | "bill";
    bills?: Array<{ id: string; name: string; summary?: string }>;
  };
  difficultyLevel: DifficultyLevelEnum;
  sessionId: string;
};

type ChatRequestParams = {
  messages: UIMessage<ChatMessageMetadata>[];
  userId: string;
  deps?: HandleChatDeps;
};

/** テスト時にモック注入するための外部依存 */
export type HandleChatDeps = {
  promptProvider?: PromptProvider;
  model?: LanguageModel;
};

type ChatUsageMetadata =
  Database["public"]["Tables"]["chat_usage_events"]["Insert"]["metadata"];

/**
 * 公開チャット（トップ／議案ページ）のデフォルトモデル。
 * Gemini の無料枠を使うため、Vercel AI Gateway 経由ではなく
 * Google AI Studio（@ai-sdk/google）経由で呼び出す。
 * API キーは GOOGLE_GENERATIVE_AI_API_KEY 環境変数から自動で読み込まれる。
 */
const DEFAULT_CHAT_MODEL = google("gemini-3.5-flash-lite");

/**
 * チャットリクエストを処理してストリーミングレスポンスを返す
 */
export async function handleChatRequest({
  messages,
  userId,
  deps,
}: ChatRequestParams) {
  const promptProvider = deps?.promptProvider ?? createPromptProvider();

  // Extract context from messages
  const context = extractChatContext(messages);

  // コスト上限チェック。上限到達なら ChatError がそのまま伝播し、
  // 確認自体に失敗した場合は runCostLimitChecks が
  // COST_LIMIT_CHECK_FAILED を投げる（フェイルクローズ: 生成を止める）。
  // AI以外の機能（議案閲覧・検索）はこのチェックの対象外。
  await runCostLimitChecks(async () => {
    // Check per-user cost limit before processing
    const isWithinLimit = await isWithinDailyCostLimit(
      userId,
      env.chat.dailyUserCostLimitUsd
    );
    if (!isWithinLimit) {
      throw new ChatError(ChatErrorCode.DAILY_COST_LIMIT_REACHED);
    }

    // Check system-wide cost limits before processing
    await checkSystemDailyCostLimit();
    await checkSystemMonthlyCostLimit();
  });

  // 議会ダイジェストはプロンプトと回答バリデータの両方で使うため、ここで
  // 一度だけ取得して使い回す。取得に失敗してもチャット自体は継続する
  // （議案情報のみで回答させ、バリデータは事実集合なしで無効化される）。
  let councilDigest = "";
  try {
    councilDigest = await getCouncilChatDigest();
  } catch (error) {
    console.error("Council chat digest fetch error:", error);
  }

  // Build prompt configuration
  const { promptName, promptResult } = await buildPrompt(
    context,
    promptProvider,
    councilDigest
  );

  // 回答バリデータの事実集合（金額・日付・議決結果の照合用）。
  // 取得できない場合は null になり、検証なしで回答が流れる（フェイルオープン。
  // ただし検証できない事実はログに残る）。
  const validationFacts = councilDigest
    ? await getChatValidationFacts(councilDigest)
    : null;
  // Model configuration
  const model = deps?.model ?? DEFAULT_CHAT_MODEL;
  const modelName =
    typeof model === "string" ? model : (model.modelId ?? "unknown");

  // Determine if interview suggestion should be enabled
  const shouldSuggestInterview = await determineShouldSuggestInterview(
    context,
    messages
  );

  // Build system prompt with interview suggestion instructions
  const pageType =
    context.pageContext?.type ?? (context.billContext ? "bill" : undefined);
  const systemPrompt = buildSystemPromptWithInterviewInstructions(
    promptResult.content,
    shouldSuggestInterview,
    pageType
  );

  // Build tools configuration
  const tools = buildTools(shouldSuggestInterview);
  const toolNames = Object.keys(tools);

  // Generate streaming response
  try {
    const result = streamText({
      model,
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
      tools,
      // 回答の金額・日付・議決結果を DB の事実集合と照合し、不一致なら
      // 定型文に差し替える（フェーズ5・段階1のバリデータ）
      experimental_transform: createAnswerValidationTransform(validationFacts),
      // ツール呼び出しのみでテキストが無い場合は、もう1ステップ回して応答文を生成させる
      stopWhen: [stepCountIs(CHAT_MAX_STEPS), hasTextInLastStep],
      prepareStep: ({ steps }) => ({
        activeTools: selectActiveChatTools(toolNames, steps),
      }),
      onFinish: async (event) => {
        try {
          const providerCost = extractGatewayCost(event.steps);
          await recordChatUsage({
            userId,
            sessionId: context.sessionId || undefined,
            promptName,
            model: modelName,
            usage: event.totalUsage,
            costUsd: providerCost,
            metadata: buildUsageMetadata(context, event),
          });
        } catch (usageError) {
          console.error("Failed to record chat usage:", usageError);
        }
      },
      experimental_telemetry: {
        isEnabled: true,
        functionId: promptName,
        metadata: buildTelemetryMetadata(context, promptResult, userId),
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("LLM generation error:", error);
    throw new ChatError(
      ChatErrorCode.LLM_GENERATION_FAILED,
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * メッセージから最初のメタデータを抽出してコンテキストを作成
 */
function extractChatContext(
  messages: UIMessage<ChatMessageMetadata>[]
): ChatMessageMetadata {
  const metadata = messages[0]?.metadata;

  return {
    billContext: metadata?.billContext,
    hasInterviewConfig: metadata?.hasInterviewConfig,
    pageContext: metadata?.pageContext,
    difficultyLevel: (metadata?.difficultyLevel ||
      "normal") as DifficultyLevelEnum,
    sessionId: metadata?.sessionId || "",
  };
}

/**
 * コンテキストに基づいてプロンプトを組み立てる
 */
async function buildPrompt(
  context: ChatMessageMetadata,
  promptProvider: PromptProvider,
  councilDigest: string
) {
  // Determine prompt name
  const promptName =
    context.pageContext?.type === "home"
      ? "top-chat-system"
      : `bill-chat-system-${context.difficultyLevel}`;

  // Prepare prompt variables
  // bill 関連の変数はクライアント側のメタデータを信頼せず、必ずサーバー側で再取得した
  // 公開済みデータのみから組み立てる（管理画面トグルの強制と非公開ナレッジ流出防止）。
  // 公開済み bill が引けない場合は bill コンテキスト自体を空にする。
  let variables: Record<string, string>;
  if (context.pageContext?.type === "home") {
    variables = {
      billSummary: JSON.stringify(context.pageContext.bills ?? ""),
      councilDigest,
    };
  } else {
    const billId = context.billContext?.id;
    const [serverBill, serverContent] = billId
      ? await Promise.all([
          findPublishedBillById(billId),
          findBillContentByDifficulty(billId, context.difficultyLevel),
        ])
      : [null, null];
    // 議案詳細チャットでも、トップチャットと同じ議会ダイジェスト（市の基本
    // 情報を含む）を使えるようにする。市長名など、その議案の範囲外の質問に
    // も収録データの範囲で答えられるようにするため。
    variables = {
      billName: serverBill?.name ?? "",
      billTitle: serverContent?.title ?? "",
      billSummary: serverContent?.summary ?? "",
      billContent: serverContent?.content ?? "",
      knowledgeSource: pickChatKnowledgeSource(serverBill),
      councilDigest,
    };
  }

  // Fetch prompt from Langfuse
  try {
    const promptResult = await promptProvider.getPrompt(promptName, variables);
    return { promptName, promptResult };
  } catch (error) {
    console.error("Prompt fetch error:", error);
    throw new ChatError(
      ChatErrorCode.PROMPT_FETCH_FAILED,
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * テレメトリメタデータを構築
 */
function buildTelemetryMetadata(
  context: ChatMessageMetadata,
  promptResult: CompiledPrompt,
  userId: string
) {
  return {
    langfusePrompt: promptResult.metadata,
    billId: context.billContext?.id || "",
    pageType: context.pageContext?.type || "bill",
    difficultyLevel: context.difficultyLevel,
    userId,
    sessionId: context.sessionId,
  };
}

function buildUsageMetadata(
  context: ChatMessageMetadata,
  finishEvent: { finishReason?: unknown; steps?: unknown[] }
): ChatUsageMetadata {
  const finishReason =
    typeof finishEvent.finishReason === "string"
      ? finishEvent.finishReason
      : null;
  const stepCount = Array.isArray(finishEvent.steps)
    ? finishEvent.steps.length
    : 0;

  return {
    pageType: context.pageContext?.type ?? null,
    difficultyLevel: context.difficultyLevel,
    billId: context.billContext?.id ?? null,
    finishReason,
    stepCount,
  };
}

const INTERVIEW_AWARENESS_BASE = `

## AIインタビュー機能について
みらい議会には「AIインタビュー」機能があります。これは議案ごとに提供される機能で、ユーザーがAIインタビュアーと対話形式で議案に対する意見や知見を共有できる仕組みです。インタビュー結果は分析・レポート化され、政策議論に活用されます。
`;

const INTERVIEW_AWARENESS_PROMPT_BILL = `${INTERVIEW_AWARENESS_BASE}
この議案のインタビュー機能が現在利用可能かどうかは状況によって異なります。インタビューについて質問された場合は、この機能の存在を説明した上で、議案詳細ページでインタビューへの案内が表示されているか確認するよう案内してください。
`;

const INTERVIEW_AWARENESS_PROMPT_HOME = `${INTERVIEW_AWARENESS_BASE}
インタビューについて質問された場合は、この機能の存在を説明した上で、利用可否は議案ごとに異なるため、興味のある議案の詳細ページでインタビューへの案内が表示されているか確認するよう案内してください。
`;

const INTERVIEW_SUGGESTION_PROMPT = `

## AIインタビュー提案について
この議案にはAIインタビュー機能があります。以下の条件に該当する場合、通常のテキスト応答と併せて suggest_interview ツールを呼び出してください。
ただし、1つの会話の中で suggest_interview ツールを呼び出すのは1回のみとしてください。

### suggest_interview を呼び出す条件:
- ユーザーがこの議案の当事者や関係者であることがわかった場合
- ユーザーがこの議案について専門的な知識を持っていると判断できる場合
- ユーザーがこの議案に対して具体的な提言や意見を述べた場合
- ユーザーがインタビューや意見提出について質問した場合
- ユーザーが自分の意見を共有したい、政策に反映してほしいと表明した場合

### 重要:
- suggest_interview ツールの呼び出しは、通常のテキスト応答と同時に行ってください。ツールだけを呼び出してテキスト応答を省略しないでください。
- ツールの呼び出しは会話全体で最大1回です。既に呼び出し済みの場合は再度呼び出さないでください。
- suggest_interview を呼び出すと、インタビューへの案内カードが返答の下に自動で表示されます。そのため返答テキストでのインタビューへの言及は、最後に「よろしければAIインタビューでご意見をお伝えください」程度の一言に留めてください。インタビュー機能の詳しい説明、ページ上の案内を確認するよう促す説明、意見の整理を手伝う提案などは書かないでください。
`;

/**
 * インタビュー提案を有効にすべきか判定
 *
 * 以下のすべてを満たす場合にtrueを返す:
 * - 議案ページである
 * - サーバー側でインタビュー設定が公開状態であることを確認
 * - 会話中にまだsuggest_interviewツールが呼び出されていない
 *
 * NOTE: インタビュー回答済みでも導線を表示する（再回答の促進のため）
 */
async function determineShouldSuggestInterview(
  context: ChatMessageMetadata,
  messages: UIMessage<ChatMessageMetadata>[]
): Promise<boolean> {
  if (!context.billContext) {
    return false;
  }

  if (hasExistingSuggestInterview(messages)) {
    return false;
  }

  // サーバー側でインタビュー設定の存在を検証（クライアント側のメタデータを信頼しない）
  const { data: interviewConfig } = await findPublicInterviewConfigByBillId(
    context.billContext.id
  );
  return !!interviewConfig;
}

/**
 * 会話履歴にsuggest_interviewツール呼び出しが既に存在するか判定
 */
function hasExistingSuggestInterview(
  messages: UIMessage<ChatMessageMetadata>[]
): boolean {
  return messages.some(
    (msg) =>
      msg.role === "assistant" &&
      msg.parts.some(
        (part) =>
          "toolCallId" in part && part.type === SUGGEST_INTERVIEW_TOOL_TYPE
      )
  );
}

/**
 * インタビュー提案の指示をシステムプロンプトに追加
 */
function buildSystemPromptWithInterviewInstructions(
  basePrompt: string,
  shouldSuggestInterview: boolean,
  pageType: "home" | "bill" | undefined
): string {
  if (pageType === "home") {
    return basePrompt + INTERVIEW_AWARENESS_PROMPT_HOME;
  }
  if (pageType !== "bill") {
    return basePrompt;
  }
  // 提案可能な場合は案内カードを出せるため、「ページ上の案内を確認して」という誘導は含めない
  if (shouldSuggestInterview) {
    return basePrompt + INTERVIEW_AWARENESS_BASE + INTERVIEW_SUGGESTION_PROMPT;
  }
  return basePrompt + INTERVIEW_AWARENESS_PROMPT_BILL;
}

/**
 * チャットで使用するツール一覧を構築
 */
function buildTools(shouldSuggestInterview: boolean) {
  // Web検索（Google 検索グラウンディング）は無料枠のクォータ対象外のため使用しない。
  // 回答は収録データの範囲で行う（プロンプト側のルールと対応）。
  // biome-ignore lint/suspicious/noExplicitAny: ツールごとに型が異なるため緩い型で保持する
  const tools: Record<string, any> = {};

  if (shouldSuggestInterview) {
    tools[SUGGEST_INTERVIEW_TOOL_NAME] = tool({
      description:
        "ユーザーが議案の当事者・有識者であると判断された場合、またはインタビューについて聞かれた場合に呼び出す。通常のテキスト応答と同時に呼び出すこと。",
      inputSchema: z.object({}),
      // ツールのみ呼ばれた場合、この結果を受けて次のステップで返答文を書かせる
      execute: async () => ({
        suggested: true,
        note: "インタビューへの案内カードは返答の下に表示されます。ユーザーの発言に簡潔に返答し、インタビューについては最後に「よろしければAIインタビューでご意見をお伝えください」程度の一言に留めてください。",
      }),
    });
  }

  return tools;
}
