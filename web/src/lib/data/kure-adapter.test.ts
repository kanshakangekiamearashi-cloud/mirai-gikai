import { describe, expect, it } from "vitest";
import { bills } from "./kure";
import { kureBillWithContentById, statusOf } from "./kure-adapter";

describe("結果バッジ（decision_result の表示）", () => {
  it("全171件で status_label が公式の decision_result と一致する", () => {
    expect(bills).toHaveLength(171);
    for (const b of bills) {
      const converted = kureBillWithContentById(b.slug, "normal");
      expect(converted?.status_label).toBe(b.decision_result);
    }
  });

  it("同意・承認・決定・当選・異議なしと答申を「可決」と表示しない", () => {
    for (const result of ["同意", "承認", "決定", "当選", "異議なしと答申"]) {
      const bill = bills.find((b) => b.decision_result === result);
      expect(bill).toBeDefined();
      const converted = kureBillWithContentById(
        (bill as NonNullable<typeof bill>).slug,
        "normal"
      );
      expect(converted?.status_label).toBe(result);
      expect(converted?.status_label).not.toBe("可決");
    }
  });

  it("不採択は rejected、未公表は preparing、報告終了は reported", () => {
    const byResult = (result: string) =>
      bills.find((b) => b.decision_result === result) as NonNullable<
        (typeof bills)[number]
      >;
    expect(statusOf(byResult("不採択"))).toBe("rejected");
    // 9月決算認定20件は議会だより第39号で「認定」が確認できたため、
    // 現在「未公表」の議案はない。変換ロジック自体は合成データで確認する。
    expect(bills.some((b) => b.decision_result === "未公表")).toBe(false);
    expect(
      statusOf({
        ...byResult("可決"),
        decision_result: "未公表",
      })
    ).toBe("preparing");
    expect(statusOf(byResult("認定"))).toBe("approved");
    expect(statusOf(byResult("報告終了"))).toBe("reported");
    expect(statusOf(byResult("可決"))).toBe("approved");
  });
});
