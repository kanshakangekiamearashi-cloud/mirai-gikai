/**
 * timestamptz の値を JST の暦日（YYYY-MM-DD）に寄せる純粋関数。
 *
 * get-chat-validation-facts.ts の addDate と同じ +9 時間シフトを使う
 * （DB の提出日・議決日は JST の日付として保存されているため、
 * UTC 暦日をそのまま取ると前日になる場合がある）。
 * 値が無い・不正な場合は null を返す（呼び出し側は断片を出さない）。
 */
export function toJstIsoDate(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const jst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  const year = jst.getUTCFullYear();
  const month = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const day = String(jst.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
