import { describe, expect, it } from "vitest";
import { bills } from "./hiroshima-ken";
import { kenBillWithContentById } from "./hiroshima-ken-adapter";

describe("結果バッジ（decision_result の表示）", () => {
  it("同意6・承認2・認定2の計10件は公式結果語をそのまま出す", () => {
    const targets = bills.filter((b) =>
      ["同意", "承認", "認定"].includes(b.decision_result)
    );
    expect(targets).toHaveLength(10);
    for (const b of targets) {
      const converted = kenBillWithContentById(b.slug, "normal");
      expect(converted?.status_label).toBe(b.decision_result);
      expect(converted?.status_label).not.toBe("可決");
    }
  });

  it("原案可決など従来どおりの表示は status_label を付けない", () => {
    expect(bills).toHaveLength(166);
    for (const b of bills) {
      if (["同意", "承認", "認定"].includes(b.decision_result)) continue;
      const converted = kenBillWithContentById(b.slug, "normal");
      expect(converted?.status_label).toBeUndefined();
    }
  });
});
