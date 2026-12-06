/**
 * 予算・決算議案を会計区分に振り分ける純粋関数。
 *
 * 区分は議案の正式名称から決定的に導く（人の判断は入れない）:
 * - 「下水道事業会計」を含む → 企業会計（東広島市の企業会計は下水道のみ）
 * - 「特別会計」または「財産区」を含む → 特別会計
 * - 「一般会計」を含む → 一般会計
 * - 決算の認定（「決算」＋「認定」）は会計区分とは別に「決算の認定」へ
 * - 予算でも決算でもない議案、判定できないものは対象外（null）
 *
 * 金額の集計はしない（構造化できた議案だけ、議案ごとの金額を出す）。
 */

export const BUDGET_ACCOUNT_GROUPS = [
  "一般会計",
  "特別会計",
  "企業会計",
  "決算の認定",
] as const;

export type BudgetAccountGroup = (typeof BUDGET_ACCOUNT_GROUPS)[number];

export type BudgetBillLike = {
  id: string;
  name: string;
  amount_raw: string | null;
  amount_kind: string | null;
};

export function classifyBudgetAccount(
  billName: string
): BudgetAccountGroup | null {
  // 報告（繰越計算書など）は予算・決算の議案ではないため対象外にする
  if (billName.startsWith("報告")) {
    return null;
  }
  if (billName.includes("決算") && billName.includes("認定")) {
    return "決算の認定";
  }
  if (!billName.includes("予算")) {
    return null;
  }
  if (billName.includes("下水道事業会計")) {
    return "企業会計";
  }
  if (billName.includes("特別会計") || billName.includes("財産区")) {
    return "特別会計";
  }
  if (billName.includes("一般会計")) {
    return "一般会計";
  }
  return null;
}

export function groupBudgetBills<T extends BudgetBillLike>(
  bills: readonly T[]
): { group: BudgetAccountGroup; bills: T[] }[] {
  const byGroup = new Map<BudgetAccountGroup, T[]>();
  for (const bill of bills) {
    const group = classifyBudgetAccount(bill.name);
    if (!group) {
      continue;
    }
    const list = byGroup.get(group) ?? [];
    list.push(bill);
    byGroup.set(group, list);
  }
  return BUDGET_ACCOUNT_GROUPS.filter((group) => byGroup.has(group)).map(
    (group) => ({ group, bills: byGroup.get(group) ?? [] })
  );
}
