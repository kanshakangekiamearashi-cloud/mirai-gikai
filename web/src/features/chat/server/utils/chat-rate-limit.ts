import { toPositiveInt } from "@/features/open-data/shared/utils/parse-pagination-query";
import { getWindowStart } from "@/features/open-data/shared/utils/rate-limit-window";
import { ChatError, ChatErrorCode } from "../../shared/types/errors";

const RATE_LIMIT_WINDOW_SECONDS = 60;

type ConsumeRateLimitFn = (params: {
  key: string;
  windowStart: string;
  limit: number;
}) => Promise<boolean>;

type ChatRateLimitDeps = {
  consumeRateLimitFn?: ConsumeRateLimitFn;
};

/**
 * 既定のカウンタ消費関数。オープンデータ側の repository は
 * `import "server-only"` を含みユニットテスト環境で読み込めないため、
 * 実際に使うときだけ動的 import する（テストでは deps で差し替える）。
 */
async function defaultConsumeRateLimit(
  params: Parameters<ConsumeRateLimitFn>[0]
): Promise<boolean> {
  const { consumeRateLimit } = await import(
    "@/features/open-data/server/repositories/open-data-repository"
  );
  return consumeRateLimit(params);
}

/**
 * 公開チャットのレート制限（ユーザー単位 + 全体、固定ウィンドウ60秒）。
 *
 * - カウンタはオープンデータAPIと共通の基盤（api_rate_limits テーブルと
 *   increment_api_rate_limit RPC）を、キーの接頭辞を分けて流用する
 * - 制限値はリクエスト毎に env から読む（env変更の即時反映とテストの
 *   簡素化のため。オープンデータ側のガードと同じ方式）
 * - ユーザー枠を先に判定し、通過したリクエストだけが全体枠を消費する
 *   （1ユーザーの連投が全体枠を食い潰すのを防ぐ）
 * - フェイルクローズ: カウンタの確認自体に失敗した場合は
 *   RATE_LIMIT_CHECK_FAILED を投げ、呼び出し側で生成を停止する
 * - 制限到達時は RATE_LIMIT_REACHED を投げる
 */
export async function checkChatRateLimit(
  userId: string,
  deps?: ChatRateLimitDeps
): Promise<void> {
  const consume = deps?.consumeRateLimitFn ?? defaultConsumeRateLimit;
  const perUserLimit = toPositiveInt(
    process.env.CHAT_RATE_LIMIT_PER_USER_PER_MINUTE,
    20
  );
  const globalLimit = toPositiveInt(
    process.env.CHAT_RATE_LIMIT_GLOBAL_PER_MINUTE,
    300
  );

  const windowStart = getWindowStart(
    new Date(),
    RATE_LIMIT_WINDOW_SECONDS
  ).toISOString();

  let userAllowed: boolean;
  let globalAllowed: boolean;
  try {
    userAllowed = await consume({
      key: `chat:user:${userId}`,
      windowStart,
      limit: perUserLimit,
    });
    if (!userAllowed) {
      throw new ChatError(ChatErrorCode.RATE_LIMIT_REACHED);
    }

    globalAllowed = await consume({
      key: "chat:global",
      windowStart,
      limit: globalLimit,
    });
  } catch (error) {
    if (error instanceof ChatError) {
      throw error;
    }
    console.error("Chat rate limit check error:", error);
    throw new ChatError(
      ChatErrorCode.RATE_LIMIT_CHECK_FAILED,
      error instanceof Error ? error.message : String(error)
    );
  }

  if (!globalAllowed) {
    throw new ChatError(ChatErrorCode.RATE_LIMIT_REACHED);
  }
}
