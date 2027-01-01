import type { ComingSoonBill } from "../../shared/types";

/** 呉市版にComing Soon議案は無い */
export async function getComingSoonBillsBySession(
  _councilSessionId: string
): Promise<ComingSoonBill[]> {
  return [];
}
