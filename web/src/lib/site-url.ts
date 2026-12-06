/**
 * 公開サイトの URL（metadataBase や共有画像 URL の起点）を解決する。
 *
 * 優先順位:
 * 1. NEXT_PUBLIC_WEB_URL / NEXT_PUBLIC_SITE_URL（明示設定）
 * 2. VERCEL_PROJECT_PRODUCTION_URL（Vercel が自動で渡す本番ドメイン）
 * 3. VERCEL_URL（Vercel が自動で渡すデプロイ URL）
 * 4. 本番環境ではフォークの本番ドメイン（localhost には絶対にしない。
 *    OGP 画像が http://localhost:3000 を指す事故の再発防止）
 * 5. 開発環境のみ http://localhost:3000
 */
export function resolveWebUrl(
  source: Record<string, string | undefined> = process.env
): string {
  const explicit = source.NEXT_PUBLIC_WEB_URL || source.NEXT_PUBLIC_SITE_URL;
  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const productionDomain = source.VERCEL_PROJECT_PRODUCTION_URL;
  if (productionDomain) {
    return `https://${productionDomain.replace(/^https?:\/\//, "")}`;
  }

  const deploymentUrl = source.VERCEL_URL;
  if (deploymentUrl) {
    return `https://${deploymentUrl.replace(/^https?:\/\//, "")}`;
  }

  if (source.NODE_ENV === "production" || source.VERCEL_ENV === "production") {
    return "https://mirai-gikai-higashihiroshima-shi.vercel.app";
  }

  return "http://localhost:3000";
}
