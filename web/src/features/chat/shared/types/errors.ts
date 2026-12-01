/**
 * チャット機能で使用するエラーコード
 */
export const ChatErrorCode = {
  DAILY_COST_LIMIT_REACHED: "DAILY_COST_LIMIT_REACHED",
  SYSTEM_DAILY_COST_LIMIT_REACHED: "SYSTEM_DAILY_COST_LIMIT_REACHED",
  SYSTEM_MONTHLY_COST_LIMIT_REACHED: "SYSTEM_MONTHLY_COST_LIMIT_REACHED",
  /** コスト上限の確認自体に失敗した（フェイルクローズで生成を停止する） */
  COST_LIMIT_CHECK_FAILED: "COST_LIMIT_CHECK_FAILED",
  /** レート制限に到達した */
  RATE_LIMIT_REACHED: "RATE_LIMIT_REACHED",
  /** レート制限の確認自体に失敗した（フェイルクローズで生成を停止する） */
  RATE_LIMIT_CHECK_FAILED: "RATE_LIMIT_CHECK_FAILED",
  PROMPT_FETCH_FAILED: "PROMPT_FETCH_FAILED",
  LLM_GENERATION_FAILED: "LLM_GENERATION_FAILED",
} as const;

export type ChatErrorCode = (typeof ChatErrorCode)[keyof typeof ChatErrorCode];

/**
 * チャット機能のカスタムエラー
 */
export class ChatError extends Error {
  constructor(
    public readonly code: ChatErrorCode,
    message?: string
  ) {
    super(message || code);
    this.name = "ChatError";
  }
}
