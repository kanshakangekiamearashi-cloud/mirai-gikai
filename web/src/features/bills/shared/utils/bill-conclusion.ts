import type { BillStatusEnum } from "../types";
import { getCardStatusLabel } from "./bill-status";

/**
 * 議案詳細の上部に出す「結論ボックス」の中身を組み立てる純粋関数。
 *
 * 値はすべて公式議案一覧から転記した構造化列（バッチBで投入）から取り、
 * 無い項目は行ごと出さない（推測で補わない）。金額は amount_raw（原文
 * 表記）と amount_kind（種別）を対で出す。報告など議決対象外の議案は
 * 結果ラベル変換層の表示（報告）に従い、議決日は出さない。
 */

export type BillConclusionSource = {
  name: string;
  status: string;
  status_note: string | null;
  submitted_date: string | null;
  decision_date: string | null;
  decision_result_raw: string | null;
  committee_name: string | null;
  amount_raw: string | null;
  amount_kind: string | null;
};

export type BillConclusionItem = {
  label: string;
  value: string;
};

/** ISO 日時（+09:00 で保存された提出日など）を日本時間の日付表記にする */
export function formatJstDate(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const jst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return `${jst.getUTCFullYear()}年${jst.getUTCMonth() + 1}月${jst.getUTCDate()}日`;
}

export function buildBillConclusionItems(
  bill: BillConclusionSource
): BillConclusionItem[] {
  const items: BillConclusionItem[] = [];

  // 原文表記（公式議案一覧の転記）を最優先し、無い場合は status_note
  // （公式の議決状況の転記）、それも無い場合だけ表示ラベル変換に倒す。
  // 報告（議決対象外）は結果ではなく「報告」と出す。
  const result =
    bill.status === "reported"
      ? "報告（議決対象外）"
      : (bill.decision_result_raw ??
        bill.status_note ??
        getCardStatusLabel(bill.status as BillStatusEnum, bill.name));
  if (result) {
    items.push({ label: "議決結果", value: result });
  }

  const decisionDate = formatJstDate(bill.decision_date);
  if (decisionDate) {
    items.push({ label: "議決日", value: decisionDate });
  }

  const submittedDate = formatJstDate(bill.submitted_date);
  if (submittedDate) {
    items.push({ label: "提出日", value: submittedDate });
  }

  if (bill.committee_name) {
    items.push({ label: "付託委員会", value: bill.committee_name });
  }

  if (bill.amount_raw) {
    items.push({
      label: "金額",
      value: bill.amount_kind
        ? `${bill.amount_raw}（${bill.amount_kind}）`
        : bill.amount_raw,
    });
  }

  return items;
}
