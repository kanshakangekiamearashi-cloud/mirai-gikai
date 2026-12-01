/**
 * 詳細答弁（answer_detail）を、チャット用ダイジェストに載せる長さに
 * 切り取る純粋関数。
 *
 * 詳細答弁は会議録ベースの長文で、全103項目分をそのまま載せると
 * ダイジェスト全体が膨らみすぎるため、上限字数で切り取る。切り取りは
 * 文の途中では行わず、原則として「。」の位置で終える（上限の半分より
 * 前に「。」が無い場合だけ、上限字数でそのまま切る）。
 * 切り取った場合は truncated: true を返し、呼び出し側で「抜粋」と
 * 明示できるようにする。切り取った部分は原文の部分文字列そのもので、
 * 書き換えはしない。
 */
export const ANSWER_DETAIL_EXCERPT_MAX_LENGTH = 400;

export type AnswerDetailExcerpt = {
  text: string;
  truncated: boolean;
};

export function excerptAnswerDetail(
  detail: string,
  maxLength: number = ANSWER_DETAIL_EXCERPT_MAX_LENGTH
): AnswerDetailExcerpt {
  if (detail.length <= maxLength) {
    return { text: detail, truncated: false };
  }

  const head = detail.slice(0, maxLength);
  const lastSentenceEnd = head.lastIndexOf("。");
  if (lastSentenceEnd >= Math.floor(maxLength / 2)) {
    return { text: head.slice(0, lastSentenceEnd + 1), truncated: true };
  }

  return { text: head, truncated: true };
}
