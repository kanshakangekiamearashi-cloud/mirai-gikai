/** 出典節から取り出した公式資料へのリンク1件分 */
export type BillSourceLink = {
  /** リンクの表示名（資料名） */
  label: string;
  /** 公式URL */
  url: string;
};

/** 議案本文の末尾「出典・関連リンク」節を構造化したもの */
export type BillSources = {
  /** 確認日などを含む注記（※で始まる行）。無い場合は null */
  note: string | null;
  links: BillSourceLink[];
};

const SOURCES_HEADING_PATTERN = /^##\s*出典・関連リンク\s*$/m;
const MARKDOWN_LINK_PATTERN = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;

/**
 * 議案本文から末尾の「出典・関連リンク」節を分離する純粋関数。
 *
 * 出典は本文のMarkdownに埋め込まれているため、表示側で節を取り出し、
 * 資料名と公式URLのリストとして構造化して表示できるようにする。
 * 節が無い本文はそのまま返し、sources は null になる。
 * 本文の他の部分には一切手を加えない（節より前をそのまま返す）。
 */
export function splitBillSources(content: string): {
  body: string;
  sources: BillSources | null;
} {
  const headingMatch = SOURCES_HEADING_PATTERN.exec(content);
  if (!headingMatch || headingMatch.index === undefined) {
    return { body: content, sources: null };
  }

  const body = content.slice(0, headingMatch.index).replace(/\s+$/, "");
  const section = content.slice(headingMatch.index + headingMatch[0].length);

  const links: BillSourceLink[] = [];
  for (const match of section.matchAll(MARKDOWN_LINK_PATTERN)) {
    links.push({ label: match[1].trim(), url: match[2] });
  }

  const noteLine = section
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.startsWith("※"));
  const note = noteLine ? noteLine.replace(/^※\s*/, "") : null;

  if (links.length === 0 && note === null) {
    return { body, sources: null };
  }

  return { body, sources: { note, links } };
}
