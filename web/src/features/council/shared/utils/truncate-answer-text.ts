/**
 * 長い答弁テキストの折りたたみ表示に使う純粋関数。
 *
 * 上限を超えるテキストは、上限以内で最後に出てくる「。」の位置で切り、
 * 文の途中でぶつ切りにならないようにする。「。」が上限の半分より前にしか
 * 無い場合は、文の区切りが遠すぎて読みにくくなるため、上限でそのまま切る。
 * 切ったかどうかは isTruncated で返し、呼び出し側が「続きを読む」ボタンの
 * 要否を判断できるようにする。
 */
export function truncateAnswerText(
  text: string,
  limit: number
): { preview: string; isTruncated: boolean } {
  if (text.length <= limit) {
    return { preview: text, isTruncated: false };
  }

  const head = text.slice(0, limit);
  const lastSentenceEnd = head.lastIndexOf("。");
  if (lastSentenceEnd >= Math.floor(limit / 2)) {
    return { preview: head.slice(0, lastSentenceEnd + 1), isTruncated: true };
  }

  return { preview: head, isTruncated: true };
}
