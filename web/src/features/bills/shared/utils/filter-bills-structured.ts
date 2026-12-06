import type { BillsListParams } from "./parse-bills-list-params";

type StructuredFilterableBill = {
  diet_session_id: string | null;
  bill_type_label: string | null;
  committee_name: string | null;
  decision_result_raw: string | null;
  status_note: string | null;
  amount_yen: number | null;
  id: string;
};

/**
 * 構造化列による絞り込み（会期・種別・付託委員会・議決結果・金額有無・
 * 資料有無）。公式6列から転記した列がある議案だけが対象になる。
 *
 * 議決結果は原文表記（decision_result_raw）を優先し、無い議案は
 * status_note（公式の議決状況の転記）で判定する。報告は原文表記が
 * 無いため status_note の「報告（議決対象外）」がそのまま選択肢になる。
 */
export function filterBillsStructured<T extends StructuredFilterableBill>(
  bills: readonly T[],
  params: Pick<
    BillsListParams,
    | "sessionId"
    | "typeLabel"
    | "committee"
    | "result"
    | "amountOnly"
    | "docsOnly"
  >,
  billIdsWithDocuments: ReadonlySet<string>
): T[] {
  let filtered = [...bills];
  if (params.sessionId) {
    filtered = filtered.filter(
      (bill) => bill.diet_session_id === params.sessionId
    );
  }
  if (params.typeLabel) {
    filtered = filtered.filter(
      (bill) => bill.bill_type_label === params.typeLabel
    );
  }
  if (params.committee) {
    filtered = filtered.filter(
      (bill) => bill.committee_name === params.committee
    );
  }
  if (params.result) {
    filtered = filtered.filter(
      (bill) => (bill.decision_result_raw ?? bill.status_note) === params.result
    );
  }
  if (params.amountOnly) {
    filtered = filtered.filter((bill) => bill.amount_yen !== null);
  }
  if (params.docsOnly) {
    filtered = filtered.filter((bill) => billIdsWithDocuments.has(bill.id));
  }
  return filtered;
}

/** 絞り込みチップの選択肢を、値の出現順（件数の多い順）で返す */
export function distinctFilterValues(
  values: readonly (string | null)[]
): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (!value) {
      continue;
    }
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "ja"));
}
