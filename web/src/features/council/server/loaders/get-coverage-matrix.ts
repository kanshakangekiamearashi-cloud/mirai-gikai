import "server-only";

import { createAdminClient } from "@mirai-gikai/supabase";

export type CoverageRow = {
  sessionName: string;
  /** 収録がある会期は件数、無い会期は null（表示側で「未掲載」と出す） */
  billCount: number | null;
  questionCount: number | null;
  memberCount: number | null;
  /** 会議録は全会期で未収録（答弁要旨の転記のみ） */
  minutesStatus: string;
};

/**
 * 会期カバレッジマトリクスの元データ。
 *
 * 数字はすべて DB の実件数から数える（手書きで持たない）。
 * 令和7年の各会期と令和8年第4回は DB に会期自体が無いため、行を
 * コード側で補い「未掲載」として明示する（欠落を隠さない）。
 */
const UNPUBLISHED_SESSIONS: CoverageRow[] = [
  {
    sessionName: "令和7年第1回定例会",
    billCount: null,
    questionCount: null,
    memberCount: null,
    minutesStatus: "未掲載",
  },
  {
    sessionName: "令和7年第2回定例会",
    billCount: null,
    questionCount: null,
    memberCount: null,
    minutesStatus: "未掲載",
  },
  {
    sessionName: "令和7年第3回定例会",
    billCount: null,
    questionCount: null,
    memberCount: null,
    minutesStatus: "未掲載",
  },
  {
    sessionName: "令和7年第4回定例会",
    billCount: null,
    questionCount: null,
    memberCount: null,
    minutesStatus: "未掲載",
  },
  {
    sessionName: "令和8年第4回定例会",
    billCount: null,
    questionCount: null,
    memberCount: null,
    minutesStatus: "未掲載（結果は確認中）",
  },
];

export async function getCoverageMatrix(): Promise<CoverageRow[]> {
  const supabase = createAdminClient();
  const { data: sessions, error } = await supabase
    .from("diet_sessions")
    .select("id, name")
    .order("start_date", { ascending: true });
  if (error || !sessions) {
    console.error("Failed to fetch coverage matrix sessions:", error);
    return UNPUBLISHED_SESSIONS;
  }

  const rows: CoverageRow[] = [...UNPUBLISHED_SESSIONS.slice(0, 4)];
  for (const session of sessions) {
    const [bills, questions, members] = await Promise.all([
      supabase
        .from("bills")
        .select("id", { count: "exact", head: true })
        .eq("diet_session_id", session.id)
        .eq("publish_status", "published"),
      supabase
        .from("general_questions")
        .select("id", { count: "exact", head: true })
        .eq("diet_session_id", session.id),
      supabase
        .from("council_members")
        .select("id", { count: "exact", head: true })
        .eq("diet_session_id", session.id),
    ]);
    rows.push({
      sessionName: session.name,
      billCount: bills.count ?? 0,
      questionCount: questions.count ?? 0,
      memberCount: members.count ?? 0,
      minutesStatus: "未収録（答弁要旨のみ）",
    });
  }
  rows.push(UNPUBLISHED_SESSIONS[4]);
  return rows;
}
