import { billsOfSession, sessions } from "@/lib/data/kure";
import { kureCouncilSessions } from "@/lib/data/kure-adapter";
import type { CouncilSession } from "../../shared/types";

export interface SessionWithBillCount {
  session: CouncilSession;
  billCount: number;
}

export async function getSessionsWithBillCounts(): Promise<
  SessionWithBillCount[]
> {
  const keyBySlug = new Map(sessions.map((s) => [s.slug, s.key]));
  return [...kureCouncilSessions]
    .sort((a, b) => b.start_date.localeCompare(a.start_date))
    .map((session) => ({
      session,
      billCount: billsOfSession(keyBySlug.get(session.slug ?? "") ?? "").length,
    }));
}
