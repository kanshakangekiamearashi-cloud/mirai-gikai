/**
 * 賛否が分かれた採決かどうかを本文テキストから判定する
 *
 * 「賛成26・反対1」のように賛成・反対の人数が併記されている場合のみ true。
 * 「賛成多数」や「全会一致」のような人数のない表現は false とする。
 * 半角・全角どちらの数字でも判定できる。
 */
const SPLIT_VOTE_PATTERN = /賛成\s*[0-9０-９]+\s*・\s*反対\s*[0-9０-９]+/;

export function hasSplitVote(text: string | null | undefined): boolean {
  if (!text) {
    return false;
  }

  return SPLIT_VOTE_PATTERN.test(text);
}

const SPLIT_VOTE_COUNTS_PATTERN =
  /賛成\s*([0-9０-９]+)\s*・\s*反対\s*([0-9０-９]+)/;

/** 全角数字を半角にそろえる */
function toHalfWidthDigits(value: string): string {
  return value.replace(/[０-９]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
  );
}

/**
 * 本文から賛否の票数を取り出す。
 *
 * 「賛成26・反対1」のように人数が併記されている場合のみ値を返す。
 * 人数の記録が無い表現（賛成多数・全会一致）では null を返し、
 * 推測で票数を補わない。
 */
export function extractSplitVoteCounts(
  text: string | null | undefined
): { yes: number; no: number } | null {
  if (!text) {
    return null;
  }
  const match = SPLIT_VOTE_COUNTS_PATTERN.exec(text);
  if (!match) {
    return null;
  }
  return {
    yes: Number.parseInt(toHalfWidthDigits(match[1]), 10),
    no: Number.parseInt(toHalfWidthDigits(match[2]), 10),
  };
}
