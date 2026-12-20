import { kenBillsWithContent } from "@/lib/data/hiroshima-ken-adapter";
import type { BillWithContent } from "../../shared/types";

/** 注目の議案: 直近（令和8年9月）定例会で賛否が分かれた全件 */
export async function getFeaturedBills(): Promise<BillWithContent[]> {
  return kenBillsWithContent.filter((b) => b.is_featured);
}
