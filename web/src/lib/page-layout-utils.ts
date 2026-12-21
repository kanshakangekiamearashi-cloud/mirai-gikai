/**
 * ページレイアウトに関するユーティリティ
 *
 * TOPページと議案詳細ページは「メインページ」として扱い、
 * - DifficultySelectorを表示
 * - チャットサイドバー用のオフセットレイアウトを使用
 */

/** メインページ（TOP、議案詳細、会期の議案一覧）かどうかを判定 */
export function isMainPage(pathname: string): boolean {
  // トップページ
  if (pathname === "/") return true;
  // 議案詳細ページ（/bills/[id] と詳しい版 /bills/[id]/detailed、preview含む）
  // interview等のサブパスは除外
  if (/\/bills\/[^/]+(\/detailed)?$/.test(pathname)) return true;
  // 会期の議案一覧（/sessions/[slug]/bills）。カード本文が「詳しく」で切り替わる
  if (/^\/sessions\/[^/]+\/bills$/.test(pathname)) return true;
  return false;
}

/**
 * 「詳しく」トグルを表示するページかどうか。
 * 本文が実際に切り替わるページだけに出す（切り替わらないページに出すと
 * 「効いていない」ように見えるため）。
 */
export function isDifficultyTogglePage(pathname: string): boolean {
  if (isMainPage(pathname)) return true;
  // 県独自ページでも操作・状態確認ができるよう共通ヘッダーに出す
  // （本文が切り替わらないページでも、次に議案ページへ移ったときの表示に効く）
  if (
    pathname === "/search" ||
    pathname === "/bills" ||
    pathname === "/questions" ||
    pathname === "/members" ||
    pathname === "/committees" ||
    pathname === "/sources" ||
    pathname === "/corrections" ||
    pathname === "/faq"
  ) {
    return true;
  }
  if (/^\/fields\/[^/]+$/.test(pathname)) return true;
  return false;
}

/**
 * 県独自ページ（検索・議案一覧・質問・名簿・委員会・出典・修正履歴・分野・会期一覧）。
 * トップ/議案詳細と同じチャットバーを共通レイアウトで出す対象。
 * トップと議案詳細は文脈付きの自前チャットを持つためここには含めない。
 */
export function isKenChatPage(pathname: string): boolean {
  if (
    pathname === "/search" ||
    pathname === "/bills" ||
    pathname === "/questions" ||
    pathname === "/members" ||
    pathname === "/committees" ||
    pathname === "/sources" ||
    pathname === "/corrections" ||
    pathname === "/faq" ||
    pathname === "/terms" ||
    pathname === "/privacy"
  ) {
    return true;
  }
  if (/^\/fields\/[^/]+$/.test(pathname)) return true;
  if (/^\/sessions\/[^/]+\/bills$/.test(pathname)) return true;
  return false;
}

/** インタビューチャットページかどうかを判定 */
export function isInterviewPage(pathname: string): boolean {
  // /bills/[id]/interview/chat
  return /\/bills\/[^/]+\/interview\/chat$/.test(pathname);
}

/** インタビューセクション（LP・チャット含む）かどうかを判定 */
export function isInterviewSection(pathname: string): boolean {
  // /bills/[id]/interview 以下すべて
  return /\/bills\/[^/]+\/interview(\/|$)/.test(pathname);
}

/** インタビューページからbillIdを抽出 */
export function extractBillIdFromPath(pathname: string): string | null {
  const match = pathname.match(/\/bills\/([^/]+)/);
  return match ? match[1] : null;
}
