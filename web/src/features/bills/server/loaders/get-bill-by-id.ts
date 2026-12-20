import { kenBillsWithContent } from "@/lib/data/hiroshima-ken-adapter";
import type { BillWithContent } from "../../shared/types";

export async function getBillById(id: string): Promise<BillWithContent | null> {
  return kenBillsWithContent.find((b) => b.id === id) ?? null;
}
