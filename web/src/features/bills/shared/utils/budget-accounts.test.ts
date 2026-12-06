import { describe, expect, it } from "vitest";
import { classifyBudgetAccount, groupBudgetBills } from "./budget-accounts";

describe("classifyBudgetAccount", () => {
  it("一般会計の当初・補正予算は一般会計", () => {
    expect(
      classifyBudgetAccount("議案第85号 令和8年度東広島市一般会計予算")
    ).toBe("一般会計");
    expect(
      classifyBudgetAccount(
        "議案第150号 令和8年度東広島市一般会計補正予算（第3号）"
      )
    ).toBe("一般会計");
  });
  it("特別会計・財産区は特別会計", () => {
    expect(
      classifyBudgetAccount("議案第92号 令和8年度東広島市介護保険特別会計予算")
    ).toBe("特別会計");
    expect(
      classifyBudgetAccount(
        "議案第93号 令和8年度東広島市上三永財産区特別会計予算"
      )
    ).toBe("特別会計");
  });
  it("下水道事業会計は企業会計（特別会計より先に判定）", () => {
    expect(
      classifyBudgetAccount("議案第103号 令和8年度東広島市下水道事業会計予算")
    ).toBe("企業会計");
    expect(
      classifyBudgetAccount(
        "議案第154号 令和8年度東広島市下水道事業会計補正予算（第1号）"
      )
    ).toBe("企業会計");
  });
  it("決算の認定は専用グループ", () => {
    expect(
      classifyBudgetAccount(
        "議案第155号 令和7年度東広島市歳入歳出決算の認定について"
      )
    ).toBe("決算の認定");
    expect(
      classifyBudgetAccount(
        "議案第156号 令和7年度東広島市下水道事業会計決算の認定について"
      )
    ).toBe("決算の認定");
  });
  it("予算でも決算でもない議案は対象外", () => {
    expect(classifyBudgetAccount("議案第147号 条例の制定について")).toBeNull();
    expect(
      classifyBudgetAccount(
        "報告第13号 令和7年度東広島市下水道事業会計予算繰越計算書について"
      )
    ).toBeNull();
  });
});

describe("groupBudgetBills", () => {
  it("グループの順序を保ち、対象外を除く", () => {
    const groups = groupBudgetBills([
      {
        id: "1",
        name: "議案第103号 令和8年度東広島市下水道事業会計予算",
        amount_raw: null,
        amount_kind: null,
      },
      {
        id: "2",
        name: "議案第85号 令和8年度東広島市一般会計予算",
        amount_raw: "1,089億2,000万円",
        amount_kind: "予算総額",
      },
      {
        id: "3",
        name: "議案第147号 条例の制定について",
        amount_raw: null,
        amount_kind: null,
      },
    ]);
    expect(groups.map((g) => g.group)).toEqual(["一般会計", "企業会計"]);
    expect(groups[0].bills).toHaveLength(1);
  });
});
