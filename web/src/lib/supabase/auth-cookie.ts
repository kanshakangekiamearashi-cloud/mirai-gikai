/**
 * Supabase Auth のセッション Cookie 名の判定（純粋関数）。
 *
 * @supabase/ssr はセッションを "sb-<project-ref>-auth-token" という
 * 名前の Cookie に保存し、値が大きい場合は末尾に ".0" ".1" のような
 * 番号を付けて分割する。ミドルウェアがセッション確認を必要とするのは
 * この Cookie がある場合だけなので、その判定をここに切り出す。
 */
const AUTH_TOKEN_COOKIE_PATTERN = /^sb-.+-auth-token(\.\d+)?$/;

export function isSupabaseAuthTokenCookie(cookieName: string): boolean {
  return AUTH_TOKEN_COOKIE_PATTERN.test(cookieName);
}

export function hasSupabaseAuthTokenCookie(cookieNames: string[]): boolean {
  return cookieNames.some(isSupabaseAuthTokenCookie);
}
