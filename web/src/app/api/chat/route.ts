import { NextResponse } from "next/server";
import { buildKenDigest } from "@/lib/data/hiroshima-ken-digest";

/**
 * AIチャットAPI（広島市版と同じチャットUIから呼ばれる）。
 *
 * - 文脈はseed JSONから作るダイジェストのみ（検索グラウンディングなし）。
 * - 鍵は環境変数 GOOGLE_GENERATIVE_AI_API_KEY（Cloudflare Workerシークレット）。
 *   鍵が無い間は503「準備中」を返し、サイト表示は壊れない。
 * - 個人データは保存しない。利用制限はIP単位＋全体のレート制限。
 *   isolate内メモリだけだとCloudflareのisolate分散で実効性が無い
 *   （7回連続でも429にならなかった）ため、同一データセンター内の
 *   isolate間で共有される Cache API（caches.default）にも記録する。
 *   ただしCache APIは結果整合性で競合時は多少すり抜けるし、
 *   データセンターをまたぐ厳密な制限ではない。厳密化には
 *   Durable Objects / KV / D1 のバインディング追加が必要。
 * - モデルは gemini-3.5-flash-lite（無料枠15 RPM）。
 *   thinkingBudget指定はエラーになるため付けない。
 */

const MODEL = "gemini-3.5-flash-lite";
/** 長押し選択文（段落まるごと）でも通るよう、旧500文字から引き上げ。超過分は切り詰める */
const MAX_INPUT_CHARS = 2000;
const MAX_HISTORY_TURNS = 6;
/** useChat形式で送られてくるメッセージ配列の上限（超過分は古い方から捨てる） */
const MAX_MESSAGES = 50;
const MAX_TURN_CHARS = 2000;
/** metadataで受け付ける議案名の上限（それ以外のmetadataは無視する） */
const MAX_BILL_NAME_CHARS = 200;
const MAX_BODY_BYTES = 64 * 1024;
const RATE_PER_MINUTE = 5;
const RATE_PER_DAY = 30;
/** Gemini無料枠15RPMを守るための全体上限（IP分散時の暴走防止） */
const GLOBAL_RATE_PER_MINUTE = 12;
const GEMINI_TIMEOUT_MS = 30_000;

type ChatTurn = { role: "user" | "assistant"; content: string };

// ---- レート制限（isolate内メモリ＋Cache API） ----

// key -> 送信時刻（ms）の配列。保存はしない（Cache API側もTTLで消える）。
const hits = new Map<string, number[]>();

type CacheLike = {
  match: (request: Request) => Promise<Response | undefined>;
  put: (request: Request, response: Response) => Promise<void>;
};

function getSharedCache(): CacheLike | null {
  const caches = (globalThis as { caches?: { default?: CacheLike } }).caches;
  return caches?.default ?? null;
}

function cacheKeyRequest(origin: string, key: string): Request {
  // 実在しないパスをキャッシュキー専用に使う（外部へは出ない）
  return new Request(`${origin}/__chat-rate-limit/${encodeURIComponent(key)}`);
}

async function loadHits(
  origin: string,
  key: string,
  dayAgo: number
): Promise<number[]> {
  const memory = (hits.get(key) ?? []).filter((t) => t > dayAgo);
  const cache = getSharedCache();
  if (!cache) return memory;
  try {
    const cached = await cache.match(cacheKeyRequest(origin, key));
    if (cached) {
      const data = (await cached.json()) as { hits?: unknown };
      if (Array.isArray(data.hits)) {
        const fromCache = data.hits.filter(
          (t): t is number => typeof t === "number" && t > dayAgo
        );
        // メモリとキャッシュの和集合（どちらか新しい方を取りこぼさない）
        return [...new Set([...memory, ...fromCache])].sort((a, b) => a - b);
      }
    }
  } catch {
    // Cache APIが使えない環境ではメモリのみで続行
  }
  return memory;
}

async function storeHits(
  origin: string,
  key: string,
  list: number[]
): Promise<void> {
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  const cache = getSharedCache();
  if (!cache) return;
  try {
    await cache.put(
      cacheKeyRequest(origin, key),
      new Response(JSON.stringify({ hits: list }), {
        headers: {
          "Content-Type": "application/json",
          // 日次制限の窓（24時間）より少し長く保持
          "Cache-Control": "public, max-age=90000",
        },
      })
    );
  } catch {
    // 書けなくてもメモリ側の制限は効く
  }
}

/**
 * 上限に達していれば true。達していなければ今回の送信を記録する。
 * IP単位（5回/分・30回/日）と全体（12回/分）の両方を見る。
 */
