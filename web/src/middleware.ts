import { type NextRequest, NextResponse } from "next/server";
import {
  DIFFICULTY_COOKIE_NAME,
  DIFFICULTY_COOKIE_OPTIONS,
  type DifficultyLevelEnum,
} from "./features/bill-difficulty/shared/types";
import { isDifficultyLevel } from "./features/bill-difficulty/shared/utils/is-difficulty-level";
import {
  createUnauthorizedResponse,
  getBasicAuthConfig,
  validateBasicAuth,
} from "./lib/basic-auth";
import { updateSupabaseSession } from "./lib/supabase/middleware";

/**
 * 工事中表示（2026-12-08、ユーザー指示で一時的にトップページを差し替え）。
 * 再開するときは MAINTENANCE_MODE を false に戻して push する。
 */
const MAINTENANCE_MODE = true;

const MAINTENANCE_HTML = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>みらい議会＠東広島｜工事中</title>
<style>
  body { margin: 0; font-family: sans-serif; background: #faf6f0; color: #333; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
  main { text-align: center; padding: 24px; }
  h1 { font-size: 20px; color: #8c3a22; margin: 0 0 16px; }
  p.status { font-size: 40px; font-weight: bold; margin: 0 0 16px; }
  p.note { font-size: 14px; color: #666; margin: 0; }
</style>
</head>
<body>
<main>
<h1>みらい議会＠東広島</h1>
<p class="status">工事中</p>
<p class="note">ただいま工事中です。しばらくお待ちください。</p>
</main>
</body>
</html>`;

/**
 * 開発用プレビュー（/dev 配下）のルートか判定する。
 * 単純な startsWith("/dev") だと /developers 等の通常ページまで
 * 巻き込むため、完全一致か "/dev/" 配下のみを対象にする。
 */
export function isDevRoute(pathname: string): boolean {
  return pathname === "/dev" || pathname.startsWith("/dev/");
}

export async function middleware(request: NextRequest) {
  // 工事中表示中は、トップページだけを工事中ページに差し替える
  if (MAINTENANCE_MODE && request.nextUrl.pathname === "/") {
    return new NextResponse(MAINTENANCE_HTML, {
      status: 503,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }

  // /dev routes: 本番では404、開発ではauthスキップ
  if (isDevRoute(request.nextUrl.pathname)) {
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.rewrite(new URL("/not-found", request.url));
    }
    return NextResponse.next();
  }

  // Supabaseセッションをリフレッシュ（トークン期限切れ時に自動更新）
  const response = await updateSupabaseSession(request);

  // URLパラメータからdifficulty Cookieをセット
  _applyDifficultyCookie(request, response);

  const authConfig = getBasicAuthConfig();

  // Basic認証の設定がない場合はスキップ
  if (!authConfig) {
    return response;
  }

  // HTML ナビゲーションだけ認証（画像やJSON, css/js, fetch等は通す）
  if (!_isHtmlRequest(request)) return response;

  // Basic認証の検証
  if (validateBasicAuth(request, authConfig)) {
    return response;
  }

  return createUnauthorizedResponse();
}

/**
 * 有効な難易度レベルかチェック
 */
export function isValidDifficultyLevel(
  value: string | null
): value is DifficultyLevelEnum {
  return isDifficultyLevel(value);
}

/**
 * difficulty Cookie の付与対象パスか判定する。
 * オープンデータAPI等も difficulty クエリを受け取るため、APIレスポンスに
 * Set-Cookie が乗ってUIの表示設定を書き換えてしまわないよう除外する
 */
export function shouldApplyDifficultyCookie(pathname: string): boolean {
  return !pathname.startsWith("/api/");
}

/**
 * URLパラメータからdifficultyを取得し、レスポンスのCookieにセット
 */
function _applyDifficultyCookie(
  request: NextRequest,
  response: NextResponse
): void {
  if (!shouldApplyDifficultyCookie(request.nextUrl.pathname)) return;

  const { searchParams } = new URL(request.url);
  const difficulty = searchParams.get("difficulty");

  if (isValidDifficultyLevel(difficulty)) {
    response.cookies.set(
      DIFFICULTY_COOKIE_NAME,
      difficulty,
      DIFFICULTY_COOKIE_OPTIONS
    );
  }
}

export function isHtmlAcceptHeader(accept: string): boolean {
  return accept.includes("text/html");
}

function _isHtmlRequest(request: NextRequest) {
  const accept = request.headers.get("accept") || "";
  return isHtmlAcceptHeader(accept);
}

export const config = {
  matcher: [
    /*
     * _next/static, _next/image, favicon.ico, 画像ファイル等の
     * 静的アセットを除外し、ページリクエストのみでミドルウェアを実行する
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
