import { BILL_STATUS_ORDER, type BillStatusEnum } from "../types";

/**
 * 議案名から議案番号（「第N号」の N）を取り出す。
 *
 * 「議案第139号」「報告第14号」「委員会提出議案第6号」のような
 * 先頭の番号を対象とし、全角数字は半角にそろえる。
 * 「議員派遣について」のように番号を持たない名前は null を返す。
 */
export function extractBillNumber(name: string): number | null {
  const match = name.match(/第\s*([0-9０-９]+)\s*号/);
  if (!match) {
    return null;
  }
  const halfWidth = match[1].replace(/[０-９]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
  );
  const num = Number.parseInt(halfWidth, 10);
  return Number.isNaN(num) ? null : num;
}

type BillListOrderTarget = {
  id: string;
  name: string;
  status: BillStatusEnum;
  submitted_date: string | null;
};

/**
 * 議案一覧の標準並び順。
 *
 * 1. 審議状況（BILL_STATUS_ORDER。DB の status_order と一致させる）
 * 2. 議案番号の昇順（番号なしは最後尾）
 * 3. 提出日が新しい順（null は最後尾）
 * 4. id 昇順
 *
 * 東広島市議会版では、会期内の議案一覧が「議案番号の昇順」で統一されて
 * いる（2026-12-06 の P2 修正）。提出日は長らく全件 null で番号順に
 * 並んでいたが、公式6列からの転記で提出日が入ったあとも表示順が
 * 変わらないよう、番号を提出日より先に判定する。提出日での並び替えは
 * /bills の sort パラメータ（sort-bills）が担う。
 */
export function compareBillListOrder(
  a: BillListOrderTarget,
  b: BillListOrderTarget
): number {
  const statusDiff = BILL_STATUS_ORDER[a.status] - BILL_STATUS_ORDER[b.status];
  if (statusDiff !== 0) {
    return statusDiff;
  }

  const aNum = extractBillNumber(a.name);
  const bNum = extractBillNumber(b.name);
  if (aNum !== null && bNum !== null && aNum !== bNum) {
    return aNum - bNum;
  }
  if (aNum === null && bNum !== null) {
    return 1;
  }
  if (aNum !== null && bNum === null) {
    return -1;
  }

  // 提出日なしは常に最後尾（sort-bills の bySubmittedDate と同じ扱い）
  if (!a.submitted_date && !b.submitted_date) {
    return a.id.localeCompare(b.id);
  }
  if (!a.submitted_date) {
    return 1;
  }
  if (!b.submitted_date) {
    return -1;
  }
  const dateDiff = Date.parse(b.submitted_date) - Date.parse(a.submitted_date);
  if (dateDiff !== 0) {
    return dateDiff;
  }
  return a.id.localeCompare(b.id);
}

export function sortByBillListOrder<T extends BillListOrderTarget>(
  bills: readonly T[]
): T[] {
  return [...bills].sort(compareBillListOrder);
}
