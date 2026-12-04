/**
 * サイト掲載データ一覧の整形（純粋関数）。
 *
 * トップページのチャットに添える一覧テキストを作る。
 * 掲載中の全議案・全一般質問・会派を含め、件数や一覧の質問にも
 * 掲載データの範囲で答えられるようにする。
 */

export type SiteData = {
  sessions: Array<{
    id: string;
    name: string;
    startDate: string;
    endDate: string | null;
  }>;
  bills: Array<{
    billNumber: string;
    name: string;
    statusNote: string | null;
    councilSessionId: string | null;
    summary: string | null;
  }>;
  questions: Array<{
    questionerName: string;
    questionerParty: string | null;
    councilSessionId: string;
    topics: Array<{ title: string; summary: string | null }>;
  }>;
  factions: string[];
};

const SUMMARY_LIMIT = 80;

function truncate(text: string, limit: number): string {
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

/** 掲載データ一覧をシステムプロンプト用のテキストに整形する */
export function formatSiteDataDigest(data: SiteData): string {
  const sessionNameById = new Map(
    data.sessions.map((session) => [session.id, session.name])
  );
  const sessionLabel = (id: string | null) =>
    (id && sessionNameById.get(id)) || "会期不明";

  const lines: string[] = [];
  lines.push(
    "## サイト掲載データ一覧",
    "",
    "以下はこのサイトに掲載されているデータの一覧です。この一覧の範囲で回答してください。一覧にない情報は「掲載されている情報にはありません」と伝え、推測で補わないでください。",
    ""
  );

  // 会期と議案件数
  lines.push("### 会期（議案件数）");
  for (const session of data.sessions) {
    const count = data.bills.filter(
      (bill) => bill.councilSessionId === session.id
    ).length;
    const period = session.endDate
      ? `${session.startDate}〜${session.endDate}`
      : `${session.startDate}〜`;
    lines.push(`- ${session.name}（${period}）：${count}件`);
  }
  lines.push("");

  // 議案一覧
  lines.push("### 議案一覧（会期・議案番号・件名・審議結果）");
  for (const bill of data.bills) {
    const result = bill.statusNote ? `：${bill.statusNote}` : "";
    const summary = bill.summary
      ? `（${truncate(bill.summary, SUMMARY_LIMIT)}）`
      : "";
    lines.push(
      `- [${sessionLabel(bill.councilSessionId)}] ${bill.billNumber} ${bill.name}${result}${summary}`
    );
  }
  lines.push("");

  // 一般質問
  lines.push("### 一般質問（会期・質問者・項目）");
  for (const question of data.questions) {
    const party = question.questionerParty
      ? `（${question.questionerParty}）`
      : "";
    const topics = question.topics
      .map((topic) =>
        topic.summary && topic.summary !== topic.title
          ? `${topic.title}（${truncate(topic.summary, SUMMARY_LIMIT)}）`
          : topic.title
      )
      .join("、");
    lines.push(
      `- [${sessionLabel(question.councilSessionId)}] ${question.questionerName}${party}：${topics}`
    );
  }
  lines.push("");

  // 会派
  lines.push(`### 会派（${data.factions.length}会派）`);
  lines.push(`- ${data.factions.join("、")}`);

  return lines.join("\n");
}
