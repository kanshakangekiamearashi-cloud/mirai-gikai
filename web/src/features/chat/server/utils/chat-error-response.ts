import { textResponse } from "@/lib/api/response";
import { ChatError, ChatErrorCode } from "../../shared/types/errors";

/**
 * ChatError を適切な HTTP レスポンスに変換する。
 * ChatError でない場合は汎用の500レスポンスを返す。
 */
export function chatErrorToResponse(error: unknown): Response {
  if (error instanceof ChatError) {
    switch (error.code) {
      case ChatErrorCode.DAILY_COST_LIMIT_REACHED:
      case ChatErrorCode.SYSTEM_DAILY_COST_LIMIT_REACHED:
        return textResponse(
          "本日の利用上限に達しました。明日0時以降に再度お試しください。",
          429
        );
      case ChatErrorCode.SYSTEM_MONTHLY_COST_LIMIT_REACHED:
        return textResponse(
          "今月の利用上限に達しました。来月1日以降に再度お試しください。",
          429
        );
      case ChatErrorCode.RATE_LIMIT_REACHED:
        return textResponse(
          "短時間に多くの質問が送信されました。少し時間をおいてから再度お試しください。",
          429
        );
      case ChatErrorCode.COST_LIMIT_CHECK_FAILED:
      case ChatErrorCode.RATE_LIMIT_CHECK_FAILED:
        // 上限・制限の確認ができない状態では生成を止める（フェイルクローズ）。
        // 「上限に到達した」場合とは理由を区別して利用者にも伝える。
        return textResponse(
          "利用状況を確認できないため、AIチャットを一時停止しています。しばらく待ってから再度お試しください。",
          503
        );
      default:
        return textResponse(
          "エラーが発生しました。しばらく待ってから再度お試しください。",
          500
        );
    }
  }

  return textResponse(
    "エラーが発生しました。しばらく待ってから再度お試しください。",
    500
  );
}
