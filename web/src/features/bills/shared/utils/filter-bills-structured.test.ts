import { describe, expect, it } from "vitest";
import {
  distinctFilterValues,
  filterBillsStructured,
} from "./filter-bills-structured";

const base = {
  sessionId: null,
  typeLabel: null,
  committee: null,
  result: null,
  amountOnly: false,
  docsOnly: false,
};

function bill(patch: Record<string, unknown> = {}) {
  return {
    id: "b1",
    diet_session_id: "s3",
    bill_type_label: "議案",
    committee_name: "総務委員会",
    decision_result_raw: "原案可決",
    status_note: "原案可決",
    amount_yen: 1000,
    ...patch,
  } as never;
}

describe("filterBillsStructured", () => {
  const bills = [
    bill({ id: "b1" }),
    bill({
      id: "b2",
      diet_session_id: "s2",
      bill_type_label: "同意案",
      committee_name: "市民経済委員会",
      decision_result_raw: "同意可決",
      status_note: "同意可決",
      amount_yen: null,
    }),
    bill({
      id: "b3",
      bill_type_label: "報告",
      committee_name: null,
      decision_result_raw: null,
      status_note: "報告（議決対象外）",
      amount_yen: null,
    }),
  ];

  it("会期・種別・委員会で絞れる", () => {
    expect(
      filterBillsStructured(bills, { ...base, sessionId: "s2" }, new Set())
    ).toHaveLength(1);
    expect(
      filterBillsStructured(bills, { ...base, typeLabel: "同意案" }, new Set())
    ).toHaveLength(1);
    expect(
      filterBillsStructured(
        bills,
        { ...base, committee: "総務委員会" },
        new Set()
      )
    ).toHaveLength(1);
  });

  it("結果は原文表記を優先し、報告は status_note で判定する", () => {
    expect(
      filterBillsStructured(bills, { ...base, result: "同意可決" }, new Set())
    ).toHaveLength(1);
    expect(
      filterBillsStructured(
        bills,
        { ...base, result: "報告（議決対象外）" },
        new Set()
      )
    ).toHaveLength(1);
  });

  it("金額あり・資料ありで絞れる", () => {
    expect(
      filterBillsStructured(bills, { ...base, amountOnly: true }, new Set())
    ).toHaveLength(1);
    expect(
      filterBillsStructured(
        bills,
        { ...base, docsOnly: true },
        new Set(["b2", "b3"])
      )
    ).toHaveLength(2);
  });
});

describe("distinctFilterValues", () => {
  it("nullを除き件数の多い順に返す", () => {
    expect(distinctFilterValues(["a", null, "b", "a", "a", "b"])).toEqual([
      { value: "a", count: 3 },
      { value: "b", count: 2 },
    ]);
  });
});
