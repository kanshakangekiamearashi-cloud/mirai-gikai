/**
 * DB クエリのタイムアウト（約5秒）。
 *
 * タイムアウトがないと、DB が詰まったときにクエリが数十秒〜90秒ほど
 * 応答を待ち続け、その間サーバー関数を占有してしまう（2026-12-07〜08 の
 * Vercel CPU 枠枯渇の主因）。PostgREST のクエリに AbortSignal を渡して
 * 詰まったら即座に諦め、エラーとして扱う（エラー結果はキャッシュに
 * 載せない方針とセットで使う）。
 */
export const DB_QUERY_TIMEOUT_MS = 5000;

export function dbQueryTimeoutSignal(): AbortSignal {
  return AbortSignal.timeout(DB_QUERY_TIMEOUT_MS);
}
