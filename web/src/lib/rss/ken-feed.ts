/**
 * RSS 2.0 フィード（/feed.xml）の生成。本家の RSS 配信を取り入れたもの。
 *
 * - 議決日が公表されている議案だけを、議決日の新しい順に最大50件出す
 *   （継続審査・決算認定待ち・報告案件など議決日の無いものは出さない）
 * - pubDate は議決日の日付しか公表されていないため、その日の正午
 *   （日本時間）に固定する。時刻は便宜上のもので、実際の議決時刻ではない
 */
import { type Bill, bills, sessions } from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

export const FEED_ITEM_LIMIT = 50;

/** XML のテキスト・属性値として安全な形にエスケープする */
export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * 議決日（YYYY-MM-DD）を RSS の pubDate（RFC 822）にする。
 * 日付しか分からないため日本時間の正午に固定する。
 */
export function feedPubDate(decisionDate: string): string {
  const date = new Date(`${decisionDate}T12:00:00+09:00`);
  return date.toUTCString();
}

export interface KenFeedItem {
  title: string;
  link: string;
  guid: string;
  description: string;
  pubDate: string;
  category: string;
}

const sessionNameByKey = new Map(sessions.map((s) => [s.key, s.name]));

/** 議決日の新しい順（同日は収録順）に最大 FEED_ITEM_LIMIT 件 */
export function kenFeedItems(
  baseUrl: string,
  source: readonly Bill[] = bills
): KenFeedItem[] {
  const base = baseUrl.replace(/\/$/, "");
  return source
    .filter((b): b is Bill & { decision_date: string } =>
      Boolean(b.decision_date)
    )
    .sort((a, b) => {
      if (a.decision_date !== b.decision_date) {
        return a.decision_date < b.decision_date ? 1 : -1;
      }
      return a.sort_order - b.sort_order;
    })
    .slice(0, FEED_ITEM_LIMIT)
    .map((b) => {
      const link = `${base}${routes.billDetail(b.slug)}`;
      const vote =
        b.vote_total != null
          ? `賛成${b.vote_for}・反対${b.vote_against}（投票総数${b.vote_total}、票数は公式資料からの算出値）。`
          : "";
      return {
        title: `${b.bill_number}「${b.name}」は${b.decision_result}`,
        link,
        guid: link,
        description: `${b.plain_title}。${b.one_line_summary}${vote}`,
        pubDate: feedPubDate(b.decision_date),
        category: sessionNameByKey.get(b.session) ?? b.session,
      };
    });
}

export interface KenFeedChannel {
  title: string;
  link: string;
  description: string;
  /** フィード自身のURL（atom:link rel="self"） */
  selfUrl: string;
  /** 最終生成日時（RFC 822） */
  lastBuildDate: string;
}

/** RSS 2.0 の XML 文字列を組み立てる純粋関数 */
export function buildKenFeedXml(
  channel: KenFeedChannel,
  items: readonly KenFeedItem[]
): string {
  const itemXml = items
    .map((item) =>
      [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.guid)}</guid>`,
        `      <description>${escapeXml(item.description)}</description>`,
        `      <category>${escapeXml(item.category)}</category>`,
        `      <pubDate>${escapeXml(item.pubDate)}</pubDate>`,
        "    </item>",
      ].join("\n")
    )
    .join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(channel.title)}</title>`,
    `    <link>${escapeXml(channel.link)}</link>`,
    `    <description>${escapeXml(channel.description)}</description>`,
    "    <language>ja</language>",
    `    <atom:link href="${escapeXml(channel.selfUrl)}" rel="self" type="application/rss+xml" />`,
    `    <lastBuildDate>${escapeXml(channel.lastBuildDate)}</lastBuildDate>`,
    itemXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
