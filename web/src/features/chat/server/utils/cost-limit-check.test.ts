import { describe, expect, it, vi } from "vitest";
import { ChatError, ChatErrorCode } from "../../shared/types/errors";
import { runCostLimitChecks } from "./cost-limit-check";

describe("runCostLimitChecks", () => {
  it("チェックが全て成功したらそのまま完了する", async () => {
    await expect(runCostLimitChecks(async () => {})).resolves.toBeUndefined();
  });

  it("上限到達の ChatError はそのまま伝播する", async () => {
    const limitError = new ChatError(ChatErrorCode.DAILY_COST_LIMIT_REACHED);
    await expect(
      runCostLimitChecks(async () => {
        throw limitError;
      })
    ).rejects.toBe(limitError);
  });

  it("システム上限の ChatError もそのまま伝播する", async () => {
    const limitError = new ChatError(
      ChatErrorCode.SYSTEM_MONTHLY_COST_LIMIT_REACHED
    );
    await expect(
      runCostLimitChecks(async () => {
        throw limitError;
      })
    ).rejects.toBe(limitError);
  });

  it("確認自体の失敗（DBエラー等）は COST_LIMIT_CHECK_FAILED になる", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(
        runCostLimitChecks(async () => {
          throw new Error("connection refused");
        })
      ).rejects.toMatchObject({
        code: ChatErrorCode.COST_LIMIT_CHECK_FAILED,
      });
      expect(consoleSpy).toHaveBeenCalled();
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it("Error でない例外も COST_LIMIT_CHECK_FAILED になる", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(
        runCostLimitChecks(async () => {
          throw "unexpected";
        })
      ).rejects.toMatchObject({
        code: ChatErrorCode.COST_LIMIT_CHECK_FAILED,
      });
    } finally {
      consoleSpy.mockRestore();
    }
  });
});
