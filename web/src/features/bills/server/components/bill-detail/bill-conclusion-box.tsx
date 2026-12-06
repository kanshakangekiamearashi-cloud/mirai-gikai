import type { BillWithContent } from "../../../shared/types";
import { buildBillConclusionItems } from "../../../shared/utils/bill-conclusion";

type BillConclusionBoxProps = {
  bill: BillWithContent;
};

/**
 * 議案詳細の上部に出す結論ボックス。
 *
 * 結果・議決日・提出日・付託委員会・金額を、公式議案一覧から転記した
 * 構造化データの範囲で先に読めるようにする（フェーズ4 / J-9）。
 * 既存セクションの順序は変えず、ステータス表示の直下に足すだけに留める。
 * 値が無い項目は行ごと出さない（推測で補わない）。
 */
export function BillConclusionBox({ bill }: BillConclusionBoxProps) {
  const items = buildBillConclusionItems(bill);
  if (items.length === 0) {
    return null;
  }
  return (
    <section
      aria-label="この議案の結論"
      className="mb-8 rounded-lg border border-mirai-border bg-white p-4"
    >
      <h2 className="mb-3 text-base font-bold">結論</h2>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="flex gap-3 text-sm leading-relaxed">
            <dt className="shrink-0 font-bold text-mirai-text-secondary">
              {item.label}
            </dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
