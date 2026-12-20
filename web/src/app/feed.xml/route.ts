import { siteConfig } from "@/config/site.config";
import { generatedAt } from "@/lib/data/hiroshima-ken";
import { env } from "@/lib/env";
import { buildKenFeedXml, feedPubDate, kenFeedItems } from "@/lib/rss/ken-feed";

/**
 * RSS 2.0 フィード。議決日の新しい順に最大50件。
 * データは seed の静的生成なので、フィードも静的に生成する。
 */
export const dynamic = "force-static";

export function GET() {
  const baseUrl = env.webUrl.replace(/\/$/, "");
  const xml = buildKenFeedXml(
    {
      title: `${siteConfig.siteName} 議案の議決結果`,
      link: baseUrl,
      description:
        "広島県議会の議案の議決結果を、議決日の新しい順にお知らせします（試作）。出典は広島県議会の公式資料のみです。",
      selfUrl: `${baseUrl}/feed.xml`,
      // seed の生成日を最終更新日とする（時刻は日本時間正午固定）
      lastBuildDate: feedPubDate(generatedAt),
    },
    kenFeedItems(baseUrl)
  );
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
