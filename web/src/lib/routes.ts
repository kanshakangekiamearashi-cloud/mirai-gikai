/**
 * web アプリの内部ルート定義
 *
 * app/ ディレクトリの page.tsx と 1:1 対応する。
 * Link href や router.push には必ずこのファイルの関数を使うこと。
 * 新しいページを追加したらここにもルートを追加し、テストを通すこと。
 */

export const routes = {
  // ── 静的ルート ──────────────────────────────────────
  home: () => "/" as const,
  terms: () => "/terms" as const,
  privacy: () => "/privacy" as const,

  // ── 議案 ──────────────────────────────────────────
  billDetail: (billId: string) => `/bills/${billId}` as const,
  billDetailDetailed: (billId: string) => `/bills/${billId}/detailed` as const,
  // 「詳しく」トグルの状態に合わせた議案詳細URL。ONのままカードを
  // タップしてやさしい版に落ち、トグルがOFF表示になるのを防ぐ。
  billDetailForDifficulty: (billId: string, difficulty: "normal" | "hard") =>
    difficulty === "hard"
      ? (`/bills/${billId}/detailed` as const)
      : (`/bills/${billId}` as const),
  billOpinions: (billId: string) => `/bills/${billId}/opinions` as const,

  // ── インタビュー ──────────────────────────────────
  interviewLP: (billId: string) => `/bills/${billId}/interview` as const,
  interviewDisclosure: (billId: string) =>
    `/bills/${billId}/interview/disclosure` as const,
  interviewChat: (billId: string) => `/bills/${billId}/interview/chat` as const,

  // ── プレビュー（token 付き） ──────────────────────
  previewBillDetail: (billId: string, token: string) =>
    `/preview/bills/${billId}?token=${encodeURIComponent(token)}` as const,
  previewInterviewLP: (billId: string, token: string) =>
    `/preview/bills/${billId}/interview?token=${encodeURIComponent(token)}` as const,
  previewInterviewDisclosure: (billId: string, token: string) =>
    `/preview/bills/${billId}/interview/disclosure?token=${encodeURIComponent(token)}` as const,
  previewInterviewChat: (billId: string, token: string) =>
    `/preview/bills/${billId}/interview/chat?token=${encodeURIComponent(token)}` as const,

  // ── レポート ──────────────────────────────────────
  publicReport: (reportId: string) => `/report/${reportId}` as const,
  reportComplete: (reportId: string) => `/report/${reportId}/complete` as const,
  reportChatLog: (reportId: string) => `/report/${reportId}/chat-log` as const,

  // ── 定例会セッション ────────────────────────────────
  sessionBills: (slug: string) => `/sessions/${slug}/bills` as const,

  // ── その他 ────────────────────────────────────────
  faq: () => "/faq" as const,
  questions: () => "/questions" as const,
  members: () => "/members" as const,
  committees: () => "/committees" as const,
  sources: () => "/sources" as const,
  fieldBills: (key: string) => `/fields/${key}` as const,
  search: () => "/search" as const,
  corrections: () => "/corrections" as const,
  billsList: () => "/bills" as const,
} as const;
