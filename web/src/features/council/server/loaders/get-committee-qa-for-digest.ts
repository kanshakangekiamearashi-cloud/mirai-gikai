import "server-only";

import { routes } from "@/lib/routes";
import { SITE_ORIGIN } from "@/lib/site-origin";
import type { CouncilCommitteeQaDigestEntry } from "../../shared/types";
import {
  type CommitteeQaRowWithBill,
  groupCommitteeQaByBill,
} from "../../shared/utils/group-committee-qa-by-bill";
import { findCommitteeQaByBillIds } from "../repositories/council-repository";

/**
 * 会期の議案群について、収録済みの委員会質疑をチャット用ダイジェストに
 * 渡せる形で取得する。
 *
 * 質疑は議案の掲載順（渡された議案配列の順）→質疑の掲載順（seq）に
 * 並べ、議案ごとにまとめる。質疑が無い議案は含めない。
 */
export async function getCommitteeQaForDigest(
  bills: { id: string; name: string; url: string }[]
): Promise<CouncilCommitteeQaDigestEntry[]> {
  if (bills.length === 0) {
    return [];
  }

  const rows = await findCommitteeQaByBillIds(bills.map((bill) => bill.id));
  if (rows.length === 0) {
    return [];
  }

  const billOrder = new Map(bills.map((bill, index) => [bill.id, index]));
  const billMeta = new Map(bills.map((bill) => [bill.id, bill]));

  const rowsWithBill: CommitteeQaRowWithBill[] = rows
    .filter((row) => billMeta.has(row.bill_id))
    .sort((a, b) => {
      const orderDiff =
        (billOrder.get(a.bill_id) ?? 0) - (billOrder.get(b.bill_id) ?? 0);
      return orderDiff !== 0 ? orderDiff : a.seq - b.seq;
    })
    .map((row) => {
      const meta = billMeta.get(row.bill_id);
      return {
        ...row,
        billName: meta?.name ?? "",
        billUrl: meta?.url ?? `${SITE_ORIGIN}${routes.billDetail(row.bill_id)}`,
      };
    });

  return groupCommitteeQaByBill(rowsWithBill);
}
