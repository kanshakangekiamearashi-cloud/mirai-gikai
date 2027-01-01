import { describe, expect, it } from "vitest";
import {
  buildBillFocus,
  buildSuggestions,
  classifyUnanswered,
  collectGroundingSources,
  findBillByContext,
  findMentionedBills,
  formatSourcesMarkdown,
  isNotFoundReply,
} from "./kure-chat";

describe("findBillByContext", () => {
  it("議案ID（slug）で特定できる", () => {
    expect(findBillByContext("dec-160", undefined)?.bill_number).toBe(
      "議第133号"
    );
  });
  it("不正なID・名前では特定しない", () => {
    expect(findBillByContext("dec-9999", "存在しない議案")).toBeUndefined();
    expect(findBillByContext(123, null)).toBeUndefined();
  });
});

describe("collectGroundingSources", () => {
  it("言及された議案の公式資料を返す（審議結果が先頭）", () => {
    const sources = collectGroundingSources({
      reply: "議第133号は可決されました。",
      question: "議第133号の賛否は？",
    });
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.length).toBeLessThanOrEqual(6);
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
  it("議第133号の出典に他会期分が混入しない", () => {
    const sources = collectGroundingSources({
      reply: "議第133号「契約の締結について」は可決されました。",
      question: "議第133号の付託委員会はどこですか",
    });
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.label).not.toContain("3月定例会");
    }
  });
  it("収録外の回答には出典を付けない", () => {
    const sources = collectGroundingSources({
      reply: "収録データにありません。",
      question: "明日の天気は？",
      billContext: findBillByContext("dec-160", undefined),
    });
    expect(sources).toEqual([]);
  });
  it("議案文脈があれば対象議案の出典を先に付ける", () => {
    const sources = collectGroundingSources({
      reply: "この議案は補正予算です。",
      question: "この議案のポイントは？",
      billContext: findBillByContext("dec-160", undefined),
    });
    expect(sources.length).toBeGreaterThan(0);
  });
});

describe("findMentionedBills", () => {
  it("議案番号の短い表記でも拾う", () => {
    const bills = findMentionedBills("議第133号の賛否と報告第1号について");
    expect(bills.map((b) => b.slug)).toContain("dec-160");
  });

  it("議案番号の前方一致で別の議案を拾わない", () => {
    const bills = findMentionedBills("議第133号の付託委員会はどこですか");
    expect(bills.map((b) => b.slug)).toEqual(["dec-160"]);
  });

  it("同名議案が別会期にあっても番号で特定した議案だけを拾う", () => {
    // 「契約の締結について」は複数会期に同名議案がある。
    // 回答に正式件名が出ても、他会期分の出典が混入してはいけない。
    const bills = findMentionedBills(
      "議第133号「契約の締結について」は可決されました。"
    );
    expect(bills.map((b) => b.slug)).toEqual(["dec-160"]);
  });
});

describe("buildBillFocus", () => {
  it("詳しい版と算出値注記を含み、URLを含まない", () => {
    const bill = findBillByContext("dec-160", undefined);
    expect(bill).toBeDefined();
    const focus = buildBillFocus(bill as NonNullable<typeof bill>);
    expect(focus).toContain("算出値");
    expect(focus).not.toContain("https://");
  });
});

describe("buildSuggestions", () => {
  it("議案文脈では賛否・影響・公式資料を出す", () => {
    const suggestions = buildSuggestions({
      question: "この議案のポイントは？",
      reply: "補正予算です。",
      billContext: findBillByContext("dec-160", undefined),
    });
    expect(suggestions).toHaveLength(3);
    expect(suggestions.join(" ")).toContain("公式資料");
  });
  it("収録外では収録範囲の例を出す", () => {
    const suggestions = buildSuggestions({
      question: "明日の天気は？",
      reply: "収録データにありません。",
    });
    expect(suggestions).toHaveLength(3);
  });
});

describe("classifyUnanswered", () => {
  it("分類と事前定義キーワードだけを返す", () => {
    const result = classifyUnanswered("明日の天気を教えて");
    expect(result.category).toBe("天気・生活情報");
    expect(result.keywords).toContain("天気");
  });
  it("未知の質問はその他収録外でキーワードなし", () => {
    const result = classifyUnanswered("おすすめの映画は？");
    expect(result.category).toBe("その他収録外");
    expect(result.keywords).toEqual([]);
  });
});

describe("formatSourcesMarkdown", () => {
  it("出典が無ければ空文字", () => {
    expect(formatSourcesMarkdown([])).toBe("");
  });
});

describe("isNotFoundReply", () => {
  it("言い換えられた収録外回答も判定できる", () => {
    expect(isNotFoundReply("収録データにありません。")).toBe(true);
    expect(
      isNotFoundReply("収録データには天気に関する情報は載っていません。")
    ).toBe(true);
    expect(isNotFoundReply("議第133号は可決されました。")).toBe(false);
  });
});

describe("findMentionedBills 前方境界（接頭辞つき番号）", () => {
  it("会議第6号の内側の「議第6号」に誤一致しない", () => {
    const slugs = findMentionedBills("会議第6号について教えて").map(
      (b) => b.slug
    );
    expect(slugs).toContain("dec-145");
    expect(slugs).not.toContain("mar-27");
  });

  it("請議第1号の内側の「議第1号」に誤一致しない", () => {
    const slugs = findMentionedBills("請議第1号は不採択でした").map(
      (b) => b.slug
    );
    expect(slugs).toContain("jun-67");
    const gi1 = findMentionedBills("議第1号について");
    for (const b of gi1) expect(b.bill_number).toBe("議第1号");
    expect(slugs).not.toContain(gi1[0]?.slug);
  });

  it("議第141号と議第14号を取り違えない", () => {
    expect(
      findMentionedBills("議第141号の賛否は？").map((b) => b.slug)
    ).toEqual(["dec-146"]);
    expect(findMentionedBills("議第14号の賛否は？").map((b) => b.slug)).toEqual(
      ["mar-35"]
    );
  });

  it("会議第6号の出典に3月定例会分が混入しない", () => {
    const sources = collectGroundingSources({
      reply: "会議第6号は可決されました。",
      question: "会議第6号について教えて",
    });
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.label).not.toContain("3月定例会");
    }
  });
});
