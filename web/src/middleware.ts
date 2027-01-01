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

// セキュリティヘッダ。next.config.ts の headers() と内容を揃えること。
// ミドルウェアが直接返す応答（HTTPSリダイレクト・難易度308・404書き換え等）には
// Next の headers() が付かないため、ここでも付ける。
// HSTS は workers.dev（共有ドメイン）のため includeSubDomains を付けない。
const CSP =
  process.env.NODE_ENV === "production"
    ? "default-src 'self'; script-src 'self' 'unsafe-inline' https://rubyful-v2.s3.ap-northeast-1.amazonaws.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://commons.wikimedia.org https://thumb.wikimedia.org; font-src 'self'; connect-src 'self' https://sfkp2t6wvquuxgks27pulzptbi0hlknp.lambda-url.ap-northeast-1.on.aws https://cloudflareinsights.com; worker-src 'self' blob:; manifest-src 'self'; media-src 'self' blob: data:; object-src 'none'; base-uri 'self'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests"
    : "frame-ancestors 'none'";

const SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": CSP,
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  "X-Permitted-Cross-Domain-Policies": "none",
};

function withSecurityHeaders<T extends Response>(response: T): T {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

/**
 * 外部から見たスキームが http かどうか。
 * x-forwarded-proto があればそれだけを信じる（内部URLのスキームで判定すると、
 * プロキシ背後で https でも http と誤判定してリダイレクトループになり得る）。
 * 無い場合のみ cf-visitor、それも無ければリクエストURLのスキームを見る。
 */
function isHttpRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) return forwardedProto === "http";
  const cfVisitor = request.headers.get("cf-visitor");
  if (cfVisitor) {
    try {
      const scheme = (JSON.parse(cfVisitor) as { scheme?: unknown }).scheme;
      if (typeof scheme === "string") return scheme === "http";
    } catch {
      // 読めなければ下の判定へ
    }
  }
  return request.nextUrl.protocol === "http:";
}

export async function middleware(request: NextRequest) {
  // HTTPS強制（本番のみ。localhost等の開発環境は対象外）
  const host = request.nextUrl.hostname;
  if (
    process.env.NODE_ENV === "production" &&
    host !== "localhost" &&
    host !== "127.0.0.1" &&
    isHttpRequest(request)
  ) {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.port = "";
    return withSecurityHeaders(NextResponse.redirect(url, 308));
  }

  // /dev routes: 本番では404、開発ではauthスキップ
  if (request.nextUrl.pathname.startsWith("/dev")) {
    if (process.env.NODE_ENV !== "development") {
      return withSecurityHeaders(
        NextResponse.rewrite(new URL("/not-found", request.url))
      );
    }
    return withSecurityHeaders(NextResponse.next());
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
    return withSecurityHeaders(redirect);
  }

  const response = NextResponse.next();

  // URLパラメータからdifficulty Cookieをセット（広島市版と同じ）
  _applyDifficultyCookie(request, response);

  const authConfig = getBasicAuthConfig();

  // Basic認証の設定がない場合はスキップ
  if (!authConfig) {
    return withSecurityHeaders(response);
  }

  // HTML ナビゲーションだけ認証（画像やJSON, css/js, fetch等は通す）
  if (!_isHtmlRequest(request)) return withSecurityHeaders(response);

  // PageSpeed Insightsからのアクセスは認証をスキップ
  if (isPageSpeedInsights(request)) {
    return withSecurityHeaders(response);
  }

  // Basic認証の検証
  if (validateBasicAuth(request, authConfig)) {
    return withSecurityHeaders(response);
  }

  return withSecurityHeaders(createUnauthorizedResponse());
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
