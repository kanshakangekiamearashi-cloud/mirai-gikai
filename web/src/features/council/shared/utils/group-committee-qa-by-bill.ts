import type { BillCommitteeQa, CouncilCommitteeQaDigestEntry } from "../types";

/** 委員会質疑の行に、議案の表示名と詳細ページURLを付けた形 */
export type CommitteeQaRowWithBill = BillCommitteeQa & {
  billName: string;
  billUrl: string;
};

/**
 * 委員会質疑の行を議案ごとにまとめる純粋関数。
 *
 * 行の並び（議案の掲載順→質疑の掲載順 seq）は呼び出し側で整えてから渡す
 * 前提で、ここでは並び順を変えず、初めて現れた議案の順にグループを作る。
 * 質疑が1件も無い議案はグループ自体を作らない。
 */
export function groupCommitteeQaByBill(
  rows: CommitteeQaRowWithBill[]
): CouncilCommitteeQaDigestEntry[] {
  const entries: CouncilCommitteeQaDigestEntry[] = [];
  const entryByBillId = new Map<string, CouncilCommitteeQaDigestEntry>();

  for (const row of rows) {
    let entry = entryByBillId.get(row.bill_id);
    if (!entry) {
      entry = { billName: row.billName, url: row.billUrl, items: [] };
      entryByBillId.set(row.bill_id, entry);
      entries.push(entry);
    }
    entry.items.push({
      question: row.question_summary,
      answer: row.answer_summary,
      source: row.source,
    });
  }

  return entries;
}
