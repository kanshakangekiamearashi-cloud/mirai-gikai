import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { kenBillWithContentById } from "@/lib/data/hiroshima-ken-adapter";
import type { BillWithContent } from "../../shared/types";

export async function getBillById(id: string): Promise<BillWithContent | null> {
  const difficultyLevel = await getDifficultyLevel();
  return kenBillWithContentById(id, difficultyLevel);
}
