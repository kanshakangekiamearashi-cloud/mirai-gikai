import { describe, expect, it } from "vitest";
import {
  type BillConclusionSource,
  buildBillConclusionItems,
  formatJstDate,
} from "./bill-conclusion";

function bill(patch: Partial<BillConclusionSource> = {}): BillConclusionSource {
  return {
    name: "議案第150号 令和8年度東広島市一般会計補正予算（第3号）",
    status: "enacted",
    status_note: "原案可決",
    submitted_date: "2026-08-31T00:00:00+09:00",
    decision_date: "2026-09-17",
    decision_result_raw: "原案可決",
    committee_name: "総務委員会",
    amount_raw: "3億9,971万5千円",
    amount_kind: "補正予算の追加額",
    ...patch,
  };
}

describe("formatJstDate", () => {
  it("JST保存の日時を日本時間の日付で返す", () => {
    expect(formatJstDate("2026-08-31T00:00:00+09:00")).toBe("2026年8月31日");
    expect(formatJstDate("2026-09-17")).toBe("2026年9月17日");
  });
  it("nullや不正値は null", () => {
    expect(formatJstDate(null)).toBeNull();
    expect(formatJstDate("not-a-date")).toBeNull();
  });
});

describe("buildBillConclusionItems", () => {
  it("結果・議決日・提出日・委員会・金額の順に並ぶ", () => {
    expect(buildBillConclusionItems(bill())).toEqual([
      { label: "議決結果", value: "原案可決" },
      { label: "議決日", value: "2026年9月17日" },
      { label: "提出日", value: "2026年8月31日" },
      { label: "付託委員会", value: "総務委員会" },
      { label: "金額", value: "3億9,971万5千円（補正予算の追加額）" },
    ]);
  });

  it("無い項目は行ごと出さない", () => {
    const items = buildBillConclusionItems(
      bill({ committee_name: null, amount_raw: null, amount_kind: null })
    );
    expect(items.map((i) => i.label)).toEqual(["議決結果", "議決日", "提出日"]);
  });

  it("報告は議決対象外と明示し、議決日を出さない", () => {
    const items = buildBillConclusionItems(
      bill({
        name: "報告第14号 専決処分の報告について",
        status: "reported",
        status_note: "報告（議決対象外）",
        decision_date: null,
        decision_result_raw: null,
        committee_name: null,
        amount_raw: null,
        amount_kind: null,
      })
    );
    expect(items[0]).toEqual({
      label: "議決結果",
      value: "報告（議決対象外）",
    });
    expect(items.some((i) => i.label === "議決日")).toBe(false);
  });

  it("原文表記が無い場合は status_note に倒す", () => {
    const items = buildBillConclusionItems(
      bill({ decision_result_raw: null, status_note: "適任可決" })
    );
    expect(items[0].value).toBe("適任可決");
  });
});
