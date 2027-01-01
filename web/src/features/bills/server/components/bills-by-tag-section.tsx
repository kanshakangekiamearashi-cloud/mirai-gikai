import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { routes } from "@/lib/routes";
import { BillCard } from "../../client/components/bill-list/bill-card";
import type { BillsByTag } from "../../shared/types";
import { selectBillsForDisplay } from "../../shared/utils/select-bills-for-display";

interface BillsByTagSectionProps {
  difficulty?: "normal" | "hard";
  billsByTag: BillsByTag[];
  featuredBillIds: Set<string>;
  sessionSlug?: string | null;
  /** 収録している定例会の数。分野ページへの導線文言に使う（会期追加で古くならないよう実数から渡す） */
  sessionCount?: number;
}

export function BillsByTagSection({
  difficulty = "normal",
  billsByTag,
  featuredBillIds,
  sessionCount,
}: BillsByTagSectionProps) {
  if (billsByTag.length === 0) {
    return null;
  }

  // 同じ議案を複数の分野に重複掲載しない（先の分野を代表とする）
  const seenBillIds = new Set<string>(featuredBillIds);
  const sections = billsByTag.map(({ tag, bills }) => {
    const fresh = bills.filter((b) => !seenBillIds.has(b.id));
    const { displayBills } = selectBillsForDisplay(fresh, new Set());
    for (const b of displayBills) seenBillIds.add(b.id);
    return { tag, bills, displayBills };
  });

  return (
    <div className="flex flex-col gap-12">
      {sections.map(({ tag, displayBills }) => {
        if (displayBills.length === 0) {
          return null;
        }

        return (
          <section key={tag.id} className="flex flex-col gap-6">
            {/* タグヘッダー */}
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[22px] font-bold text-black leading-[1.48]">
                <Link href={routes.fieldBills(tag.id) as Route}>
                  {tag.label}
                </Link>
              </h2>
              {tag.description && (
                <p className="text-xs text-mirai-text-secondary">
                  {tag.description}
                </p>
              )}
            </div>

            {/* 議案カード一覧 */}
            <div className="flex flex-col gap-4">
              {displayBills.map((bill) => (
                <Link
                  key={bill.id}
                  href={
                    routes.billDetailForDifficulty(bill.id, difficulty) as Route
                  }
                >
                  <BillCard bill={bill} />
                </Link>
              ))}
            </div>

            {/* 分野ページ（全定例会分）への導線は全分野に付ける */}
            <Link href={routes.fieldBills(tag.id) as Route} className="block">
              <Card className="border border-black hover:bg-gray-50 transition-colors cursor-pointer">
                <CardContent className="flex items-center justify-between py-4 px-5">
                  <span className="font-bold text-base text-black">
                    {tag.label.replace(/[^\p{L}\p{N}・]/gu, "")}
                    の議案を{sessionCount ? `${sessionCount}定例会分` : ""}
                    すべて見る
                  </span>
                  <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                </CardContent>
              </Card>
            </Link>
          </section>
        );
      })}
    </div>
  );
}
