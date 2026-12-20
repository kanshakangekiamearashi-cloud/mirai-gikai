import { describe, expect, it } from "vitest";
import { bills } from "@/lib/data/hiroshima-ken";
import {
  buildKenFeedXml,
  escapeXml,
  FEED_ITEM_LIMIT,
  feedPubDate,
  kenFeedItems,
} from "./ken-feed";

describe("escapeXml", () => {
  it("XMLの特殊文字をすべてエスケープする", () => {
    expect(escapeXml(`a & b <c> "d" 'e'`)).toBe(
      "a &amp; b &lt;c&gt; &quot;d&quot; &apos;e&apos;"
    );
  });

  it("& を先に処理して二重エスケープしない", () => {
    expect(escapeXml("&lt;")).toBe("&amp;lt;");
  });
});

describe("feedPubDate", () => {
  it("議決日の日本時間正午を RFC 822 で返す", () => {
    // 2026-10-06 12:00 JST = 2026-10-06 03:00 UTC
    expect(feedPubDate("2026-10-06")).toBe("Tue, 06 Oct 2026 03:00:00 GMT");
  });
});

describe("kenFeedItems（実データ）", () => {
  const items = kenFeedItems("https://example.com/");

  it("最大50件で、議決日の新しい順", () => {
    expect(items.length).toBe(FEED_ITEM_LIMIT);
    const dates = items.map((i) => new Date(i.pubDate).getTime());
    const sorted = [...dates].sort((a, b) => b - a);
    expect(dates).toEqual(sorted);
  });

  it("先頭は直近の議決日（2026年10月6日）の議案", () => {
    expect(items[0].pubDate).toBe(feedPubDate("2026-10-06"));
    expect(items[0].link).toMatch(/^https:\/\/example\.com\/bills\//);
    expect(items[0].guid).toBe(items[0].link);
  });

  it("議決日の無い議案（継続・報告・決算認定待ち）は含めない", () => {
    const noDecision = new Set(
      bills.filter((b) => !b.decision_date).map((b) => b.slug)
    );
    for (const item of items) {
      const slug = item.link.split("/bills/")[1];
      expect(noDecision.has(slug)).toBe(false);
    }
  });

  it("タイトルに議案番号・正式件名・結果が入る", () => {
    const ken62 = items.find((i) => i.link.endsWith("/bills/ken-62"));
    if (!ken62) throw new Error("ken-62 feed item not found");
    expect(ken62.title).toContain("県第62号議案");
    expect(ken62.title).toContain("令和8年度広島県一般会計補正予算（第2号）");
    expect(ken62.title).toContain("原案可決");
    expect(ken62.category).toContain("9月");
  });
});

describe("buildKenFeedXml", () => {
  it("RSS 2.0 として妥当な骨格とエスケープ済み本文を出す", () => {
    const xml = buildKenFeedXml(
      {
        title: "みらい議会＠広島県 <試作>",
        link: "https://example.com",
        description: "説明 & 補足",
        selfUrl: "https://example.com/feed.xml",
        lastBuildDate: "Tue, 06 Oct 2026 03:00:00 GMT",
      },
      [
        {
          title: "A & B",
          link: "https://example.com/bills/ken-62",
          guid: "https://example.com/bills/ken-62",
          description: "本文 <b>太字</b>",
          pubDate: "Tue, 06 Oct 2026 03:00:00 GMT",
          category: "令和8年9月定例会",
        },
      ]
    );
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain("<title>みらい議会＠広島県 &lt;試作&gt;</title>");
    expect(xml).toContain("<description>説明 &amp; 補足</description>");
    expect(xml).toContain("<title>A &amp; B</title>");
    expect(xml).toContain("本文 &lt;b&gt;太字&lt;/b&gt;");
    expect(xml).toContain('rel="self"');
    expect(xml).not.toContain("<b>太字</b>");
  });
});
