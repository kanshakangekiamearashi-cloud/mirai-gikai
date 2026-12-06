import {
  BILL_STATUS_GROUP_LABELS,
  type BillStatusGroup,
} from "@/features/bills/shared/utils/bill-status-group";

/** 内訳の表示順。結果が確定したものから先に並べる。 */
const DISPLAY_ORDER: Exclude<BillStatusGroup, "all">[] = [
  "enacted",
  "rejected",
  "reported",
  "withdrawn",
  "deliberating",
  "waiting",
];

type SessionBillStatusLineProps = {
  counts: Record<BillStatusGroup, number> | null;
};

/**
 * 会期の議案の結果内訳を1行で出す（例：結果の内訳：議決済み 30件・報告 5件）。
 *
 * ラベルとグループ分けは会期別議案ページのステータス絞り込みと同一にし、
 * ページごとに違う言い方にならないようにする。0件のグループは出さない。
 * 取得できなかった場合（counts が null）は行自体を出さない。
 */
export function SessionBillStatusLine({ counts }: SessionBillStatusLineProps) {
  if (!counts) {
    return null;
  }

  const parts = DISPLAY_ORDER.filter((group) => counts[group] > 0).map(
    (group) => `${BILL_STATUS_GROUP_LABELS[group]} ${counts[group]}件`
  );

  if (parts.length === 0) {
    return null;
  }

  return (
    <p className="text-[13px] font-medium text-mirai-text">
      結果の内訳：{parts.join("・")}
    </p>
  );
}
