import { describe, expect, it, vi } from "vitest";

import {
  formatDate,
  formatDateJST,
  formatDateWithDots,
  formatSessionPeriod,
  getJapanTime,
} from "./date";

describe("formatDate", () => {
  it("formats a date string in Japanese locale", () => {
    expect(formatDate("2025-01-15")).toBe("2025年1月15日");
  });

  it("formats a date with double-digit month and day", () => {
    expect(formatDate("2025-12-31")).toBe("2025年12月31日");
  });

  it("formats an ISO datetime string", () => {
    expect(formatDate("2025-03-05T10:00:00Z")).toBe("2025年3月5日");
  });
});

describe("formatDateWithDots", () => {
  it("formats a date with dot separator without zero-padding", () => {
    expect(formatDateWithDots("2025-10-01")).toBe("2025.10.1");
  });

  it("formats single-digit month and day without padding", () => {
    expect(formatDateWithDots("2025-01-05")).toBe("2025.1.5");
  });

  it("formats double-digit month and day", () => {
    expect(formatDateWithDots("2025-12-31")).toBe("2025.12.31");
  });
});

describe("formatDateJST", () => {
  it("formats a date in JST with slash separator and zero-padding", () => {
    expect(formatDateJST("2026-02-12T00:00:00+09:00")).toBe("2026/02/12");
  });

  it("converts UTC midnight to JST next day correctly", () => {
    // 2026-02-11T15:00:00Z = 2026-02-12T00:00:00+09:00
    expect(formatDateJST("2026-02-11T15:00:00Z")).toBe("2026/02/12");
  });

  it("zero-pads single-digit month and day", () => {
    expect(formatDateJST("2025-01-05T12:00:00+09:00")).toBe("2025/01/05");
  });
});

describe("getJapanTime", () => {
  it("returns a Date object", () => {
    const result = getJapanTime();
    expect(result).toBeInstanceOf(Date);
  });

  it("returns a date based on Asia/Tokyo timezone", () => {
    const fakeDate = new Date("2025-01-15T00:00:00Z");
    vi.setSystemTime(fakeDate);

    const result = getJapanTime();
    // UTC 00:00 = JST 09:00
    expect(result.getHours()).toBe(9);

    vi.useRealTimers();
  });
});

describe("formatSessionPeriod", () => {
  it("同月内の会期は月を繰り返さない", () => {
    expect(formatSessionPeriod("2026-06-16", "2026-06-26")).toBe(
      "2026年6月16日〜26日"
    );
  });

  it("月跨ぎの会期は開始・終了の両方に月を出す", () => {
    expect(formatSessionPeriod("2026-02-13", "2026-03-26")).toBe(
      "2026年2月13日〜3月26日"
    );
  });

  it("年跨ぎの会期は終了側にも年を出す", () => {
    expect(formatSessionPeriod("2026-12-28", "2027-01-10")).toBe(
      "2026年12月28日〜2027年1月10日"
    );
  });

  it("同日の会期は1日だけを表示する", () => {
    expect(formatSessionPeriod("2026-10-26", "2026-10-26")).toBe(
      "2026年10月26日"
    );
  });

  it("終了日が未指定なら開始日を使う", () => {
    expect(formatSessionPeriod("2026-10-26", null)).toBe("2026年10月26日");
    expect(formatSessionPeriod("2026-10-26")).toBe("2026年10月26日");
  });
});
