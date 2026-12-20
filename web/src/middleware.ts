import { type NextRequest, NextResponse } from "next/server";
import {
  DIFFICULTY_COOKIE_NAME,
  DIFFICULTY_COOKIE_OPTIONS,
  type DifficultyLevelEnum,
  VALID_DIFFICULTY_LEVELS,
} from "./features/bill-difficulty/shared/types";
import {
  createUnauthorizedResponse,
  getBasicAuthConfig,
  isPageSpeedInsights,
  validateBasicAuth,
} from "./lib/basic-auth";

export async function middleware(request: NextRequest) {
  // /dev routes: 本番では404、開発ではauthスキップ
  if (request.nextUrl.pathname.startsWith("/dev")) {
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.rewrite(new URL("/not-found", request.url));
    }
    return NextResponse.next();
  }

  // 旧形式の議案URL（?difficulty=hard / normal）は版ごとのURLへ誘導する。
  // やさしい版 /bills/[id]、詳しい版 /bills/[id]/detailed。
  const redirectPath = difficultyRedirectPath(
    request.nextUrl.pathname,
    request.nextUrl.searchParams.get("difficulty")
  );
  if (redirectPath) {
    const url = request.nextUrl.clone();
    url.pathname = redirectPath;
    url.searchParams.delete("difficulty");
    const redirect = NextResponse.redirect(url, 308);
    _applyDifficultyCookie(request, redirect);
    return redirect;
  }

  const response = NextResponse.next();

  // URLパラメータからdifficulty Cookieをセット（広島市版と同じ）
  _applyDifficultyCookie(request, response);

  const authConfig = getBasicAuthConfig();

  // Basic認証の設定がない場合はスキップ
  if (!authConfig) {
    return response;
  }

  // HTML ナビゲーションだけ認証（画像やJSON, css/js, fetch等は通す）
  if (!_isHtmlRequest(request)) return response;

  // PageSpeed Insightsからのアクセスは認証をスキップ
  if (isPageSpeedInsights(request)) {
    return response;
  }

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
  if (!value) return false;
  return VALID_DIFFICULTY_LEVELS.includes(value as DifficultyLevelEnum);
}

/**
 * 旧形式 ?difficulty= 付き議案URLの誘導先。
 * 誘導不要（版と一致している／議案詳細でない／値が不正）なら null。
 */
export function difficultyRedirectPath(
  pathname: string,
  difficulty: string | null
): string | null {
  if (!isValidDifficultyLevel(difficulty)) return null;
  const match = pathname.match(/^\/bills\/([^/]+)(\/detailed)?$/);
  if (!match) return null;
  const [, billId, detailed] = match;
  if (difficulty === "hard" && !detailed) return `/bills/${billId}/detailed`;
  if (difficulty === "normal" && detailed) return `/bills/${billId}`;
  // 版と一致していても、旧パラメータは外して正規のURLにそろえる
  return pathname;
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

/**
 * URLパラメータからdifficultyを取得し、レスポンスのCookieにセット
 */
function _applyDifficultyCookie(
  request: NextRequest,
  response: NextResponse
): void {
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
