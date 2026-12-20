import { NextResponse } from "next/server";
import { buildKenDigest } from "@/lib/data/hiroshima-ken-digest";

/**
 * AIチャットAPI（広島市版と同じチャットUIから呼ばれる）。
 *
 * - 文脈はseed JSONから作るダイジェストのみ（検索グラウンディングなし）。
 * - 鍵は環境変数 GOOGLE_GENERATIVE_AI_API_KEY（Cloudflare Workerシークレット）。
 *   鍵が無い間は503「準備中」を返し、サイト表示は壊れない。
 * - 個人データは保存しない。利用制限はIP単位の簡易レート制限
 *   （Worker isolate内メモリ。isolateをまたぐ厳密な制限ではない）。
 * - モデルは gemini-3.5-flash-lite（無料枠15 RPM）。
 *   thinkingBudget指定はエラーになるため付けない。
 */

const MODEL = "gemini-3.5-flash-lite";
const MAX_INPUT_CHARS = 500;
const MAX_HISTORY_TURNS = 6;
const RATE_PER_MINUTE = 5;
const RATE_PER_DAY = 30;

type ChatTurn = { role: "user" | "assistant"; content: string };

// IP -> 送信時刻（ms）の配列。isolate内のみで保持し、保存はしない。
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const list = (hits.get(ip) ?? []).filter((t) => t > dayAgo);
  const lastMinute = list.filter((t) => t > now - 60 * 1000).length;
  if (lastMinute >= RATE_PER_MINUTE || list.length >= RATE_PER_DAY) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

const SYSTEM_PROMPT = `あなたは「みらい議会＠広島県」のAIチャットです。

役割は、以下に渡す収録データ（令和8年2月・6月・9月定例会の案件122件、代表・一般質問226項目、議員63人、委員会）の中から、利用者の質問に関係する内容を探して、やさしい言葉で案内することだけです。

守ること:
- 収録データに書かれていることだけを根拠に答える。外部の知識や推測で補わない。
- 収録データに無いことは「収録データにありません」と正直に答え、関係しそうな収録範囲（会期・案件・質問）を短く案内する。
- 賛否の票数と投票総数は公式資料からの算出値である旨を、票数を出すときは必ず添える。
- 質問の答弁要旨は出典区分を混同しない。本会議録画の字幕由来は正式会議録ではない。出典区分が関係する答えでは区分を明記する。
- 本文未公表の案件は未公表であること、推定の概要は推定であることを明記する。
- 公式の件名・結果表記は言い換えず、そのまま使う。
- 答えは簡潔に。関係する案件番号・質問者名・会期を添える。
- 政治的な評価や賛否の推奨はしない。事実の案内に徹する。`;

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AIチャットは準備中です" },
      { status: 503 }
    );
  }

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      {
        error:
          "少し間隔をあけてから、もう一度お試しください（利用回数の上限に達しました）",
      },
      { status: 429 }
    );
  }

  let message = "";
  let history: ChatTurn[] = [];
  let uiFormat = false;
  try {
    const body = (await request.json()) as {
      message?: unknown;
      history?: unknown;
      messages?: unknown;
    };
    if (Array.isArray(body.messages)) {
      // 広島市版チャットUI（useChat）の形式: messages[].parts[].text
      uiFormat = true;
      const turns: ChatTurn[] = [];
      for (const m of body.messages as Array<Record<string, unknown>>) {
        const role = m.role === "assistant" ? "assistant" : "user";
        const parts = Array.isArray(m.parts) ? m.parts : [];
        const text = parts
          .map((pt) =>
            typeof pt === "object" && pt !== null &&
            (pt as Record<string, unknown>).type === "text"
              ? String((pt as Record<string, unknown>).text ?? "")
              : ""
          )
          .join("")
          .trim();
        if (text) turns.push({ role, content: text.slice(0, 1000) });
        const meta = m.metadata as Record<string, unknown> | undefined;
        const bill = meta?.billContext as Record<string, unknown> | undefined;
        if (role === "user" && bill?.name && turns.length > 0) {
          turns[turns.length - 1].content +=
            `（対象の議案: ${String(bill.name)}）`;
        }
      }
      const lastUser = [...turns].reverse().find((t) => t.role === "user");
      message = lastUser?.content.trim() ?? "";
      history = turns.slice(0, -1).slice(-MAX_HISTORY_TURNS);
    } else {
      message = typeof body.message === "string" ? body.message.trim() : "";
      if (Array.isArray(body.history)) {
        history = body.history
          .filter(
            (t): t is ChatTurn =>
              typeof t === "object" &&
              t !== null &&
              ((t as ChatTurn).role === "user" ||
                (t as ChatTurn).role === "assistant") &&
              typeof (t as ChatTurn).content === "string"
          )
          .slice(-MAX_HISTORY_TURNS)
          .map((t) => ({
            role: t.role,
            content: t.content.slice(0, 1000),
          }));
      }
    }
  } catch {
    return NextResponse.json({ error: "入力を読み取れませんでした" }, { status: 400 });
  }

  if (!message) {
    return NextResponse.json({ error: "質問を入力してください" }, { status: 400 });
  }
  if (message.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      { error: `質問は${MAX_INPUT_CHARS}文字以内で入力してください` },
      { status: 400 }
    );
  }

  const contents = [
    ...history.map((t) => ({
      role: t.role === "assistant" ? "model" : "user",
      parts: [{ text: t.content }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  let res: Response;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: `${SYSTEM_PROMPT}\n\n--- 収録データ ---\n${buildKenDigest()}` }],
          },
          contents,
          generationConfig: { maxOutputTokens: 1024 },
        }),
      }
    );
  } catch {
    return NextResponse.json(
      { error: "案内への接続に失敗しました。少し待ってお試しください" },
      { status: 502 }
    );
  }

  if (!res.ok) {
    const status = res.status === 429 ? 429 : 502;
    return NextResponse.json(
      {
        error:
          status === 429
            ? "いま混み合っています。少し間隔をあけてお試しください"
            : "案内でエラーが起きました。少し待ってお試しください",
      },
      { status }
    );
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const reply = (data.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!reply) {
    return NextResponse.json(
      { error: "答えを作れませんでした。質問を変えてお試しください" },
      { status: 502 }
    );
  }
  if (uiFormat) {
    const id = Math.random().toString(36).substring(2, 10);
    const chunks = [
      `data: {"type":"start","messageId":"${id}"}\n\n`,
      `data: {"type":"text-start","id":"text-1"}\n\n`,
      `data: ${JSON.stringify({ type: "text-delta", id: "text-1", delta: reply })}\n\n`,
      `data: {"type":"text-end","id":"text-1"}\n\n`,
      `data: {"type":"finish"}\n\n`,
      `data: [DONE]\n\n`,
    ].join("");
    return new Response(chunks, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "x-vercel-ai-ui-message-stream": "v1",
      },
    });
  }
  return NextResponse.json({ reply });
}
