import { Badge } from "@/components/ui/badge";
import type { BillStatusEnum } from "../../../shared/types";
import {
  getCardStatusLabel,
  getStatusVariant,
} from "../../../shared/utils/bill-status";

interface BillStatusBadgeProps {
  status: BillStatusEnum;
  /** 議決済みラベルを種別（可決・認定・同意など）に変換するための正式名称 */
  billName?: string | null;
  className?: string;
}

export function BillStatusBadge({
  status,
  billName,
  className,
}: BillStatusBadgeProps) {
  return (
    <Badge variant={getStatusVariant(status)} className={className}>
      {getCardStatusLabel(status, billName)}
    </Badge>
  );
}
