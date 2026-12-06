import Link from "next/link";
import { routes } from "@/lib/routes";
import type { BillWithContent } from "../../shared/types";
import { groupBudgetBills } from "../../shared/utils/budget-accounts";

type BudgetAccountsSectionProps = {
  bills: BillWithContent[];
};

/**
 * 会期ページの「予算・決算」セクション（フェーズ4）。
 *
 * 予算・決算の議案だけを会計区分（一般会計／特別会計／企業会計／
 * 決算の認定）で並べる。区分は議案名からの決定的な振り分けで、
 * 金額は構造化できた議案だけ議案ごとに表示する（集計はしない）。
 * 補正予算は議案番号順＝時系列で並ぶ。
 */
export function BudgetAccountsSection({ bills }: BudgetAccountsSectionProps) {
  const groups = groupBudgetBills(bills);
  if (groups.length === 0) {
    return null;
  }
  return (
    <section aria-label="予算・決算" className="mt-10">
      <h2 className="mb-1 text-xl font-bold">予算・決算</h2>
      <p className="mb-4 text-sm leading-relaxed text-mirai-text-secondary">
        この会期の予算と決算の議案を、会計の区分ごとに並べています。
        金額は、公式資料で確認できた議案だけ表示しています。
      </p>
      <div className="flex flex-col gap-6">
        {groups.map(({ group, bills: groupBills }) => (
          <div key={group}>
            <h3 className="mb-2 text-base font-bold">{group}</h3>
            <ul className="flex flex-col gap-1.5">
              {groupBills.map((bill) => (
                <li key={bill.id} className="text-sm leading-relaxed">
                  <Link
                    href={routes.billDetail(bill.id)}
                    className="font-medium"
                  >
                    {bill.name}
                  </Link>
                  {bill.amount_raw ? (
                    <span className="text-mirai-text-secondary">
                      　金額: {bill.amount_raw}
                      {bill.amount_kind ? `（${bill.amount_kind}）` : ""}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
