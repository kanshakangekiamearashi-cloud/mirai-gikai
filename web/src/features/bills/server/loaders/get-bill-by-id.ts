import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { kureBillWithContentById } from "@/lib/data/kure-adapter";
import type { BillWithContent } from "../../shared/types";

export async function getBillById(id: string): Promise<BillWithContent | null> {
  const difficultyLevel = await getDifficultyLevel();
  return kureBillWithContentById(id, difficultyLevel);
}
