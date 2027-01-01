"use client";

/**
 * 呉市版では匿名認証（Supabase）を使わない。
 *
 * 以前はモジュール読み込み時に createBrowserClient() を実行していたため、
 * env未設定の呉市版では例外の経路になり、議案詳細などに
 * Supabaseクライアント一式（約242KBの死にJS）が読み込まれていた。
 * 呼び出し側の互換のためフック自体は残し、常に undefined を返す。
 * AIチャット（/api/chat）は匿名認証なしで動作する。
 */
export function useAnonymousSupabaseUser(): string | undefined {
  return undefined;
}
