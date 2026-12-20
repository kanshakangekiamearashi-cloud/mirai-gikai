import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { kenBillsWithContent } from "@/lib/data/hiroshima-ken-adapter";
import type { BillWithContent } from "../../shared/types";

export async function getBillsByCouncilSession(
  councilSessionId: string
): Promise<BillWithContent[]> {
  const difficultyLevel = await getDifficultyLevel();
  return kenBillsWithContent(difficultyLevel).filter(
    (b) => b.council_session_id === councilSessionId
  );
}
