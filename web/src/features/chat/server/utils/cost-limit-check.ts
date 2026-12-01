import { ChatError, ChatErrorCode } from "../../shared/types/errors";

/**
 * コスト上限チェック一式を実行する。
 *
 * フェイルクローズ方針:
 * - 上限到達（チェック側が投げた ChatError）はそのまま伝播させる
 * - DB接続失敗や集計RPCのエラーなど「上限を確認できない」失敗は、
 *   理由を区別できるよう COST_LIMIT_CHECK_FAILED として投げ直し、
 *   呼び出し側でAI生成を停止させる
 * - 従来は確認失敗時にログだけで生成を継続していた（フェイルオープン）
 */
export async function runCostLimitChecks(
  checks: () => Promise<void>
): Promise<void> {
  try {
    await checks();
  } catch (error) {
    if (error instanceof ChatError) {
      throw error;
    }
    console.error("Cost limit check error:", error);
    throw new ChatError(
      ChatErrorCode.COST_LIMIT_CHECK_FAILED,
      error instanceof Error ? error.message : String(error)
    );
  }
}
