import { describe, expect, it } from "vitest";
import {
  type ChatValidationFacts,
  extractAmountsYen,
  extractBillResults,
  extractDates,
  parseJapaneseAmountToYen,
  validateChatAnswer,
} from "./validate-chat-answer";

describe("parseJapaneseAmountToYen", () => {
  it("億・万・千の組み合わせを換算する", () => {
    expect(parseJapaneseAmountToYen("1,089億2,000万円")).toBe(108_920_000_000);
    expect(parseJapaneseAmountToYen("3億9,971万5千円")).toBe(399_715_000);
    expect(parseJapaneseAmountToYen("500万円")).toBe(5_000_000);
    expect(parseJapaneseAmountToYen("6,000万円")).toBe(60_000_000);
    expect(parseJapaneseAmountToYen("20億687万1千円")).toBe(2_006_871_000);
    expect(parseJapaneseAmountToYen("24億1,917万2,435円")).toBe(2_419_172_435);
    expect(parseJapaneseAmountToYen("500円")).toBe(500);
  });
  it("金額でないものは null", () => {
    expect(parseJapaneseAmountToYen("2026年")).toBeNull();
    expect(parseJapaneseAmountToYen("円")).toBeNull();
  });
});

describe("extractAmountsYen / extractDates", () => {
  it("文中の金額と日付を抜き出す", () => {
    const text =
      "一般会計予算は1,089億2,000万円で、2026年3月25日に原案可決されました。令和8年9月30日までの事業です。";
    expect(extractAmountsYen(text)).toEqual([108_920_000_000]);
    expect(extractDates(text)).toEqual(["2026-03-25", "2026-09-30"]);
  });
});

describe("extractBillResults", () => {
  it("同じ文の議案ラベルと結果表現を組にする", () => {
    expect(extractBillResults("議案第85号は原案可決されました。")).toEqual([
      { label: "議案第85号", resultWord: "原案可決" },
      { label: "議案第85号", resultWord: "可決" },
    ]);
  });
});

const facts: ChatValidationFacts = {
  amountsYen: new Set([108_920_000_000]),
  dates: new Set(["2026-03-25"]),
  billResults: new Map([
    ["議案第85号", new Set(["原案可決"])],
    ["報告第13号", new Set<string>()],
  ]),
};

describe("validateChatAnswer", () => {
  it("正しい金額・日付・結果は通す", () => {
    const result = validateChatAnswer(
      "議案第85号（一般会計予算1,089億2,000万円）は2026年3月25日に原案可決されました。",
      facts
    );
    expect(result.ok).toBe(true);
  });
  it("金額の改変を検出する", () => {
    const result = validateChatAnswer(
      "一般会計予算は1,090億2,000万円です。",
      facts
    );
    expect(result.ok).toBe(false);
    expect(result.violations[0].kind).toBe("amount");
  });
  it("日付の改変を検出する", () => {
    const result = validateChatAnswer("議決日は2026年3月26日です。", facts);
    expect(result.ok).toBe(false);
    expect(result.violations[0].kind).toBe("date");
  });
  it("結果の言い換えミス（否決）を検出する", () => {
    const result = validateChatAnswer("議案第85号は否決されました。", facts);
    expect(result.ok).toBe(false);
    expect(result.violations.some((v) => v.kind === "result")).toBe(true);
  });
  it("報告に結果表現が付いたら検出する", () => {
    const result = validateChatAnswer("報告第13号は可決されました。", facts);
    expect(result.ok).toBe(false);
  });
  it("数値を含まない回答は通す", () => {
    expect(validateChatAnswer("市長は髙垣廣德さんです。", facts).ok).toBe(true);
  });
});
