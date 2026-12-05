import "server-only";

import { createAdminClient } from "@mirai-gikai/supabase";
import type { CouncilSession } from "../../shared/types";
import { findAllCouncilSessions } from "../repositories/council-session-repository";

export interface SessionWithBillCount {
  session: CouncilSession;
  billCount: number;
}

/**
 * 全会期と各会期の議案件数を返す（新しい順）。
 * トップページの「過去の会期一覧」用。
 */
export async function getSessionsWithBillCounts(): Promise<
  SessionWithBillCount[]
> {
  const sessions = await findAllCouncilSessions().catch(() => []);
  if (sessions.length === 0) {
    return [];
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bills")
    .select("council_session_id")
    .eq("publish_status", "published");

  const counts = new Map<string, number>();
  if (!error && data) {
    for (const row of data) {
      if (row.council_session_id) {
        counts.set(
          row.council_session_id,
          (counts.get(row.council_session_id) ?? 0) + 1
        );
      }
    }
  }

  return [...sessions]
    .sort((a, b) => b.start_date.localeCompare(a.start_date))
    .map((session) => ({
      session,
      billCount: counts.get(session.id) ?? 0,
    }));
}
