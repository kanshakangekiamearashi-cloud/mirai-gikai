import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { billsOfSession } from "@/lib/data/kure";
import {
  kureCouncilSessions,
  toBillWithContent,
} from "@/lib/data/kure-adapter";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import type { BillWithContent } from "../../shared/types";

export type PreviousSessionBillsResult = {
  session: CouncilSession;
  bills: BillWithContent[];
  totalBillCount: number;
} | null;

/** Archive: 直近の前（令和8年9月）定例会 */
export async function getPreviousSessionBills(): Promise<PreviousSessionBillsResult> {
  const session = kureCouncilSessions.find((s) => s.slug === "reiwa8-9");
  if (!session) return null;
  const difficultyLevel = await getDifficultyLevel();
  const list = billsOfSession("sep");
  return {
    session,
    bills: list.slice(0, 5).map((b) => toBillWithContent(b, difficultyLevel)),
    totalBillCount: list.length,
  };
}
