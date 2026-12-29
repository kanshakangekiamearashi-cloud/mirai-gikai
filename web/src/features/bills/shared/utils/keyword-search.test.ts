import { describe, expect, it } from "vitest";
import {
  billMatchesKeyword,
  filterBillsByKeyword,
  splitKeywords,
} from "./keyword-search";

const bills = [
  {
    name: "第83号 監査委員の選任の同意について",
    bill_content: {
      title: "監査委員の選任の同意について",
      summary: "監査委員の選任に同意する",
    },
  },
  {
    name: "第84号 監査委員の選任の同意について",
    bill_content: {
      title: "監査委員の選任の同意について",
      summary: "監査委員の選任に同意する",
    },
  },
  {
    name: "第85号 令和8年度広島市一般会計補正予算（第2号）",
    bill_content: { title: "一般会計補正予算", summary: "約101億円の増額補正" },
  },
];

describe("splitKeywords", () => {
  it("空白で分割し、前後の空白と連続空白を除く", () => {
    expect(splitKeywords("  監査   委員 ")).toEqual(["監査", "委員"]);
  });

  it("空文字なら空配列", () => {
    expect(splitKeywords("")).toEqual([]);
    expect(splitKeywords("   ")).toEqual([]);
  });
});

describe("billMatchesKeyword / filterBillsByKeyword", () => {
  it("議案番号で同名議案を区別できる", () => {
    const result = filterBillsByKeyword(bills, "第84号");
    expect(result).toHaveLength(1);
    expect(result[0].name).toContain("第84号");
  });

  it("複数キーワードは AND 検索になる", () => {
    expect(filterBillsByKeyword(bills, "監査委員 同意")).toHaveLength(2);
    expect(filterBillsByKeyword(bills, "監査委員 予算")).toHaveLength(0);
  });

  it("要約の文言でも探せる", () => {
    expect(filterBillsByKeyword(bills, "101億円")).toHaveLength(1);
  });

  it("カタカナ・ひらがなの表記ゆれを吸収する", () => {
    const kaki = [
      {
        name: "カキの需要回復支援",
        bill_content: { title: "かき養殖の支援", summary: "需要回復" },
      },
    ];
    expect(filterBillsByKeyword(kaki, "かき")).toHaveLength(1);
    expect(filterBillsByKeyword(kaki, "カキ")).toHaveLength(1);
    expect(filterBillsByKeyword(kaki, "かき 需要")).toHaveLength(1);
  });

  it("キーワードが空なら全件を返す", () => {
    expect(filterBillsByKeyword(bills, "")).toHaveLength(3);
    expect(billMatchesKeyword(bills[0], "  ")).toBe(true);
  });
});
