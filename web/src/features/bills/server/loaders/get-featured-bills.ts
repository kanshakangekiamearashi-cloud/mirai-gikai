import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { kureBillsWithContent } from "@/lib/data/kure-adapter";
import type { BillWithContent } from "../../shared/types";

/** 注目の議案: 直近（令和8年12月）定例会で賛否が分かれた全件 */
export async function getFeaturedBills(): Promise<BillWithContent[]> {
  const difficultyLevel = await getDifficultyLevel();
  return kureBillsWithContent(difficultyLevel).filter((b) => b.is_featured);
}
