import Link from "next/link";
import type { Bill, Source } from "@/lib/data/hiroshima-ken";
import { fieldsOfBill } from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

/** 試作表示（本公開まで維持） */
export function PrototypeBadge() {
  return (
    <p className="inline-block rounded-full bg-primary px-4 py-1 text-sm font-bold text-primary-foreground">
      試作版（検証中・本公開前）
    </p>
  );
}

/** 主要ページへの案内。タップ領域44px以上を確保する。 */
export function KenNav() {
  const links = [
    { href: routes.home(), label: "トップ" },
    { href: routes.search(), label: "🔍 検索" },
    { href: routes.sessionBills("reiwa8-9"), label: "9月定例会の案件" },
    { href: routes.sessionBills("reiwa8-6"), label: "6月定例会の案件" },
    { href: routes.sessionBills("reiwa8-2"), label: "2月定例会の案件" },
    { href: routes.questions(), label: "代表・一般質問" },
    { href: routes.members(), label: "議員名簿" },
    { href: routes.committees(), label: "委員会" },
    { href: routes.sources(), label: "出典" },
  ];
  return (
    <nav aria-label="県版の主要ページ" className="mt-8">
      <ul className="flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="flex min-h-11 items-center rounded-full border border-primary px-4 text-base font-bold text-primary"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function voteText(bill: Bill): string | null {
  if (bill.vote_total == null) return null;
  return `賛成${bill.vote_for}／反対${bill.vote_against}／投票総数${bill.vote_total}`;
}

export function BillCard({
  bill,
  featured = false,
}: {
  bill: Bill;
  featured?: boolean;
}) {
  const vote = voteText(bill);
  // カードは「やさしい見出し＋概要1文」に整理する。
  // 正式件名（bill.name）は案件詳細ページに置く（三重表示を避ける、情報は落とさない）。
  return (
    <Link
      href={routes.billDetail(bill.slug)}
      className="block rounded-2xl border border-primary-accent bg-white p-5 shadow-sm"
    >
      <p className="text-sm font-bold leading-relaxed text-primary-accent">
        {bill.bill_number}・{bill.decision_result}
        {bill.is_split_vote && vote ? `（${vote}）` : ""}
        {bill.is_unpublished ? "・本文未公表" : ""}
      </p>
      <p className="mt-2 text-lg font-bold leading-relaxed">
        {bill.plain_title}
      </p>
      <p className="mt-2 line-clamp-3 text-base leading-[1.7]">
        {bill.one_line_summary}
      </p>
      <p className="mt-3 flex flex-wrap gap-2">
        {featured ? (
          <span className="rounded-full bg-primary-accent px-3 py-1 text-sm font-bold text-white">
            注目🔥
          </span>
        ) : null}
        {fieldsOfBill(bill).map((f) => (
          <span
            key={f.key}
            className="rounded-full border border-primary px-3 py-1 text-sm font-bold text-primary"
          >
            {f.label}
          </span>
        ))}
      </p>
    </Link>
  );
}

export function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return <p className="leading-[1.7]">未公表</p>;
  return (
    <ul className="list-disc space-y-2 pl-6 text-base leading-[1.7]">
      {sources.map((s) => (
        <li key={s.source_key}>
          <a
            className="underline"
            href={s.url}
            target="_blank"
            rel="noreferrer"
          >
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
