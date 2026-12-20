import { ExternalLink } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import {
  billBySlug,
  formatDate,
  generatedAt,
  resolveSources,
} from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

/**
 * 議案詳細の上部に、最終確認日と公式出典への直接リンクを示す。
 * 出典は seed に登録済みの公式資料リンク（source_keys）だけを使い、
 * 登録のない資料は推測で足さない。やさしい版・詳しい版の両方に表示する。
 */
export function BillAccuracyNote({ billSlug }: { billSlug: string }) {
  const bill = billBySlug(billSlug);
  if (!bill) return null;
  const billSources = resolveSources(bill.source_keys);
  return (
    <section
      aria-label="最終確認日と公式出典"
      className="mt-6 rounded-2xl border-2 border-primary/30 bg-white px-5 py-4 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
    >
      <p className="text-base font-bold leading-[1.7] text-primary">
        最終確認日：{formatDate(generatedAt)}
        <span className="ml-2 text-sm font-normal text-slate-700">
          （公式一次資料と照合した日）
        </span>
      </p>
      {billSources.length > 0 ? (
        <>
          <p className="mt-2 text-base font-bold leading-[1.7]">
            この議案の公式出典
          </p>
          <ul className="mt-1 flex flex-col gap-1 text-base leading-[1.7]">
            {billSources.map((s) => (
              <li key={s.source_key}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline underline-offset-2"
                >
                  {s.label}
                  <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-2 text-base leading-[1.7]">
          この議案の公式出典は未公表です（公式資料に本文の掲載がありません）。
        </p>
      )}
      {bill.is_split_vote ? (
        <p className="mt-2 text-sm leading-[1.7] text-slate-700">
          賛否の票数は、公式「議案等審議結果」の会派別賛否記号と会派人数から算出した値です（分母は投票総数として表示しています）。
        </p>
      ) : null}
      <p className="mt-2 text-sm leading-[1.7]">
        <Link
          href={routes.corrections() as Route}
          className="font-bold text-primary underline underline-offset-2"
        >
          修正履歴
        </Link>
        <span className="text-slate-700">
          で、これまでの照合と修正の記録を確認できます。
        </span>
      </p>
    </section>
  );
}
