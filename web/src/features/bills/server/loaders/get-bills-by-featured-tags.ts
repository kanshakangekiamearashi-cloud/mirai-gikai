import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { billFields, billsOfField } from "@/lib/data/kure";
import { toBillWithContent } from "@/lib/data/kure-adapter";
import type { BillsByTag } from "../../shared/types";

/** 分野別議案: 直近（12月）定例会分を分野ごとに。分野は表示上の整理で公式分類ではない */
export async function getBillsByFeaturedTags(): Promise<BillsByTag[]> {
  const difficultyLevel = await getDifficultyLevel();
  return billFields
    .map((f, i) => ({
      tag: {
        id: f.key,
        label: f.label,
        description: f.description,
        priority: i,
      },
      bills: billsOfField(f.key)
        .filter((b) => b.session === "dec")
        .map((b) => toBillWithContent(b, difficultyLevel)),
    }))
    .filter((r) => r.bills.length > 0);
}
