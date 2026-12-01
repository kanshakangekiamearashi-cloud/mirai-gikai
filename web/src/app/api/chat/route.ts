import { simulateReadableStream } from "ai";
import { handleChatRequest } from "@/features/chat/server/services/handle-chat-request";
import { chatErrorToResponse } from "@/features/chat/server/utils/chat-error-response";
import { checkChatRateLimit } from "@/features/chat/server/utils/chat-rate-limit";
import { getChatSupabaseUser } from "@/features/chat/server/utils/supabase-server";
import {
  CHAT_BODY_INVALID_JSON_MESSAGE,
  CHAT_BODY_TOO_LARGE_MESSAGE,
  isChatBodySizeWithinLimit,
  validateChatRequestBody,
} from "@/features/chat/server/utils/validate-chat-request";
import { jsonResponse, textResponse } from "@/lib/api/response";
import { registerNodeTelemetry } from "@/lib/telemetry/register";

async function _mockResponse(_req: Request) {
  const randomMessageId = Math.random().toString(36).substring(2, 10);
  return new Response(
    simulateReadableStream({
      initialDelayInMs: 1000, // 最初の遅延
      chunkDelayInMs: 200, // 各チャンク間の遅延
      chunks: [
        `data: {"type":"start","messageId":"${randomMessageId}"}\n\n`,
        `data: {"type":"text-start","id":"text-1"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"本日は、生成AIに関する新しい取り組みが"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"各地で発表されました。"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":" 特に注目を集めているのは、"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"日本語に最適化された大規模言語モデルで、"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"従来に比べて大幅に精度が向上しています。"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":" 研究者によれば、"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"長文生成だけでなく要約や推論の分野でも"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"高いパフォーマンスを示しており、"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"ビジネスや教育の現場での活用が"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"期待されています。"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":" また、"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"国内のスタートアップ企業も積極的に"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"この分野に参入しており、"}\n\n`,
        `data: {"type":"text-delta","id":"text-1","delta":"今後数年で市場は急速に拡大する見込みです。"}\n\n`,
        `data: {"type":"text-end","id":"text-1"}\n\n`,
        `data: {"type":"finish"}\n\n`,
        `data: [DONE]\n\n`,
      ],
    }).pipeThrough(new TextEncoderStream()),
    {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "x-vercel-ai-ui-message-stream": "v1",
      },
    }
  );
}

export async function POST(req: Request) {
  // Vercel node環境でinstrumentationが自動で起動しない問題対応
  // 明示的にtelemetryを初期化
  await registerNodeTelemetry();

  // リクエストサイズの上限チェック（宣言されたサイズで早期に弾き、
  // 実際の読み込み結果でも再確認する）
  const declaredLength = Number(req.headers.get("content-length"));
  if (
    Number.isFinite(declaredLength) &&
    !isChatBodySizeWithinLimit(declaredLength)
  ) {
    return textResponse(CHAT_BODY_TOO_LARGE_MESSAGE, 413);
  }
  const rawBody = await req.text();
  if (!isChatBodySizeWithinLimit(new TextEncoder().encode(rawBody).length)) {
    return textResponse(CHAT_BODY_TOO_LARGE_MESSAGE, 413);
  }

  // JSONパースとスキーマ検証。不正な入力は整形された 400 を返す
  // （従来は例外がフレームワーク既定の 500 になっていた）。
  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return textResponse(CHAT_BODY_INVALID_JSON_MESSAGE, 400);
  }
  const validation = validateChatRequestBody(parsedBody);
  if (!validation.ok) {
    return textResponse(validation.message, validation.status);
  }
  const messages = validation.messages;

  const {
    data: { user },
    error: getUserError,
  } = await getChatSupabaseUser();

  if (getUserError || !user) {
    return jsonResponse({ error: "Anonymous session required" }, 401);
  }

  // レート制限（ユーザー単位＋全体）。制限到達・確認失敗はいずれも
  // chatErrorToResponse で整形して返す（確認失敗時は生成しない）。
  try {
    await checkChatRateLimit(user.id);
  } catch (error) {
    console.error("Chat rate limit error:", error);
    return chatErrorToResponse(error);
  }

  try {
    return await handleChatRequest({ messages, userId: user.id });
  } catch (error) {
    console.error("Chat request error:", error);
    return chatErrorToResponse(error);
  }
}
