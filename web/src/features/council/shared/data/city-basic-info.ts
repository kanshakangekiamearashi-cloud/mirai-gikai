/**
 * 東広島市の基本情報（市長）。
 * 出典: 東広島市公式サイト「市長のプロフィール」（市長の部屋）
 * https://www.city.higashihiroshima.lg.jp/1/3/3521.html
 * （2026-11-30 確認）
 *
 * 氏名は同ページの表記どおり「髙垣 廣德」で、ふりがなは
 * 「たかがき ひろのり」。市の文書・ページでは「髙垣廣徳」
 * 「高垣 広徳」とも表記される。
 * 期数は同ページの略歴に「平成30年2月 東広島市長就任」
 * 「令和8年2月 東広島市長再任（現在3期目）」と明記があるため併記する。
 * それ以外の情報（出身校・経歴等）は収録しない。
 */
export const CITY_BASIC_INFO = {
  mayorName: "髙垣 廣德",
  mayorReading: "たかがき ひろのり",
  mayorNameAliases: ["髙垣廣徳", "高垣 広徳"],
  mayorTermLabel: "現在3期目",
  sourceUrl: "https://www.city.higashihiroshima.lg.jp/1/3/3521.html",
} as const;
