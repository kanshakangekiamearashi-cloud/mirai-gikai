import { describe, expect, it } from "vitest";
import type { BillStatusEnum } from "../types";
import {
  countByStatusGroup,
  filterByStatusGroup,
  isBillStatusGroup,
  toBillStatusGroup,
} from "./bill-status-group";

const bill = (status: BillStatusEnum) => ({ status });

describe("toBillStatusGroup", () => {
  it("衆参どちらの審議中も「審議中」に畳む", () => {
    expect(toBillStatusGroup("in_originating_house")).toBe("deliberating");
    expect(toBillStatusGroup("in_receiving_house")).toBe("deliberating");
  });

  // 既存の getCardStatusLabel が introduced を「市議会審議中」に含めるため、
  // ここで「審議待ち」に落とすとバッジとタブが食い違う。
  it("提出済みは既存バッジに合わせて「審議中」に含める", () => {
    expect(toBillStatusGroup("introduced")).toBe("deliberating");
  });

  it("提出前だけが「審議待ち」になる", () => {
    expect(toBillStatusGroup("preparing")).toBe("waiting");
  });

  it("議決済みと否決はそのまま", () => {
    expect(toBillStatusGroup("enacted")).toBe("enacted");
    expect(toBillStatusGroup("rejected")).toBe("rejected");
  });

  it("報告は専用グループ（議決済みに混ぜない）", () => {
    expect(toBillStatusGroup("reported")).toBe("reported");
  });

  it("撤回承認は専用グループ（審議中・議決済みに混ぜない）", () => {
    expect(toBillStatusGroup("withdrawn")).toBe("withdrawn");
  });
});

describe("isBillStatusGroup", () => {
  it("既知のグループだけ通す", () => {
    expect(isBillStatusGroup("all")).toBe(true);
    expect(isBillStatusGroup("deliberating")).toBe(true);
  });

  it("未知の値は弾く", () => {
    expect(isBillStatusGroup("introduced")).toBe(false);
    expect(isBillStatusGroup(undefined)).toBe(false);
    expect(isBillStatusGroup(3)).toBe(false);
  });
});

describe("countByStatusGroup", () => {
  it("グループごとに数え、all は総数にする", () => {
    const counts = countByStatusGroup([
      bill("in_originating_house"),
      bill("in_receiving_house"),
      bill("introduced"),
      bill("preparing"),
      bill("enacted"),
      bill("rejected"),
    ]);

    expect(counts).toEqual({
      all: 6,
      deliberating: 3,
      waiting: 1,
      enacted: 1,
      rejected: 1,
      reported: 0,
      withdrawn: 0,
    });
  });

  it("空なら全て0", () => {
    expect(countByStatusGroup([])).toEqual({
      all: 0,
      deliberating: 0,
      waiting: 0,
      enacted: 0,
      rejected: 0,
      reported: 0,
      withdrawn: 0,
    });
  });
});

describe("filterByStatusGroup", () => {
  const bills = [
    bill("in_originating_house"),
    bill("enacted"),
    bill("preparing"),
  ];

  it("all は素通しする", () => {
    expect(filterByStatusGroup(bills, "all")).toHaveLength(3);
  });

  it("指定グループだけ残す", () => {
    expect(filterByStatusGroup(bills, "enacted")).toEqual([bill("enacted")]);
  });

  it("報告グループは報告だけ残す", () => {
    const withReport = [...bills, bill("reported")];
    expect(filterByStatusGroup(withReport, "reported")).toEqual([
      bill("reported"),
    ]);
    expect(isBillStatusGroup("reported")).toBe(true);
  });

  it("撤回承認グループは撤回承認だけ残す", () => {
    const withWithdrawn = [...bills, bill("withdrawn")];
    expect(filterByStatusGroup(withWithdrawn, "withdrawn")).toEqual([
      bill("withdrawn"),
    ]);
    expect(isBillStatusGroup("withdrawn")).toBe(true);
    expect(countByStatusGroup(withWithdrawn).withdrawn).toBe(1);
  });

  it("該当が無ければ空", () => {
    expect(filterByStatusGroup(bills, "rejected")).toEqual([]);
  });

  it("元の配列を壊さない", () => {
    const input = [bill("enacted")];
    filterByStatusGroup(input, "all").push(bill("rejected"));
    expect(input).toHaveLength(1);
  });
});
