import { describe, expect, it } from "vitest";
import { excerptAnswerDetail } from "./excerpt-answer-detail";

describe("excerptAnswerDetail", () => {
  it("上限以下なら全文をそのまま返す", () => {
    const detail = "短い答弁です。以上です。";
    expect(excerptAnswerDetail(detail, 400)).toEqual({
      text: detail,
      truncated: false,
    });
  });

  it("上限を超える場合は文末（。）で切り取る", () => {
    const detail = `${"あ".repeat(30)}です。${"い".repeat(30)}です。${"う".repeat(30)}です。`;
    const result = excerptAnswerDetail(detail, 70);
    expect(result.truncated).toBe(true);
    expect(result.text).toBe(
      `${"あ".repeat(30)}です。${"い".repeat(30)}です。`
    );
    expect(detail.startsWith(result.text)).toBe(true);
  });

  it("文末が上限の半分より前にしか無い場合は上限字数で切る", () => {
    const detail = `短い文。${"あ".repeat(100)}`;
    const result = excerptAnswerDetail(detail, 50);
    expect(result.truncated).toBe(true);
    expect(result.text).toBe(detail.slice(0, 50));
    expect(result.text).toHaveLength(50);
  });

  it("既定の上限は400字", () => {
    const detail = "あ".repeat(401);
    const result = excerptAnswerDetail(detail);
    expect(result.truncated).toBe(true);
    expect(result.text).toHaveLength(400);
  });
});
