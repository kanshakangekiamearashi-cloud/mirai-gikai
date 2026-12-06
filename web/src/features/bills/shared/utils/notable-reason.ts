import { extractSplitVoteCounts } from "./detect-split-vote";

/**
 * 「注目の議案」に選ばれた理由の文を作る。
 *
 * 選定基準（getNotableBills）は、賛否が分かれた（票数の記録がある）ことと、
 * 委員会で質疑があったことの2つ。どちらにも当てはまらない場合は null を
 * 返し、理由を推測で作らない。
 *
 * 賛否の票数は本文に記録がある場合のみ併記する。会派別の賛否はデータに
 * 記録が無いため、票数を出す場合はその旨（記録なし）を添える。
 */
export function buildNotableReason(input: {
  hasCommitteeQa: boolean;
  normalContent: string | null | undefined;
}): string | null {
  const counts = extractSplitVoteCounts(input.normalContent);
  const parts: string[] = [];

  if (counts) {
    parts.push(`賛否が分かれた議案（賛成${counts.yes}人・反対${counts.no}人）`);
  }
  if (input.hasCommitteeQa) {
    parts.push("委員会で質疑があった議案");
  }
  if (parts.length === 0) {
    return null;
  }

  const reason = parts.join("・");
  return counts ? `${reason}／会派別の賛否は記録なし` : reason;
}
