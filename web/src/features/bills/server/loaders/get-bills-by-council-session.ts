import { kenBillsWithContent } from "@/lib/data/hiroshima-ken-adapter";
import type { BillWithContent } from "../../shared/types";

export async function getBillsByCouncilSession(
  councilSessionId: string
): Promise<BillWithContent[]> {
  return kenBillsWithContent.filter(
    (b) => b.council_session_id === councilSessionId
  );
}
