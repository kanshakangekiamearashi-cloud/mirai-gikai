import { Search } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import type { Bill, Source } from "@/lib/data/kure";
import {
  committees,
  fieldsOfBill,
  members,
  questionItems,
  sources,
} from "@/lib/data/kure";
import { hardSummary } from "@/lib/data/kure-adapter";
import { routes } from "@/lib/routes";

/** 呉市独自ページの固有title/description/canonical/og:url */
export function kureMetadata(
  title: string,
  description: string,
  path: string
): Metadata {
  const fullTitle = `${title} | みらい議会＠呉市`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: "みらい議会＠呉市",
      images: [{ url: "/ogp-kure-soft.jpg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/ogp-kure-soft.jpg"],
    },
  };
}

/** 試作版の札（外すのはユーザー指示待ち） */
export function PrototypeBadge() {
  return (
    <p className="inline-block rounded-full border border-primary-accent px-3 py-1 text-sm font-bold text-primary-accent">
      試作版
    </p>
  );
}

/**
 * 主要ページへの案内（呉市独自要素）。
 * 柔らかい印象のピル型ボタン（白地・淡い枠線・ふんわり影）で、
 * タップ領域48px以上を確保する。検索だけ朱色で目立たせる。
 */
export type KureNavCurrent =
  "home" | "search" | "questions" | "members" | "committees" | "sources";

/**
 * 主要ページへの案内（呉市独自要素）。
 * 会期への導線はトップの「過去の会期一覧」に一本化し、ここには置かない。
 * トップ・検索はピル型ボタン、質問・名簿・委員会・出典は件数つきの
 * 大きなカードにする。現在地は塗り・枠で分かるようにする。
 */
export function KureNav({ current }: { current?: KureNavCurrent }) {
  const pills: {
    href: Route;
    label: string;
    accent: boolean;
    key: KureNavCurrent;
  }[] = [
    { href: routes.home(), label: "トップ", accent: false, key: "home" },
    { href: routes.search(), label: "検索", accent: true, key: "search" },
  ];
  const cards: {
    href: Route;
    label: string;
    count: string;
    description: string;
    key: KureNavCurrent;
  }[] = [
    {
      href: routes.questions(),
      label: "代表・一般質問",
      count: `${questionItems.length}項目`,
      description:
        "令和8年3月・6月・9月・12月定例会の質問と市の答え（12月は通告のみ）",
      key: "questions",
    },
    {
      href: routes.members(),
      label: "議員名簿",
      count: `${members.length}人`,
      description: "会派・選挙区・委員会・質問実績",
      key: "members",
    },
    {
      href: routes.committees(),
      label: "委員会",
      count: `${committees.length}委員会`,
      description: "常任委員会4つ、特別委員会3つ、議会運営委員会の構成",
      key: "committees",
    },
    {
      href: routes.sources(),
      label: "出典",
      count: `${sources.length}件`,
      description: "市議会公式資料へのリンク",
      key: "sources",
    },
  ];
  return (
    <nav aria-label="呉市版の主要ページ" className="mt-10">
      <p className="flex items-center gap-2 text-base font-bold text-primary">
        <span
          aria-hidden="true"
          className="h-5 w-1.5 rounded-full bg-primary-accent"
        />
        市議会の記録を探す
      </p>
      <ul className="mt-4 flex flex-wrap gap-2.5">
        {pills.map((l) => {
          const active = current === l.key;
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex min-h-12 items-center gap-1.5 rounded-full border border-primary bg-primary px-5 text-base font-bold text-primary-foreground shadow-[0_2px_10px_rgba(11,60,93,0.18)]"
                    : l.accent
                      ? "flex min-h-12 items-center gap-1.5 rounded-full border border-primary-accent/40 bg-primary-accent/10 px-5 text-base font-bold text-primary-accent shadow-[0_2px_10px_rgba(183,51,24,0.12)] transition hover:bg-primary-accent/15 active:scale-[0.98]"
                      : "flex min-h-12 items-center rounded-full border border-primary/15 bg-white px-5 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)] transition hover:border-primary/40 active:scale-[0.98]"
                }
              >
                {l.accent ? (
                  <Search aria-hidden="true" className="h-5 w-5" />
                ) : null}
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <ul className="mt-4 grid grid-cols-1 gap-3">
        {cards.map((c) => {
          const active = current === c.key;
          return (
            <li key={c.href}>
              <Link
                href={c.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex min-h-20 items-center justify-between gap-4 rounded-3xl border-2 border-primary bg-primary/5 px-5 py-4 shadow-[0_2px_10px_rgba(11,60,93,0.12)]"
                    : "flex min-h-20 items-center justify-between gap-4 rounded-3xl border border-primary/15 bg-white px-5 py-4 shadow-[0_2px_10px_rgba(11,60,93,0.08)] transition hover:border-primary/40 active:scale-[0.99]"
                }
              >
                <span>
                  <span className="block text-lg font-bold leading-[1.5] text-primary">
                    {c.label}
                  </span>
                  <span className="mt-0.5 block text-sm leading-[1.7] text-slate-700">
                    {c.description}
                  </span>
                  {active ? (
                    <span className="mt-0.5 block text-sm font-bold text-primary">
                      いま見ているページ
                    </span>
                  ) : null}
                </span>
                <span className="shrink-0 text-xl font-bold text-primary-accent">
                  {c.count}
                </span>
              </Link>
            </li>
          );
        })}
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
      href={routes.billDetailForDifficulty(bill.slug, difficulty)}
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
        <span>{submitted} 提出</span>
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
