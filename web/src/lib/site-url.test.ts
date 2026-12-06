import { describe, expect, it } from "vitest";
import { resolveWebUrl } from "./site-url";

describe("resolveWebUrl", () => {
  it("明示設定 NEXT_PUBLIC_WEB_URL を最優先し、末尾スラッシュを除く", () => {
    expect(resolveWebUrl({ NEXT_PUBLIC_WEB_URL: "https://example.com/" })).toBe(
      "https://example.com"
    );
  });

  it("NEXT_PUBLIC_SITE_URL でも明示設定できる", () => {
    expect(resolveWebUrl({ NEXT_PUBLIC_SITE_URL: "https://example.jp" })).toBe(
      "https://example.jp"
    );
  });

  it("未設定時は VERCEL_PROJECT_PRODUCTION_URL を https で使う", () => {
    expect(
      resolveWebUrl({
        VERCEL_PROJECT_PRODUCTION_URL: "my-site.vercel.app",
      })
    ).toBe("https://my-site.vercel.app");
  });

  it("本番ドメインが無ければ VERCEL_URL を https で使う", () => {
    expect(resolveWebUrl({ VERCEL_URL: "my-site-abc.vercel.app" })).toBe(
      "https://my-site-abc.vercel.app"
    );
  });

  it("本番環境では localhost を返さず、フォークの本番ドメインに倒す", () => {
    const url = resolveWebUrl({ NODE_ENV: "production" });
    expect(url).toBe("https://mirai-gikai-higashihiroshima-shi.vercel.app");
    expect(url).not.toContain("localhost");
  });

  it("VERCEL_ENV=production でも localhost を返さない", () => {
    expect(resolveWebUrl({ VERCEL_ENV: "production" })).not.toContain(
      "localhost"
    );
  });

  it("開発環境では localhost を許容する", () => {
    expect(resolveWebUrl({ NODE_ENV: "development" })).toBe(
      "http://localhost:3000"
    );
  });
});
