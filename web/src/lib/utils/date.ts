export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/**
 * 日付をドット区切り形式でフォーマット (例: 2025.10.1)
 * ゼロ埋めなし
 * @deprecated formatDateJST を使用してください
 */
export function formatDateWithDots(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}.${month}.${day}`;
}

/**
 * 日付を日本時間でスラッシュ区切り形式でフォーマット (例: 2026/02/12)
 * タイムゾーンを Asia/Tokyo に固定してゼロ埋めあり
 */
export function formatDateJST(dateString: string): string {
  const date = new Date(dateString);
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${year}/${month}/${day}`;
}

/**
 * 日本時間の現在時刻を返す
 */
export function getJapanTime(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" })
  );
}

/**
 * 会期の期間を日本語でフォーマットする。
 * 日付のみの文字列（YYYY-MM-DD）はタイムゾーンに依存しないよう部品で解釈する。
 * 例:
 * - 同日: "2026年6月16日"
 * - 同月内: "2026年6月16日〜26日"
 * - 月跨ぎ: "2026年2月13日〜3月26日"
 * - 年跨ぎ: "2026年12月28日〜2027年1月10日"
 */
export function formatSessionPeriod(
  startDateString: string,
  endDateString?: string | null
): string {
  const parse = (value: string) => {
    const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      return { y: Number(m[1]), mo: Number(m[2]), d: Number(m[3]) };
    }
    const date = new Date(value);
    return {
      y: date.getFullYear(),
      mo: date.getMonth() + 1,
      d: date.getDate(),
    };
  };

  const start = parse(startDateString);
  const end = endDateString ? parse(endDateString) : start;

  if (start.y === end.y && start.mo === end.mo && start.d === end.d) {
    return `${start.y}年${start.mo}月${start.d}日`;
  }
  if (start.y === end.y && start.mo === end.mo) {
    return `${start.y}年${start.mo}月${start.d}日〜${end.d}日`;
  }
  if (start.y === end.y) {
    return `${start.y}年${start.mo}月${start.d}日〜${end.mo}月${end.d}日`;
  }
  return `${start.y}年${start.mo}月${start.d}日〜${end.y}年${end.mo}月${end.d}日`;
}
