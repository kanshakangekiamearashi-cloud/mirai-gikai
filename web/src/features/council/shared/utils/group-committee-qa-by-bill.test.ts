import { describe, expect, it } from "vitest";
import type { BillCommitteeQa } from "../types";
import {
  type CommitteeQaRowWithBill,
  groupCommitteeQaByBill,
} from "./group-committee-qa-by-bill";

function makeRow(
  overrides: Partial<CommitteeQaRowWithBill> = {}
): CommitteeQaRowWithBill {
  return {
    id: "qa1",
    bill_id: "b1",
    question_summary: "質問の要点",
    answer_summary: "答弁の要点",
    source: "会議録（総務委員会要点記録）",
    seq: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    billName: "議案第1号 テスト条例について",
    billUrl: "https://example.com/bills/b1",
    ...overrides,
  } satisfies CommitteeQaRowWithBill & BillCommitteeQa;
}

describe("groupCommitteeQaByBill", () => {
  it("同じ議案の質疑を1つのエントリにまとめ、項目の順序を保つ", () => {
    const entries = groupCommitteeQaByBill([
      makeRow({ id: "qa1", question_summary: "質問1" }),
      makeRow({ id: "qa2", question_summary: "質問2", seq: 2 }),
    ]);

    expect(entries).toHaveLength(1);
    expect(entries[0].billName).toBe("議案第1号 テスト条例について");
    expect(entries[0].url).toBe("https://example.com/bills/b1");
    expect(entries[0].items.map((item) => item.question)).toEqual([
      "質問1",
      "質問2",
    ]);
  });

  it("議案の初出順にエントリを並べる", () => {
    const entries = groupCommitteeQaByBill([
      makeRow({ id: "qa1", bill_id: "b2", billName: "議案第2号" }),
      makeRow({ id: "qa2", bill_id: "b1", billName: "議案第1号" }),
      makeRow({ id: "qa3", bill_id: "b2", billName: "議案第2号" }),
    ]);

    expect(entries.map((entry) => entry.billName)).toEqual([
      "議案第2号",
      "議案第1号",
    ]);
    expect(entries[0].items).toHaveLength(2);
  });

  it("空入力では空配列を返す", () => {
    expect(groupCommitteeQaByBill([])).toEqual([]);
  });
});
