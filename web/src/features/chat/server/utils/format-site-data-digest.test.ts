import { describe, expect, it } from "vitest";
import { formatSiteDataDigest, type SiteData } from "./format-site-data-digest";

const sampleData: SiteData = {
  sessions: [
    {
      id: "s2",
      name: "令和8年第2回定例会",
      startDate: "2026-02-13",
      endDate: "2026-03-26",
    },
    {
      id: "s4",
      name: "令和8年第4回定例会",
      startDate: "2026-09-04",
      endDate: "2026-09-25",
    },
  ],
  bills: [
    {
      billNumber: "第1号",
      name: "条例の一部改正について",
      statusNote: "原案可決",
      councilSessionId: "s2",
      summary: "概要文です。",
    },
    {
      billNumber: "第88号",
      name: "補正予算について",
      statusNote: null,
      councilSessionId: "s4",
      summary: null,
    },
  ],
  questions: [
    {
      questionerName: "沖本高博",
      questionerParty: "自由民主党・市民クラブ",
      councilSessionId: "s4",
      topics: [
        { title: "プレミアム付商品券", summary: "商品券の発行について" },
        { title: "防災対策", summary: "防災対策" },
      ],
    },
  ],
  factions: ["自由民主党・市民クラブ", "公明党"],
};

describe("formatSiteDataDigest", () => {
  it("会期ごとの議案件数を出す", () => {
    const result = formatSiteDataDigest(sampleData);

    expect(result).toContain(
      "令和8年第2回定例会（2026-02-13〜2026-03-26）：1件"
    );
    expect(result).toContain(
      "令和8年第4回定例会（2026-09-04〜2026-09-25）：1件"
    );
  });

  it("議案一覧に番号・件名・審議結果・概要を出す", () => {
    const result = formatSiteDataDigest(sampleData);

    expect(result).toContain(
      "[令和8年第2回定例会] 第1号 条例の一部改正について：原案可決（概要文です。）"
    );
    expect(result).toContain("[令和8年第4回定例会] 第88号 補正予算について");
  });

  it("一般質問は質問者・会派・項目を出し、要旨が項目名と同じ場合は重ねない", () => {
    const result = formatSiteDataDigest(sampleData);

    expect(result).toContain(
      "[令和8年第4回定例会] 沖本高博（自由民主党・市民クラブ）：プレミアム付商品券（商品券の発行について）、防災対策"
    );
  });

  it("会派一覧と件数を出す", () => {
    const result = formatSiteDataDigest(sampleData);

    expect(result).toContain("### 会派（2会派）");
    expect(result).toContain("自由民主党・市民クラブ、公明党");
  });

  it("一覧にない情報は推測しないよう指示する", () => {
    const result = formatSiteDataDigest(sampleData);

    expect(result).toContain("掲載されている情報にはありません");
  });

  it("長い概要は80文字で切る", () => {
    const longSummary = "あ".repeat(100);
    const result = formatSiteDataDigest({
      ...sampleData,
      bills: [
        {
          billNumber: "第1号",
          name: "長い概要の議案",
          statusNote: null,
          councilSessionId: "s2",
          summary: longSummary,
        },
      ],
    });

    expect(result).toContain(`${"あ".repeat(80)}…`);
    expect(result).not.toContain(longSummary);
  });
});
