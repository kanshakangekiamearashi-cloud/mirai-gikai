import { describe, expect, it } from "vitest";
import { extractBillDigestFacts } from "./extract-bill-digest-facts";

const SAMPLE_CONTENT = `## どんな議案ですか

これは、令和8年度東広島市一般会計補正予算（第3号）を決める議案です。一般会計とは、市の基本的な仕事のお金を扱う会計のことです。

一般会計に3億9,971万5千円を追加し、総額を1,098億4,642万1千円にします。歳出では、民生費への追加が最も大きく、社会福祉や子育てなどに充てます。

## 付託委員会

総務委員会

## なぜ必要か

年度の途中で必要になった支出に対応するための補正です。
`;

describe("extractBillDigestFacts", () => {
  it("付託委員会・数値文を本文から抜き出す", () => {
    const facts = extractBillDigestFacts(SAMPLE_CONTENT);

    expect(facts.referredCommittee).toBe("総務委員会");
    expect(facts.numericHighlights).toBe(
      "一般会計に3億9,971万5千円を追加し、総額を1,098億4,642万1千円にします。"
    );
    expect(facts.voteBreakdown).toBeNull();
  });

  it("賛否の内訳は人数が併記された場合だけ抜き出す", () => {
    const content = `## 主な論点

採決では賛成26・反対1・欠席1（議長を除く）となり、意見が分かれました。
`;
    expect(extractBillDigestFacts(content).voteBreakdown).toBe(
      "賛成26・反対1・欠席1"
    );

    const noNumbers = `## 主な論点

採決では賛成多数で可決されました。
`;
    expect(extractBillDigestFacts(noNumbers).voteBreakdown).toBeNull();
  });

  it("全角数字の賛否は半角にそろえて返す", () => {
    const content = "採決では賛成２６・反対１となり、意見が分かれました。";
    expect(extractBillDigestFacts(content).voteBreakdown).toBe("賛成26・反対1");
  });

  it("付託委員会の節が無い議案では null のままにする", () => {
    const content = `## どんな議案ですか

専決処分の報告です。
`;
    const facts = extractBillDigestFacts(content);
    expect(facts.referredCommittee).toBeNull();
    expect(facts.numericHighlights).toBeNull();
  });

  it("数値文は最大2文までで、180字を超える文は足さない", () => {
    const tooLong = `あ${"い".repeat(170)}に1,000円を追加します。`;
    const content = `## どんな議案ですか

${tooLong}2,000円を交付します。3,000円を補助します。4,000円を支給します。
`;
    const facts = extractBillDigestFacts(content);
    // 180字を超える1文目は落とし、短い文から最大2文までを拾う
    expect(facts.numericHighlights).toBe(
      "2,000円を交付します。3,000円を補助します。"
    );
  });

  it("本文が無い場合はすべて null を返す", () => {
    expect(extractBillDigestFacts(null)).toEqual({
      referredCommittee: null,
      voteBreakdown: null,
      numericHighlights: null,
    });
    expect(extractBillDigestFacts(undefined)).toEqual({
      referredCommittee: null,
      voteBreakdown: null,
      numericHighlights: null,
    });
    expect(extractBillDigestFacts("")).toEqual({
      referredCommittee: null,
      voteBreakdown: null,
      numericHighlights: null,
    });
  });
});
