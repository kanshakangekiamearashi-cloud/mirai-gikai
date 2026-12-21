/**
 * クライアントエラーの受け口（エラー監視の入口）。
 * 受け取った内容を構造化ログとして console.error に出し、
 * Cloudflare Workers Logs（wrangler.jsonc の observability 有効）で確認する。
 * 確認方法: Cloudflare ダッシュボード → Workers & Pages →
 * mirai-gikai-hiroshima-ken → Logs で event="client_error" を検索。
 * 個人情報は受け取らない・保存しない（ログに残るのは種別/短いメッセージ/パス名のみ）。
 */

const MAX_BODY_BYTES = 2048;

function cleanString(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  const text = await request.text().catch(() => "");
  if (text.length === 0 || text.length > MAX_BODY_BYTES) {
    return new Response(null, { status: 204 });
  }
  let payload: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === "object") {
      payload = parsed as Record<string, unknown>;
    }
  } catch {
    return new Response(null, { status: 204 });
  }
  const type = cleanString(payload.type, 40) || "unknown";
  const message = cleanString(payload.message, 300);
  const path = cleanString(payload.path, 200);
  if (!message) {
    return new Response(null, { status: 204 });
  }
  console.error(
    JSON.stringify({ event: "client_error", type, message, path })
  );
  return new Response(null, { status: 204 });
}
