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
} from "./hiroshima-ken-chat";

describe("findBillByContext", () => {
  it("議案ID（slug）で特定できる", () => {
    expect(findBillByContext("ken-62", undefined)?.bill_number).toBe(
      "県第62号議案"
    );
  });
  it("不正なID・名前では特定しない", () => {
    expect(findBillByContext("ken-9999", "存在しない議案")).toBeUndefined();
    expect(findBillByContext(123, null)).toBeUndefined();
  });
});

describe("collectGroundingSources", () => {
  it("言及された議案の公式資料を返す（審議結果が先頭）", () => {
    const sources = collectGroundingSources({
      reply: "県第62号議案は賛成60・反対2で可決されました。",
      question: "県第62号議案の賛否は？",
    });
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.length).toBeLessThanOrEqual(6);
    expect(sources[0].label).toContain("審議結果");
    for (const s of sources) {
      expect(s.url).toMatch(/^https:\/\//);
    }
  });
  it("県第64号の出典に2月分が混入しない", () => {
    const sources = collectGroundingSources({
      reply:
        "県第64号議案「広島県の事務を市町が処理する特例を定める条例の一部を改正する条例案」の付託委員会は総務・生活福祉保健・建設です。",
      question: "県第64号議案の付託委員会はどこですか",
    });
    expect(sources.length).toBeGreaterThan(0);
    for (const s of sources) {
      expect(s.label).not.toContain("2月");
    }
  });
  it("収録外の回答には出典を付けない", () => {
    const sources = collectGroundingSources({
      reply: "収録データにありません。",
      question: "明日の天気は？",
      billContext: findBillByContext("ken-62", undefined),
    });
    expect(sources).toEqual([]);
  });
  it("議案文脈があれば対象議案の出典を先に付ける", () => {
    const sources = collectGroundingSources({
      reply: "この議案は補正予算です。",
      question: "この議案のポイントは？",
      billContext: findBillByContext("ken-62", undefined),
    });
    expect(sources.length).toBeGreaterThan(0);
  });
});

describe("findMentionedBills", () => {
  it("議案番号の短い表記でも拾う", () => {
    const bills = findMentionedBills("県第62号の賛否と報第16号について");
    expect(bills.map((b) => b.slug)).toContain("ken-62");
  });

  it("議案番号の前方一致で別の議案を拾わない", () => {
    const bills = findMentionedBills("県第64号議案の付託委員会はどこですか");
    expect(bills.map((b) => b.slug)).toEqual(["ken-64"]);
  });

  it("同名議案が別会期にあっても番号で特定した議案だけを拾う", () => {
    // 県第23号（2月）と県第64号（9月）は正式件名が同一。
    // 回答に正式件名が出ても、2月分の出典が混入してはいけない。
    const bills = findMentionedBills(
      "県第64号議案「広島県の事務を市町が処理する特例を定める条例の一部を改正する条例案」の付託委員会は総務・生活福祉保健・建設です。"
    );
    expect(bills.map((b) => b.slug)).toEqual(["ken-64"]);
  });
});

describe("buildBillFocus", () => {
  it("詳しい版と算出値注記を含み、URLを含まない", () => {
    const bill = findBillByContext("ken-62", undefined);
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
      billContext: findBillByContext("ken-62", undefined),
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
    expect(isNotFoundReply("県第62号議案は可決されました。")).toBe(false);
  });
});
