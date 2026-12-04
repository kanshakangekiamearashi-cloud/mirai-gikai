import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { routes } from "@/lib/routes";
import type { SessionWithBillCount } from "../loaders/get-sessions-with-bill-counts";

interface PastSessionsSectionProps {
  sessions: SessionWithBillCount[];
}

function formatPeriod(start: string, end: string | null): string {
  const toDots = (d: string) => d.replaceAll("-", ".");
  return end ? `${toDots(start)}〜${toDots(end)}` : toDots(start);
}

/**
 * 過去の会期一覧（本家のトップページと同型の導線）。
 * 会期ごとの議案一覧へリンクする。
 */
export function PastSessionsSection({ sessions }: PastSessionsSectionProps) {
  const visible = sessions.filter(
    ({ session, billCount }) => session.slug != null && billCount > 0
  );
  if (visible.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[22px] font-bold text-black leading-[1.48]">
          過去の会期一覧
        </h2>
        <p className="text-xs text-mirai-text-secondary">
          会期ごとの提出議案をまとめて見られます
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {visible.map(({ session, billCount }) => (
          <li key={session.id}>
            <Link
              href={routes.sessionBills(session.slug as string) as Route}
              className="flex items-center justify-between gap-3 rounded-xl bg-mirai-surface px-4 py-3.5 shadow-sm transition hover:shadow"
            >
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-black">
                  {session.name}
                </span>
                <span className="text-xs text-mirai-text-secondary">
                  {formatPeriod(session.start_date, session.end_date)}
                </span>
              </span>
              <span className="flex items-center gap-1 text-sm font-bold text-primary-accent">
                {billCount}件
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
