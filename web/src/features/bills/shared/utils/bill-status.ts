import type { BillStatusEnum } from "../types";
import { getEnactedOutcomeLabel } from "./bill-status-label";

/**
 * カード用の簡略化されたステータスラベルを取得。
 * enacted（議決済み）は議案の種別で言い方が変わるため、正式名称を渡すと
 * bill-status-label の変換レイヤで「可決」「認定」「同意」などに変換する。
 */
export function getCardStatusLabel(
  status: BillStatusEnum,
  billName?: string | null
): string {
  switch (status) {
    case "introduced":
    case "in_originating_house":
    case "in_receiving_house":
      return "市議会審議中";
    case "enacted":
      return getEnactedOutcomeLabel(billName);
    case "rejected":
      return "否決";
    case "reported":
      return "報告";
    case "withdrawn":
      return "撤回承認";
    default:
      return "議案提出前";
  }
}

/** ステータスに対応するBadgeのvariantを取得 */
export function getStatusVariant(
  status: BillStatusEnum
): "light" | "default" | "dark" | "muted" {
  switch (status) {
    case "introduced":
    case "in_originating_house":
    case "in_receiving_house":
      return "light";
    case "enacted":
      return "default";
    case "rejected":
      return "dark";
    case "withdrawn":
      // withdrawn（撤回承認）は終局した中立状態として控えめな表示にする
      return "muted";
    // reported（報告）と preparing（提出前）は控えめな表示にする
    default:
      return "muted";
  }
}
