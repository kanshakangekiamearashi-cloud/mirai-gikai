import { describe, expect, it } from "vitest";
import { extractBillExcerpt } from "./bill-excerpt";
import { extractBillLead } from "./bill-lead";

describe("extractBillExcerpt", () => {
  it("コンテンツが無ければ null", () => {
    expect(extractBillExcerpt(null)).toBeNull();
    expect(extractBillExcerpt(undefined)).toBeNull();
    expect(extractBillExcerpt("")).toBeNull();
  });

  it("「どんな議案ですか」節が無ければ null", () => {
    expect(
      extractBillExcerpt("## 案件\n\n議案第1号「テストについて」")
    ).toBeNull();
  });

  it("詳細ページの要約文（リード文）の冒頭そのものを切り取る", () => {
    const content = `## どんな議案ですか

これは、令和8年度東広島市一般会計補正予算（第3号）を決める議案です。一般会計とは、市の基本的な仕事のお金を扱う会計のことです。補正予算とは、年度の途中で予算を直すことです。

一般会計に3億9,971万5千円を追加し、総額を1,098億4,642万1千円にします。

## 付託委員会

総務委員会`;
    const excerpt = extractBillExcerpt(content);
    const lead = extractBillLead(content);

    // 言い換え文（「これは、…」）も落とさず、要約文の最初のほうを出す
    expect(
      excerpt?.startsWith("これは、令和8年度東広島市一般会計補正予算")
    ).toBe(true);
    // 切り取った部分は要約文の冒頭と一致する
    const core = (excerpt as string).replace(/…$/, "");
    expect(lead?.startsWith(core)).toBe(true);
    expect(excerpt?.endsWith("…")).toBe(true);
    expect(excerpt?.length).toBeLessThanOrEqual(56);
    // 後続の節（付託委員会）は含めない
    expect(excerpt).not.toContain("総務委員会");
  });

  it("冒頭の言い換え文と用語説明も含めて切り取る（旧仕様のように落とさない）", () => {
    const content = `## どんな議案ですか

これは、請負契約を締結することを決める議案です。請負契約とは、工事などを外部の事業者に頼む契約のことです。締結とは、契約を結ぶことです。

工事は、下黒瀬小学校の校舎を長く使えるように改修し、エレベーター棟などを増築する工事です。`;
    const excerpt = extractBillExcerpt(content);

    expect(excerpt?.startsWith("これは、請負契約を締結すること")).toBe(true);
    expect(excerpt).toContain("請負契約とは");
  });

  it("最初の文だけで上限を超える場合は句読点で切る", () => {
    const content = `## どんな議案ですか

これは、第3次東広島市都市計画マスタープランを改定することを決める議案です。都市計画マスタープランとは、まちづくりの基本的な計画のことです。

改定の主な内容は、令和12年の目標人口を20万2,000人から20万5,000人へ引き上げることです。`;
    const excerpt = extractBillExcerpt(content, { maxLength: 40 });

    expect(excerpt?.startsWith("これは、第3次東広島市都市計画")).toBe(true);
    expect(excerpt?.endsWith("…")).toBe(true);
    expect(excerpt?.length).toBeLessThanOrEqual(41);
  });

  it("文単位で収まる分は文の終わりで切り、残り幅が小さいときは文の途中を足さない", () => {
    const first = `${"あ".repeat(30)}。`;
    const second = `${"い".repeat(50)}。`;
    const content = `## どんな議案ですか

${first}${second}`;
    expect(extractBillExcerpt(content, { maxLength: 40 })).toBe(
      `${"あ".repeat(30)}…`
    );
  });

  it("Markdown記法（強調・リンク）は落とす", () => {
    const content = `## どんな議案ですか

これは、予算を決める議案です。総額は**16億円**で、詳しくは[市の資料](https://example.com)を見てください。`;
    const excerpt = extractBillExcerpt(content);

    expect(excerpt).toBe(
      "これは、予算を決める議案です。総額は16億円で、詳しくは市の資料を見てください。"
    );
  });

  it("節の冒頭が見出しと同じなら null", () => {
    const content = `## どんな議案ですか

公園を整備する議案`;
    expect(
      extractBillExcerpt(content, { heading: "公園を整備する議案" })
    ).toBeNull();
  });

  it("上限以内なら切り取らずそのまま返す", () => {
    const content = `## どんな議案ですか

これは、図書館の指定管理者を決める議案です。`;
    expect(extractBillExcerpt(content)).toBe(
      "これは、図書館の指定管理者を決める議案です。"
    );
  });

  it("上限を指定すればその長さまで切り取る", () => {
    const content = `## どんな議案ですか

これは、令和8年度東広島市一般会計補正予算（第3号）を決める議案です。一般会計とは、市の基本的な仕事のお金を扱う会計のことです。補正予算とは、年度の途中で予算を直すことです。一般会計に3億9,971万5千円を追加します。`;
    const excerpt = extractBillExcerpt(content, { maxLength: 90 });

    expect(excerpt?.length).toBeGreaterThan(56);
    expect(excerpt?.length).toBeLessThanOrEqual(91);
    expect(excerpt).toContain("補正予算とは");
  });
});