async function rateLimited(origin: string, ip: string): Promise<boolean> {
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60 * 1000;
  const minuteAgo = now - 60 * 1000;

  const [ipHits, globalHits] = await Promise.all([
    loadHits(origin, `ip:${ip}`, dayAgo),
    loadHits(origin, "global", minuteAgo),
  ]);

  const ipLastMinute = ipHits.filter((t) => t > minuteAgo).length;
  if (
    ipLastMinute >= RATE_PER_MINUTE ||
    ipHits.length >= RATE_PER_DAY ||
    globalHits.length >= GLOBAL_RATE_PER_MINUTE
  ) {
    // 記録は更新せず、古い分だけ掃除して戻す
    await Promise.all([
      storeHits(origin, `ip:${ip}`, ipHits),
      storeHits(origin, "global", globalHits),
    ]);
    return true;
  }

  await Promise.all([
    storeHits(origin, `ip:${ip}`, [...ipHits, now]),
    storeHits(origin, "global", [...globalHits, now]),
  ]);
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
- 答えは簡潔に。関係する案件は公式の議案番号（例：県第12号議案）と件名、質問は質問者名・会期を添える。
- 収録データ中の [ken-62] のような英数字コードは内部の識別子であり、回答には絶対に出さない。「案件番号：ken-62」のような書き方もしない。
- 政治的な評価や賛否の推奨はしない。事実の案内に徹する。`;

/** モデルが内部スラッグを出してしまった場合の後処理（プロンプト指示の保険） */
function stripInternalSlugs(text: string): string {
  return text
    .replace(/案件番号\s*[:：]\s*ken-\d+/g, "")
    .replace(/[（(\[]\s*ken-\d+\s*[）)\]]/g, "")
    .replace(/\bken-\d+\b/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function clipInput(text: string): string {
  const trimmed = text.trim();
  return trimmed.length > MAX_INPUT_CHARS
    ? `${trimmed.slice(0, MAX_INPUT_CHARS)}…（長いため一部を省略）`
    : trimmed;
}

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AIチャットは準備中です" },
      { status: 503 }
    );
  }

  // 本文サイズ上限（Content-Lengthで先に弾き、実測でも確認する）
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "入力が大きすぎます" }, { status: 413 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const origin = new URL(request.url).origin;
  if (await rateLimited(origin, ip)) {
    return NextResponse.json(
      {
        error:
          "少し間隔をあけてから、もう一度お試しください（利用回数の上限に達しました）",
      },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  let message = "";
  let history: ChatTurn[] = [];
  let uiFormat = false;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "入力が大きすぎます" },
        { status: 413 }
      );
    }
    const body = JSON.parse(rawBody) as {
      message?: unknown;
      history?: unknown;
      messages?: unknown;
    };
    if (Array.isArray(body.messages)) {
      // 広島市版チャットUI（useChat）の形式: messages[].parts[].text
      uiFormat = true;
      const turns: ChatTurn[] = [];
      let lastBillName = "";
      // 履歴件数上限: 古い方から捨てて直近だけ処理する
      const recentMessages = (
        body.messages as Array<Record<string, unknown>>
      ).slice(-MAX_MESSAGES);
      for (const m of recentMessages) {
        if (typeof m !== "object" || m === null) continue;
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
        if (text) {
          turns.push({ role, content: text.slice(0, MAX_TURN_CHARS) });
        }
        // metadataは議案名だけ受け付け、長さも制限する（他は無視）
        const meta = m.metadata as Record<string, unknown> | undefined;
        const bill = meta?.billContext as Record<string, unknown> | undefined;
        if (role === "user" && typeof bill?.name === "string") {
          lastBillName = bill.name
            // biome-ignore lint/suspicious/noControlCharactersInRegex: metadataの制御文字除去が目的
            .replace(/[\u0000-\u001f\u007f]/g, "")
            .slice(0, MAX_BILL_NAME_CHARS)
            .trim();
        }
      }
      const lastUserIndex = turns.map((t) => t.role).lastIndexOf("user");
      if (lastUserIndex >= 0 && lastBillName) {
        turns[lastUserIndex].content += `（対象の議案: ${lastBillName}）`;
      }
      message = lastUserIndex >= 0 ? turns[lastUserIndex].content : "";
      history = turns
        .filter((_, i) => i !== lastUserIndex)
        .slice(-MAX_HISTORY_TURNS);
    } else {
      message = typeof body.message === "string" ? body.message : "";
      if (Array.isArray(body.history)) {
        history = body.history
          .slice(-MAX_MESSAGES)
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
            content: t.content.slice(0, MAX_TURN_CHARS),
          }));
      }
    }
  } catch {
    return NextResponse.json(
      { error: "入力を読み取れませんでした" },
      { status: 400 }
    );
  }

  // 長押し選択文などが上限を超えても400にせず、切り詰めて処理する
  message = clipInput(message);
  if (!message) {
    return NextResponse.json(
      { error: "質問を入力してください" },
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
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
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
            parts: [
              {
                text: `${SYSTEM_PROMPT}\n\n--- 収録データ ---\n${buildKenDigest()}`,
              },
            ],
          },
          contents,
          generationConfig: { maxOutputTokens: 1024 },
        }),
        signal: controller.signal,
      }
    );
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      {
        error: timedOut
          ? "答えを作るのに時間がかかりすぎました。少し待ってお試しください"
          : "案内への接続に失敗しました。少し待ってお試しください",
      },
      { status: timedOut ? 504 : 502 }
    );
  } finally {
    clearTimeout(timeout);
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

  let data: {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  try {
    data = (await res.json()) as typeof data;
  } catch {
    return NextResponse.json(
      { error: "答えを作れませんでした。質問を変えてお試しください" },
      { status: 502 }
    );
  }
  const reply = stripInternalSlugs(
    (data.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.text ?? "")
      .join("")
  );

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
