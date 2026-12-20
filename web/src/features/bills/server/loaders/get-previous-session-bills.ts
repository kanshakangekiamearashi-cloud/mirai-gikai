import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { billsOfSession } from "@/lib/data/hiroshima-ken";
import {
  kenCouncilSessions,
  toBillWithContent,
} from "@/lib/data/hiroshima-ken-adapter";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import type { BillWithContent } from "../../shared/types";

export type PreviousSessionBillsResult = {
  session: CouncilSession;
  bills: BillWithContent[];
  totalBillCount: number;
} | null;

/** Archive: 直近の前（令和8年6月）定例会 */
export async function getPreviousSessionBills(): Promise<PreviousSessionBillsResult> {
  const session = kenCouncilSessions.find((s) => s.slug === "reiwa8-6");
  if (!session) return null;
  const difficultyLevel = await getDifficultyLevel();
  const list = billsOfSession("jun");
  return {
    session,
    bills: list.slice(0, 5).map((b) => toBillWithContent(b, difficultyLevel)),
    totalBillCount: list.length,
  };
}
