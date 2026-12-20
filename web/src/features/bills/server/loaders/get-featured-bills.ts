import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { kenBillsWithContent } from "@/lib/data/hiroshima-ken-adapter";
import type { BillWithContent } from "../../shared/types";

/** 注目の議案: 直近（令和8年9月）定例会で賛否が分かれた全件 */
export async function getFeaturedBills(): Promise<BillWithContent[]> {
  const difficultyLevel = await getDifficultyLevel();
  return kenBillsWithContent(difficultyLevel).filter((b) => b.is_featured);
}
