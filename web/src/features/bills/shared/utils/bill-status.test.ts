import { describe, expect, it } from "vitest";
import { getCardStatusLabel, getStatusVariant } from "./bill-status";

describe("getCardStatusLabel", () => {
  it.each([
    ["introduced", "市議会審議中"],
    ["in_originating_house", "市議会審議中"],
    ["in_receiving_house", "市議会審議中"],
  ] as const)("審議中ステータス %s → %s", (status, expected) => {
    expect(getCardStatusLabel(status)).toBe(expected);
  });

  it("enacted → 種別ラベル（名称なしは「可決」）", () => {
    expect(getCardStatusLabel("enacted")).toBe("可決");
  });

  it("enacted は正式名称の種別でラベルが変わる", () => {
    expect(
      getCardStatusLabel("enacted", "同意案第1号 委員の選任の同意について")
    ).toBe("同意");
    expect(
      getCardStatusLabel(
        "enacted",
        "議案第155号 令和7年度東広島市歳入歳出決算の認定について"
      )
    ).toBe("認定");
    expect(
      getCardStatusLabel("enacted", "承認案第1号 専決処分の承認について")
    ).toBe("承認");
  });

  it("rejected → 否決", () => {
    expect(getCardStatusLabel("rejected")).toBe("否決");
  });

  it("reported → 報告", () => {
    expect(getCardStatusLabel("reported")).toBe("報告");
  });

  it("withdrawn → 撤回承認", () => {
    expect(getCardStatusLabel("withdrawn")).toBe("撤回承認");
  });

  it("preparing → 議案提出前", () => {
    expect(getCardStatusLabel("preparing")).toBe("議案提出前");
  });
});

describe("getStatusVariant", () => {
  it.each([
    ["introduced", "light"],
    ["in_originating_house", "light"],
    ["in_receiving_house", "light"],
  ] as const)("審議中ステータス %s → %s", (status, expected) => {
    expect(getStatusVariant(status)).toBe(expected);
  });

  it("enacted → default", () => {
    expect(getStatusVariant("enacted")).toBe("default");
  });

  it("rejected → dark", () => {
    expect(getStatusVariant("rejected")).toBe("dark");
  });

  it("reported → muted", () => {
    expect(getStatusVariant("reported")).toBe("muted");
  });

  it("withdrawn → muted", () => {
    expect(getStatusVariant("withdrawn")).toBe("muted");
  });

  it("preparing → muted", () => {
    expect(getStatusVariant("preparing")).toBe("muted");
  });
});
