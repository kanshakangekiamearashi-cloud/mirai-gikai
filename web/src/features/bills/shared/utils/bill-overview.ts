/**
 * 議案本文（Markdown）の「## 概要」セクションを扱うユーティリティ
 *
 * 議案詳細ページでは概要をヘッダー（ステータスバッジとタグの間）に
 * 表示するため、本文からは概要セクションを取り除いて表示する。
 */

const OVERVIEW_HEADING = /^## 概要[ \t]*\r?\n/;

/**
 * 本文の先頭にある「## 概要」セクションのテキストを取り出す。
 * 概要セクションがない場合は null を返す。
 */
export function extractBillOverview(
  content: string | null | undefined
): string | null {
  if (!content) {
    return null;
  }
  const headingMatch = content.match(OVERVIEW_HEADING);
  if (!headingMatch) {
    return null;
  }
  const rest = content.slice(headingMatch[0].length);
  const nextHeadingIndex = rest.search(/\n## /);
  const overview =
    nextHeadingIndex >= 0 ? rest.slice(0, nextHeadingIndex) : rest;
  const trimmed = overview.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * 本文の先頭にある「## 概要」セクションを取り除いた本文を返す。
 * 概要セクションがない場合は元の本文をそのまま返す。
 */
export function removeBillOverviewSection(content: string): string {
  const headingMatch = content.match(OVERVIEW_HEADING);
  if (!headingMatch) {
    return content;
  }
  const rest = content.slice(headingMatch[0].length);
  const nextHeadingIndex = rest.search(/\n## /);
  if (nextHeadingIndex < 0) {
    return "";
  }
  return rest.slice(nextHeadingIndex + 1);
}
