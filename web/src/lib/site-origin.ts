/**
 * このサイトの公開オリジン。
 *
 * チャット用ダイジェストに載せるページURL（議案詳細・一般質問一覧など、
 * 回答へ出典リンクとして示すためのもの）を組み立てる際に使う。
 * 相対パスは `@/lib/routes` の関数が返し、ここでは絶対URL化のための
 * オリジンだけを持つ。
 */
export const SITE_ORIGIN =
  "https://mirai-gikai-higashihiroshima-shi.vercel.app";
