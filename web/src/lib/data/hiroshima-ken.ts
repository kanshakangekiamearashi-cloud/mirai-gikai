/**
 * みらい議会＠広島県の表示データ。
 *
 * 正本はNeon（プロジェクト mirai-gikai-hiroshima-ken）。このJSONはNeonへ投入した
 * seed（2026-12-21変換、令和8年2月・6月・9月定例会）の書き出しで、
 * サイトはビルド時にこれを読んで静的生成する。Cloudflareに接続文字列は置かない。
 * 出典は広島県議会公式資料のみ。未公表・推定・算出値は区分を保持したまま表示する。
 */
import seed from "./hiroshima-ken-seed.json";

export type Session = (typeof seed.sessions)[number];
export type Bill = (typeof seed.bills)[number];
export type QuestionItem = (typeof seed.question_items)[number];
export type Member = (typeof seed.members)[number];
export type Committee = (typeof seed.committees)[number];
export type Source = (typeof seed.sources)[number];

export const generatedAt = seed.generated_at;
export const sessions: Session[] = seed.sessions;
export const bills: Bill[] = seed.bills;
export const questionItems: QuestionItem[] = seed.question_items;
export const members: Member[] = seed.members;
export const committees: Committee[] = seed.committees;
export const committeeMembers = seed.committee_members;
export const factions = seed.factions;
export const sources: Source[] = seed.sources;

const sourceByKey = new Map(sources.map((s) => [s.source_key, s]));
export function resolveSources(keys: string[]): Source[] {
  return keys
    .map((k) => sourceByKey.get(k))
    .filter((s): s is Source => Boolean(s));
}

export function sessionBySlug(slug: string): Session | undefined {
  return sessions.find((s) => s.slug === slug);
}
export function sessionByKey(key: string): Session | undefined {
  return sessions.find((s) => s.key === key);
}
export function billsOfSession(key: string): Bill[] {
  return bills
    .filter((b) => b.session === key)
    .sort((a, b) => a.sort_order - b.sort_order);
}
export function questionsOfSession(key: string): QuestionItem[] {
  return questionItems
    .filter((q) => q.session === key)
    .sort((a, b) => a.question_order - b.question_order);
}
export function billBySlug(slug: string): Bill | undefined {
  return bills.find((b) => b.slug === slug);
}

/** 答弁要旨の出典区分表示。録画字幕由来を正式会議録と混同しない。 */
export const questionSourceLabel: Record<string, string> = {
  council_newsletter: "県議会だより掲載の要旨",
  plenary_recording: "本会議録画の字幕由来（正式会議録ではありません）",
  formal_minutes: "正式会議録",
};

/** 案件概要の出典区分表示（未公表・推定のみ値を持つ）。 */
export const billSummaryLabel: Record<string, string> = {
  unpublished: "未公表（公式資料に本文の掲載がありません）",
  inferred_outlook: "推定（提案見込事項からの推定で、本文は未公表です）",
};

export function formatDate(iso: string | null): string {
  if (!iso) return "未公表";
  const [y, m, d] = iso.split("-");
  return `${y}年${Number(m)}月${Number(d)}日`;
}
