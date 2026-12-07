import type { Database } from "@mirai-gikai/supabase";
import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { hasSupabaseAuthTokenCookie } from "./auth-cookie";

/**
 * セッション確認の最大待ち時間（ミリ秒）。
 * Auth 側の応答が遅い場合でも、公開ページの表示を止めないための上限。
 */
const SESSION_CHECK_TIMEOUT_MS = 2500;

/**
 * ミドルウェアでSupabaseセッションをリフレッシュする
 * リクエストごとにアクセストークンの有効期限を確認し、
 * 期限切れの場合はリフレッシュトークンで自動更新してcookieに書き戻す
 */
export async function updateSupabaseSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    return supabaseResponse;
  }

  // セッション Cookie がない訪問者（通常の閲覧者）はセッション確認を
  // 行わない。Auth への問い合わせ自体を省くことで、Auth / DB 側が
  // 遅い場合でも公開ページが止まらなくなる。
  const cookieNames = request.cookies.getAll().map((cookie) => cookie.name);
  if (!hasSupabaseAuthTokenCookie(cookieNames)) {
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(
    supabaseUrl,
    supabasePublishableKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          supabaseResponse = NextResponse.next({
            request,
          });
          for (const { name, value, options } of cookiesToSet) {
            supabaseResponse.cookies.set(name, value, options);
          }
        },
      },
    }
  );

  // トークンリフレッシュをトリガーする
  // getUser() はサーバーに問い合わせてトークンの有効性を確認し、
  // 期限切れの場合は自動的にリフレッシュする。
  // ただし問い合わせが失敗・遅延してもページ表示は止めない。
  // 古いセッション Cookie がある訪問者だけが 504 になる事象への対策で、
  // 上限時間を超えたらセッション確認なしでそのまま表示に進む。
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      supabase.auth.getUser(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("supabase session check timed out")),
          SESSION_CHECK_TIMEOUT_MS
        );
      }),
    ]);
  } catch {
    return supabaseResponse;
  } finally {
    if (timer) clearTimeout(timer);
  }

  return supabaseResponse;
}
