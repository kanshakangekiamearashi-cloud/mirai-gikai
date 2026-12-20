import Link from "next/link";
import { notFound } from "next/navigation";
import { KenNav, PrototypeBadge, voteText } from "@/components/hiroshima-ken";
import { SourceList } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import {
  billBySlug,
  bills,
  billSummaryLabel,
  formatDate,
  resolveSources,
  sessionByKey,
} from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

export function generateStaticParams() {
  return bills.map((b) => ({ id: b.slug }));
}

export const dynamicParams = false;

const stanceLabel: Record<string, string> = {
  for: "賛成",
  against: "反対",
  left: "退席",
  absent: "欠席",
};

export default async function BillDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const bill = billBySlug(id);
  if (!bill) notFound();
  const session = sessionByKey(bill.session);
  const vote = voteText(bill);
  const detail = bill.detail;
  return (
    <Container className="py-16">
      <PrototypeBadge />
      <p className="mt-4 text-sm font-bold leading-relaxed text-primary-accent">
        {session?.name}・{bill.bill_number}
      </p>
      <h1 className="mt-2 text-3xl font-bold leading-snug">
        {bill.plain_title}
      </h1>
      <p className="mt-2 text-lg leading-[1.7]">{bill.name}</p>
      <KenNav />

      <dl className="mt-8 grid gap-3 rounded-2xl border bg-white p-6 text-base leading-[1.75]">
        <div>議案番号：{bill.bill_number}</div>
        <div>
          提出日：
          {bill.submitted_date
            ? formatDate(bill.submitted_date)
            : (bill.submitted_date_label ?? "未公表")}
        </div>
        <div>付託委員会：{bill.committee_label ?? "未公表"}</div>
        <div>
          議決日：
          {bill.decision_date
            ? formatDate(bill.decision_date)
            : (bill.decision_date_label ?? "未公表")}
        </div>
        <div>議決結果：{bill.decision_result}</div>
        {vote ? (
          <div>
            賛否：{vote}
            {bill.opposing_factions ? `（${bill.opposing_factions}）` : ""}
            <span className="mt-1 block text-sm leading-relaxed">
              票数は公式「議案等審議結果」の会派別賛否記号と会派人数からの算出値です。
              {bill.vote_note}
              {bill.vote_source_url ? (
                <>
                  {" "}
                  <a
                    className="underline"
                    href={bill.vote_source_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    公式の審議結果PDF
                  </a>
                </>
              ) : null}
            </span>
          </div>
        ) : (
          <div>賛否：表決なし（報告・継続審査のため票数はありません）</div>
        )}
        {bill.summary_source_category ? (
          <div>
            本文の出典区分：
            {billSummaryLabel[bill.summary_source_category] ??
              bill.summary_source_category}
          </div>
        ) : null}
      </dl>

      {bill.stances.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">会派別の賛否</h2>
          <ul className="mt-3 grid gap-2 text-base leading-[1.7]">
            {bill.stances.map((s) => (
              <li
                key={`${s.faction_label}-${s.type}`}
                className="rounded-xl border bg-white px-4 py-2"
              >
                {s.faction_label}：{stanceLabel[s.type] ?? s.type}
                {s.counted_votes != null ? `（${s.counted_votes}人）` : ""}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-2xl font-bold">概要</h2>
        <p className="mt-3 text-base leading-[1.75]">{bill.detail_text}</p>
        {detail?.pts?.length ? (
          <ul className="mt-4 list-disc space-y-2 pl-6 text-base leading-[1.75]">
            {detail.pts.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : null}
      </section>

      {detail?.reason ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">理由・背景</h2>
          <p className="mt-3 text-base leading-[1.75]">{detail.reason}</p>
        </section>
      ) : null}
      {detail?.issues ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">論点・質疑</h2>
          <p className="mt-3 text-base leading-[1.75]">{detail.issues}</p>
        </section>
      ) : null}
      {detail?.impact ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">暮らしへの影響</h2>
          <p className="mt-3 text-base leading-[1.75]">{detail.impact}</p>
        </section>
      ) : null}
      {detail?.faq?.length ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">よくある疑問</h2>
          <dl className="mt-3 grid gap-4">
            {detail.faq.map(([q, a]) => (
              <div key={q} className="rounded-2xl border bg-white p-5">
                <dt className="font-bold leading-[1.7]">Q. {q}</dt>
                <dd className="mt-2 text-base leading-[1.75]">A. {a}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-2xl font-bold">出典・関連リンク</h2>
        <div className="mt-3">
          <SourceList sources={resolveSources(bill.source_keys)} />
        </div>
      </section>
      <p className="mt-10 flex flex-wrap gap-4">
        {session ? (
          <Link
            className="inline-flex min-h-11 items-center font-bold text-primary underline"
            href={routes.sessionBills(session.slug)}
          >
            {session.name}の案件一覧へ戻る
          </Link>
        ) : null}
        <Link
          className="inline-flex min-h-11 items-center font-bold text-primary underline"
          href={routes.home()}
        >
          トップへ戻る
        </Link>
      </p>
    </Container>
  );
}
