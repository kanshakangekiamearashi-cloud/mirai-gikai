import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { kureBillsWithContent } from "@/lib/data/kure-adapter";
import type { BillWithContent } from "../../shared/types";

export async function getBillsByCouncilSession(
  councilSessionId: string
): Promise<BillWithContent[]> {
  const difficultyLevel = await getDifficultyLevel();
  return kureBillsWithContent(difficultyLevel).filter(
    (b) => b.council_session_id === councilSessionId
  );
}
