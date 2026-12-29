import type { Route } from "next";
import Link from "next/link";
import { routes } from "@/lib/routes";
import { BillCard } from "../../client/components/bill-list/bill-card";
import type { BillWithContent } from "../../shared/types";

interface FeaturedBillSectionProps {
  bills: BillWithContent[];
  difficulty?: "normal" | "hard";
}

export function FeaturedBillSection({
  bills,
  difficulty = "normal",
}: FeaturedBillSectionProps) {
  if (bills.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-6 scroll-mt-28">
      {/* セクションヘッダー */}
      <div className="flex flex-col gap-1.5">
        <h2 className="ken-featured-heading text-[22px] font-bold text-[#1F2937] leading-[1.48]">
          注目の議案🔥
        </h2>
        <p className="text-xs font-medium text-mirai-text-secondary leading-[1.67]">
          直近の定例会（令和8年12月定例会）で賛否が分かれた議案を全件掲載しています
        </p>
      </div>

      {/* 注目の議案カード */}
      <div className="flex flex-col gap-4">
        {bills.map((bill) => (
          <Link
            key={bill.id}
            href={routes.billDetailForDifficulty(bill.id, difficulty) as Route}
          >
            <BillCard bill={bill} />
          </Link>
        ))}
      </div>
    </section>
  );
}
