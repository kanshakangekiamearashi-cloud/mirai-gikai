/**
 * 議案の並び順を決める比較関数。
 *
 * 会期内の議案一覧は、広島市議会の会議結果と同じ「議案番号順」を
 * 既定とする。データベースの取得順は同一提出日の中で不定のため、
 * 必ずこの関数で安定した順序にそろえる。
 *
 * 種別の並びは公式の会議結果の掲載順に合わせる:
 * 市長提出議案 → 諮問 → 議員提出議案 → 意見書案 → 決議案 → 報告 → その他
 */

type BillSortTarget = {
  name: string;
};

type BillSortKey = {
  groupRank: number;
  number: number;
};

const GROUP_PATTERNS: { pattern: RegExp; rank: number }[] = [
  { pattern: /^第(\d+)号/, rank: 0 },
  { pattern: /^諮問第(\d+)号/, rank: 1 },
  { pattern: /^議員提出第(\d+)号/, rank: 2 },
  { pattern: /^意見書案第(\d+)号/, rank: 3 },
  { pattern: /^決議案第(\d+)号/, rank: 4 },
  { pattern: /^報告第(\d+)号/, rank: 5 },
];

/**
 * 議案の正式名称から並び順のキー（種別の順位と番号）を取り出す。
 * 番号を持たない議案（議員派遣など）は最後に置く。
 */
export function getBillSortKey(name: string): BillSortKey {
  for (const { pattern, rank } of GROUP_PATTERNS) {
    const match = name.match(pattern);
    if (match) {
      return { groupRank: rank, number: Number(match[1]) };
    }
  }
  return { groupRank: 6, number: 0 };
}

/**
 * 議案番号順の比較関数。種別→番号→名称の順で比べる。
 */
export function compareBillsByNumber(
  a: BillSortTarget,
  b: BillSortTarget
): number {
  const keyA = getBillSortKey(a.name);
  const keyB = getBillSortKey(b.name);
  if (keyA.groupRank !== keyB.groupRank) {
    return keyA.groupRank - keyB.groupRank;
  }
  if (keyA.number !== keyB.number) {
    return keyA.number - keyB.number;
  }
  return a.name.localeCompare(b.name, "ja");
}

/**
 * 提出日の新しい順を主とし、同日内は議案番号順にする比較関数。
 * 注目議案など、提出日順が主の並びで同日の順序を安定させるために使う。
 */
export function compareBillsByPublishedAtDesc(
  a: BillSortTarget & { published_at: string | null },
  b: BillSortTarget & { published_at: string | null }
): number {
  const dateA = a.published_at ?? "";
  const dateB = b.published_at ?? "";
  if (dateA !== dateB) {
    return dateA < dateB ? 1 : -1;
  }
  return compareBillsByNumber(a, b);
}
