import type { ComingSoonBill } from "../../shared/types";

/** 県版にComing Soon議案は無い */
export async function getComingSoonBillsBySession(
  _councilSessionId: string
): Promise<ComingSoonBill[]> {
  return [];
}
