import Link from "next/link";
import type { Bill, Source } from "@/lib/data/hiroshima-ken";
import { fieldsOfBill } from "@/lib/data/hiroshima-ken";
import { hardSummary } from "@/lib/data/hiroshima-ken-adapter";
import { routes } from "@/lib/routes";

/** 試作表示（本公開まで維持） */
export function PrototypeBadge() {
  return (
    <p className="text-xs text-slate-500">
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
      <ul className="flex flex-wrap gap-x-3 gap-y-1">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="flex min-h-11 items-center px-2 text-sm text-slate-600 underline underline-offset-4"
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
  variant = "top",
  difficulty = "normal",
}: {
  bill: Bill;
  featured?: boolean;
  variant?: "top" | "list";
  difficulty?: "normal" | "hard";
}) {
  const vote = voteText(bill);
  const submitted = bill.submitted_date
    ? bill.submitted_date.replaceAll("-", "/")
    : (bill.submitted_date_label ?? "未公表");
  // 広島市版カードの並び: 注目バッジ → 見出し → 結果・提出日 → 概要 → 分野タグ。
  // 一覧（会期・Archive）では広島市版と同じく正式件名も見出しの下に出す。
  return (
    <Link
      href={routes.billDetail(bill.slug)}
      draggable={false}
      className="block rounded-2xl border border-primary-accent bg-white p-5 shadow-sm"
    >
      {featured ? (
        <span className="mb-2 inline-block rounded-full bg-primary-accent px-3 py-1 text-sm font-bold text-white">
          注目🔥
        </span>
      ) : null}
      <p className="text-lg font-bold leading-relaxed">{bill.plain_title}</p>
      {variant === "list" ? (
        <p className="mt-1 text-base leading-[1.7]">
          {bill.bill_number} {bill.name}
        </p>
      ) : null}
      <p className="mt-2 flex flex-wrap items-center gap-2 text-base leading-[1.7]">
        <span className="rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">
          {bill.decision_result}
        </span>
        <span>
          {submitted} 提出
        </span>
        {bill.is_split_vote && vote ? <span>（{vote}）</span> : null}
        {bill.is_unpublished ? <span>本文未公表</span> : null}
      </p>
      {variant === "top" ? (
        <p className="mt-2 line-clamp-3 text-base leading-[1.7]">
          {difficulty === "hard" ? hardSummary(bill) : bill.one_line_summary}
        </p>
      ) : null}
      <p className="mt-3 flex flex-wrap gap-2">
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
  // 同じ一覧に同名ラベルが複数ある場合（例：政務活動費の公式ページとPDF）は
  // 表示側で区別できるよう接尾辞を付ける（seedデータ自体は変えない）。
  const labelCounts = new Map<string, number>();
  for (const s of sources) {
    labelCounts.set(s.label, (labelCounts.get(s.label) ?? 0) + 1);
  }
  const displayLabel = (s: Source): string => {
    if ((labelCounts.get(s.label) ?? 0) < 2) return s.label;
    return s.url.toLowerCase().endsWith(".pdf")
      ? `${s.label}（PDF）`
      : `${s.label}（公式ページ）`;
  };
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
            {displayLabel(s)}
          </a>
        </li>
      ))}
    </ul>
  );
}
