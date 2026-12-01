import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatErrorCode } from "../../shared/types/errors";
import { checkChatRateLimit } from "./chat-rate-limit";

type ConsumeParams = { key: string; windowStart: string; limit: number };

function createConsume(results: boolean[]) {
  const calls: ConsumeParams[] = [];
  const fn = async (params: ConsumeParams): Promise<boolean> => {
    calls.push(params);
    const result = results[calls.length - 1];
    if (result === undefined) {
      throw new Error("unexpected consume call");
    }
    return result;
  };
  return { fn, calls };
}

describe("checkChatRateLimit", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("制限内ならそのまま完了し、ユーザー枠→全体枠の順に消費する", async () => {
    const { fn, calls } = createConsume([true, true]);
    await expect(
      checkChatRateLimit("user-1", { consumeRateLimitFn: fn })
    ).resolves.toBeUndefined();
    expect(calls).toHaveLength(2);
    expect(calls[0]?.key).toBe("chat:user:user-1");
    expect(calls[0]?.limit).toBe(20);
    expect(calls[1]?.key).toBe("chat:global");
    expect(calls[1]?.limit).toBe(300);
  });

  it("ユーザー枠を超えたら RATE_LIMIT_REACHED で、全体枠は消費しない", async () => {
    const { fn, calls } = createConsume([false]);
    await expect(
      checkChatRateLimit("user-1", { consumeRateLimitFn: fn })
    ).rejects.toMatchObject({ code: ChatErrorCode.RATE_LIMIT_REACHED });
    expect(calls).toHaveLength(1);
  });

  it("全体枠を超えたら RATE_LIMIT_REACHED", async () => {
    const { fn } = createConsume([true, false]);
    await expect(
      checkChatRateLimit("user-1", { consumeRateLimitFn: fn })
    ).rejects.toMatchObject({ code: ChatErrorCode.RATE_LIMIT_REACHED });
  });

  it("カウンタの確認に失敗したら RATE_LIMIT_CHECK_FAILED（フェイルクローズ）", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = async (): Promise<boolean> => {
      throw new Error("rpc failed");
    };
    try {
      await expect(
        checkChatRateLimit("user-1", { consumeRateLimitFn: failing })
      ).rejects.toMatchObject({
        code: ChatErrorCode.RATE_LIMIT_CHECK_FAILED,
      });
      expect(consoleSpy).toHaveBeenCalled();
    } finally {
      consoleSpy.mockRestore();
    }
  });

  it("環境変数で制限値を上書きできる", async () => {
    vi.stubEnv("CHAT_RATE_LIMIT_PER_USER_PER_MINUTE", "5");
    vi.stubEnv("CHAT_RATE_LIMIT_GLOBAL_PER_MINUTE", "50");
    const { fn, calls } = createConsume([true, true]);
    await checkChatRateLimit("user-1", { consumeRateLimitFn: fn });
    expect(calls[0]?.limit).toBe(5);
    expect(calls[1]?.limit).toBe(50);
  });
});
