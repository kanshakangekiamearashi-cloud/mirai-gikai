import { describe, expect, it } from "vitest";
import { toJstIsoDate } from "./format-jst-iso-date";

describe("toJstIsoDate", () => {
  it("JST で保存された timestamptz をそのままの日付にする", () => {
    expect(toJstIsoDate("2026-06-25T00:00:00+09:00")).toBe("2026-06-25");
    expect(toJstIsoDate("2026-06-08T10:00:00+09:00")).toBe("2026-06-08");
  });

  it("UTC 境界時刻を JST 暦日に寄せる", () => {
    // 2026-06-24 15:00 UTC = 2026-06-25 00:00 JST
    expect(toJstIsoDate("2026-06-24T15:00:00Z")).toBe("2026-06-25");
    // 1 秒前はまだ前日
    expect(toJstIsoDate("2026-06-24T14:59:59Z")).toBe("2026-06-24");
  });

  it("日付だけの値はそのまま返す", () => {
    expect(toJstIsoDate("2026-06-25")).toBe("2026-06-25");
  });

  it("無い・不正な値は null にする", () => {
    expect(toJstIsoDate(null)).toBeNull();
    expect(toJstIsoDate(undefined)).toBeNull();
    expect(toJstIsoDate("")).toBeNull();
    expect(toJstIsoDate("not-a-date")).toBeNull();
  });
});
