import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

// 議案カード画像を base64 テキストから public/images/bills へ復元する
// （ビルド・開発のどちらでも、静的アセットとして配信できる形にする）。
// 復元手順の正本は scripts/ken-bill-images.mjs。
{
  const srcDir = join(process.cwd(), "src/lib/data/bill-images");
  if (existsSync(srcDir)) {
    const outDir = join(process.cwd(), "public/images/bills");
    mkdirSync(outDir, { recursive: true });
    for (const name of readdirSync(srcDir)) {
      if (!name.endsWith(".b64")) continue;
      const b64 = readFileSync(join(srcDir, name), "utf8").trim();
      writeFileSync(
        join(outDir, `${name.slice(0, -4)}.webp`),
        Buffer.from(b64, "base64"),
      );
    }
  }
}

const isDev = process.env.NODE_ENV === "development";

// セキュリティヘッダ。public/_headers は静的アセット配信にしか付かないため、
// Worker が返す HTML 等にはこちら（Next の headers）で付ける。
// 両方の内容は揃えること。CSP は本番のみ拡充する（開発時は HMR を壊さない
// よう frame-ancestors のみ）。Next の RSC インラインスクリプトのため
// script-src/style-src に 'unsafe-inline' が必要。ふりがな JS（S3）と
// ふりがな API（Lambda URL）、トップ写真（Wikimedia）のみ外部を許可する。
// ふりがな JS への SRI は、配信元に CORS 応答がなく上書き更新型のため付けない
// （付けるとふりがなが止まる。2026-12-29 確認）。
const securityHeaders = [
  // HSTS は workers.dev（共有ドメイン）のため includeSubDomains を付けない
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value: isDev
      ? "frame-ancestors 'none'"
      : "default-src 'self'; script-src 'self' 'unsafe-inline' https://rubyful-v2.s3.ap-northeast-1.amazonaws.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://commons.wikimedia.org https://thumb.wikimedia.org; font-src 'self'; connect-src 'self' https://sfkp2t6wvquuxgks27pulzptbi0hlknp.lambda-url.ap-northeast-1.on.aws https://cloudflareinsights.com; worker-src 'self' blob:; manifest-src 'self'; media-src 'self' blob: data:; object-src 'none'; base-uri 'self'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests",
  },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/icons/pwa/icon_android_192.png",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  experimental: {
    serverSourceMaps: true,
  },
  typedRoutes: true,
  turbopack: {
    root: "../",
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "127.0.0.1",
        pathname: "/storage/v1/object/public/bill-thumbnails/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        pathname: "/storage/v1/object/public/bill-thumbnails/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/bill-thumbnails/**",
      },
      ...(isDev
        ? [
            {
              protocol: "https" as const,
              hostname: "placehold.co",
            },
          ]
        : []),
    ],
    ...(isDev && {
      dangerouslyAllowSVG: true,
      contentDispositionType: "attachment" as const,
      contentSecurityPolicy:
        "default-src 'self'; script-src 'none'; sandbox;",
    }),
  },
};

export default nextConfig;
