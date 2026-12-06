export type AnswerStatus = "summary_published" | "not_published";

export type GeneralQuestion = {
  id: string;
  diet_session_id: string;
  speaker_name: string;
  speaker_faction: string;
  asked_on: string;
  seq: number;
  topic: string;
  answer_summary: string | null;
  answer_source: string | null;
  /** 難易度「hard」表示用の詳細な答弁テキスト。無い項目は null（難易度によらず要旨を表示） */
  answer_detail: string | null;
  /** answer_detail の出典（例: 会議録、議会だよりvol.213） */
  answer_detail_source: string | null;
  /** 論点（争点）: 何が問われているかを中立に示す編集文。無い項目は null（論点行を表示しない） */
  issue_point: string | null;
  answer_status: AnswerStatus;
  created_at: string;
  updated_at: string;
};

export type CouncilQuestionVideo = {
  id: string;
  diet_session_id: string;
  speaker_name: string;
  asked_on: string;
  youtube_url: string;
  video_title: string;
  created_at: string;
  updated_at: string;
};

export type CouncilMemberRole = "chair" | "vice_chair" | "member";

export type CouncilMember = {
  id: string;
  diet_session_id: string;
  name: string;
  reading: string;
  faction: string;
  role: CouncilMemberRole;
  seq: number;
  created_at: string;
  updated_at: string;
};

export type CouncilCommittee = {
  id: string;
  diet_session_id: string;
  name: string;
  category: string;
  as_of: string;
  seq: number;
  created_at: string;
  updated_at: string;
};

export type CouncilMemberCommittee = {
  id: string;
  council_committee_id: string;
  council_member_id: string;
  role: CouncilMemberRole;
  seq: number;
  created_at: string;
  updated_at: string;
};

/**
 * チャット用ダイジェストに渡す委員会1件分。
 * 委員長・副委員長は役職付きで別に持ち、それ以外の委員は名前だけを並べる。
 * 役職が記録されていない委員会では null のままにし、推測で埋めない。
 */
export type CouncilCommitteeDigestEntry = {
  name: string;
  seq: number;
  chairName: string | null;
  viceChairName: string | null;
  memberNames: string[];
};

/**
 * チャット用ダイジェストに渡す議案1件分。
 * 正式名称と平易な見出し、審議結果の文言に加え、本文から機械的に
 * 抜き出せる事実（付託委員会・賛否の内訳・数値を含む文）と、
 * 回答に出典リンクとして示すための詳細ページURLを持つ。
 * 本文に明記されていない事実は null のままにし、推測で埋めない。
 */
export type CouncilBillDigestEntry = {
  /** 議案ID（詳細ページURLの組み立てに使う） */
  id: string;
  /** 正式名称（「議案第139号 …」のように番号を含む） */
  name: string;
  /** 平易な見出し（normal難易度の要約）。収録が無い場合は null */
  plainHeading: string | null;
  /** 審議結果・ステータスの表示文言（status_note を優先し、無ければステータスのラベル） */
  statusLabel: string;
  /** 提出日（JST の暦日、YYYY-MM-DD）。記録が無い場合は null */
  submittedDate: string | null;
  /** 議決日（JST の暦日、YYYY-MM-DD）。報告など議決対象外は null */
  decisionDate: string | null;
  /** 付託委員会（本文の「付託委員会」節から抽出）。記録が無い場合は null */
  referredCommittee: string | null;
  /** 賛否の内訳（「賛成26・反対1・欠席1」）。人数の併記が無い場合は null */
  voteBreakdown: string | null;
  /** 数値を含む文（本文の「どんな議案ですか」節から抽出）。無い場合は null */
  numericHighlights: string | null;
  /** 議案詳細ページの絶対URL（回答の出典リンク用） */
  url: string;
};

/** チャット用ダイジェストに渡す委員会質疑1件分 */
export type CouncilCommitteeQaDigestItem = {
  question: string;
  answer: string;
  source: string;
};

/** チャット用ダイジェストに渡す、議案1件分の委員会質疑 */
export type CouncilCommitteeQaDigestEntry = {
  billName: string;
  /** 議案詳細ページの絶対URL（回答の出典リンク用） */
  url: string;
  items: CouncilCommitteeQaDigestItem[];
};

/** チャット用ダイジェストに渡す会期1件分（一般質問と議案見出し） */
export type CouncilSessionDigestData = {
  sessionName: string;
  /** 会期のスラッグ（一般質問ページURLの組み立てに使う） */
  sessionSlug: string;
  questions: GeneralQuestion[];
  bills: CouncilBillDigestEntry[];
  /** 委員会質疑（質疑が収録されている議案のみ） */
  committeeQa: CouncilCommitteeQaDigestEntry[];
};

/** 議員1名分の委員会所属（委員会名と委員会での役職） */
export type MemberCommitteeAssignment = {
  name: string;
  role: CouncilMemberRole;
};

export type CouncilMemberWithCommittees = CouncilMember & {
  committees: MemberCommitteeAssignment[];
};

export type BillCommitteeQa = {
  id: string;
  bill_id: string;
  question_summary: string;
  answer_summary: string;
  source: string;
  seq: number;
  created_at: string;
  updated_at: string;
};
