import { describe, expect, it } from "vitest";
import { truncateAnswerText } from "./truncate-answer-text";

describe("truncateAnswerText", () => {
  it("上限以下のテキストはそのまま返す", () => {
    const result = truncateAnswerText("短い答弁です。", 400);
    expect(result).toEqual({ preview: "短い答弁です。", isTruncated: false });
  });

  it("上限を超える場合は上限以内の最後の「。」で切る", () => {
    const text = `${"あ".repeat(30)}。${"い".repeat(30)}。${"う".repeat(30)}。`;
    const result = truncateAnswerText(text, 70);
    expect(result.isTruncated).toBe(true);
    expect(result.preview).toBe(`${"あ".repeat(30)}。${"い".repeat(30)}。`);
  });

  it("「。」が上限の半分より前にしか無い場合は上限でそのまま切る", () => {
    const text = `。${"あ".repeat(100)}`;
    const result = truncateAnswerText(text, 50);
    expect(result.isTruncated).toBe(true);
    expect(result.preview).toBe(text.slice(0, 50));
  });

  it("ちょうど上限の長さでは切らない", () => {
    const text = "あ".repeat(50);
    const result = truncateAnswerText(text, 50);
    expect(result).toEqual({ preview: text, isTruncated: false });
  });
});
