import { describe, expect, it } from "vitest";

import { getBillStatusLabel } from "./index";

describe("getBillStatusLabel", () => {
  it("returns '準備中' for preparing", () => {
    expect(getBillStatusLabel("preparing")).toBe("準備中");
  });

  it("returns '提出済み' for introduced", () => {
    expect(getBillStatusLabel("introduced")).toBe("提出済み");
  });

  it("returns '可決' for enacted without a name", () => {
    expect(getBillStatusLabel("enacted")).toBe("可決");
  });

  it("returns '否決' for rejected", () => {
    expect(getBillStatusLabel("rejected")).toBe("否決");
  });

  it("returns '報告' for reported", () => {
    expect(getBillStatusLabel("reported")).toBe("報告");
  });

  it("returns '撤回承認' for withdrawn", () => {
    expect(getBillStatusLabel("withdrawn")).toBe("撤回承認");
  });

  describe("in_originating_house", () => {
    it("returns '市議会審議中' when originatingHouse is HR", () => {
      expect(getBillStatusLabel("in_originating_house", "HR")).toBe(
        "市議会審議中"
      );
    });

    it("returns '市議会審議中' when originatingHouse is HC", () => {
      expect(getBillStatusLabel("in_originating_house", "HC")).toBe(
        "市議会審議中"
      );
    });

    it("returns '審議中' when originatingHouse is undefined", () => {
      expect(getBillStatusLabel("in_originating_house")).toBe("審議中");
    });

    it("returns '審議中' when originatingHouse is null", () => {
      expect(getBillStatusLabel("in_originating_house", null)).toBe("審議中");
    });
  });

  describe("in_receiving_house", () => {
    it("returns '市議会審議中' when originatingHouse is HR", () => {
      expect(getBillStatusLabel("in_receiving_house", "HR")).toBe(
        "市議会審議中"
      );
    });

    it("returns '市議会審議中' when originatingHouse is HC", () => {
      expect(getBillStatusLabel("in_receiving_house", "HC")).toBe(
        "市議会審議中"
      );
    });

    it("returns '審議中' when originatingHouse is undefined", () => {
      expect(getBillStatusLabel("in_receiving_house")).toBe("審議中");
    });

    it("returns '審議中' when originatingHouse is null", () => {
      expect(getBillStatusLabel("in_receiving_house", null)).toBe("審議中");
    });
  });

  it("returns the status string as-is for unknown status", () => {
    // biome-ignore lint/suspicious/noExplicitAny: テスト用に未知のステータスを渡す
    expect(getBillStatusLabel("unknown_status" as any)).toBe("unknown_status");
  });
});
