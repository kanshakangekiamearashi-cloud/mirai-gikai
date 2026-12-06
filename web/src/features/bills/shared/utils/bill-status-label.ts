import type { BillStatusEnum } from "../types";

/**
 * 議決結果の表示ラベル変換レイヤ（市議会の言い方）。
 *
 * DB の status は国会向けの語彙（enacted = 「成立」）のままだが、市議会では
 * 議案の種別ごとに議決の言い方が違うため、表示側でここに一元化して変換する。
 * DB の値自体は変更しない。
 *
 * enacted（議決済み）の振り分けは、議案の正式名称（bills.name）の種別から導く:
 * - 「同意案」で始まる人事同意案件 → 「同意」
 * - 「承認案」で始まる専決処分の承認案件 → 「承認」
 * - 「諮問」で始まる意見聴取案件（人権擁護委員の推薦など）→ 答申内容が
 *   データに記録されていないため、汎用の「議決済み」
 * - 名称に「決算」と「認定」を含む決算認定案件 → 「認定」
 *   （「市道の路線の認定」のような行政上の認定は決算ではないので「可決」）
 * - それ以外（条例・予算・契約・計画・決議・意見書など）→ 「可決」
 */
export type EnactedOutcomeLabel =
  | "可決"
  | "認定"
  | "同意"
  | "承認"
  | "議決済み";

export function getEnactedOutcomeLabel(
  billName?: string | null
): EnactedOutcomeLabel {
  const name = billName ?? "";
  if (name.startsWith("同意案")) {
    return "同意";
  }
  if (name.startsWith("承認案")) {
    return "承認";
  }
  if (name.startsWith("諮問")) {
    return "議決済み";
  }
  if (name.includes("決算") && name.includes("認定")) {
    return "認定";
  }
  return "可決";
}

/**
 * ステータス語彙のうち、このレイヤが表示ラベルを保証する値。
 * 否決・修正可決・継続審査・認定・不認定・同意・承認・撤回承認は、
 * DB の enum 拡張や status_note の自由文言で現れうるため、未知の値を
 * 「成立」に倒さず、そのまま表示する方針を呼び出し側と共有する。
 */
export const KNOWN_RESULT_LABELS = [
  "可決",
  "修正可決",
  "否決",
  "認定",
  "不認定",
  "同意",
  "承認",
  "撤回承認",
  "継続審査",
  "議決済み",
] as const;

/** enacted 以外のステータスのうち、結果が確定しているもののラベル。 */
export function getSettledStatusLabel(status: BillStatusEnum): string | null {
  switch (status) {
    case "rejected":
      return "否決";
    case "reported":
      return "報告";
    case "withdrawn":
      return "撤回承認";
    default:
      return null;
  }
}
