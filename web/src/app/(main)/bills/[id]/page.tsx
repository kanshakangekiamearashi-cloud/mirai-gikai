import Link from "next/link";
import { notFound } from "next/navigation";
import { PrototypeBadge, SourceList, voteText } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import {
  billBySlug,
  bills,
  billSummaryLabel,
  fieldsOfBill,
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
  const submitted = bill.submitted_date
    ? bill.submitted_date.replaceAll("-", ".")
    : (bill.submitted_date_label ?? "未公表");
  const decided = bill.decision_date
    ? formatDate(bill.decision_date)
    : (bill.decision_date_label ?? "未公表");
  return (
    <Container className="py-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">
        {bill.plain_title}
      </h1>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-base leading-[1.7]">
        <span className="rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">
          {bill.decision_result}
        </span>
        <span>{submitted} 提出</span>
        {bill.is_split_vote && vote ? <span>（{vote}）</span> : null}
      </p>
      <p className="mt-3 text-base leading-[1.75]">{bill.one_line_summary}</p>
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
      <p className="mt-4 text-lg leading-[1.7]">
        {bill.bill_number} {bill.name}
      </p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">👉 審議のステータス</h2>
        <ol className="mt-4 grid gap-2 text-base leading-[1.75] sm:grid-cols-4">
          {[
            `議案 上程（${submitted}）`,
            `委員会 審査（付託：${bill.committee_label ?? "未公表"}）`,
            `本会議 採決（${decided}）`,
            bill.decision_result,
          ].map((step) => (
            <li
              key={step}
              className="rounded-2xl border bg-white px-4 py-3 font-bold"
            >
              {step}
            </li>
          ))}
        </ol>
        {bill.summary_source_category ? (
          <p className="mt-3 text-sm leading-relaxed">
            本文の出典区分：
            {billSummaryLabel[bill.summary_source_category] ??
              bill.summary_source_category}
          </p>
        ) : null}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">この議案のポイント</h2>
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
          <h2 className="text-2xl font-bold">この議案が必要とされる理由</h2>
          <p className="mt-3 text-base leading-[1.75]">{detail.reason}</p>
        </section>
      ) : null}

      {detail?.issues ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">主な論点</h2>
          <p className="mt-3 text-base leading-[1.75]">{detail.issues}</p>
          <p className="mt-2 text-sm leading-relaxed">
            ※この欄は、公式資料をもとに本サイトが整理したものです。
          </p>
        </section>
      ) : null}

      {detail?.faq?.length ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">よくある質問</h2>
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

      {detail?.impact ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">影響を受ける可能性がある人・団体</h2>
          <p className="mt-3 text-base leading-[1.75]">{detail.impact}</p>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-2xl font-bold">委員会での質疑</h2>
        <p className="mt-3 text-base leading-[1.75]">
          付託委員会：{bill.committee_label ?? "未公表"}
          。委員会での質疑の要旨は、収録データの範囲では上の「主な論点」に含まれるもの以外は未公表・未収録です。
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">審議結果</h2>
        <p className="mt-3 text-base leading-[1.75]">
          {bill.decision_result}（{decided}議決）。
          {bill.is_split_vote
            ? "会派によって賛成・反対が分かれました。"
            : ""}
        </p>
        {vote ? (
          <p className="mt-2 text-base leading-[1.75]">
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
          </p>
        ) : (
          <p className="mt-2 text-base leading-[1.75]">
            賛否：表決なし（報告・継続審査のため票数はありません）
          </p>
        )}
        {bill.stances.length > 0 ? (
          <>
            <h3 className="mt-6 text-xl font-bold">会派別の賛否</h3>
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
          </>
        ) : null}
        {session ? (
          <p className="mt-4 text-base leading-[1.75]">
            会期：{session.name}（{formatDate(session.start)}〜
            {formatDate(session.end)}）
          </p>
        ) : null}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">出典・関連リンク</h2>
        <div className="mt-3">
          <SourceList sources={resolveSources(bill.source_keys)} />
        </div>
        <p className="mt-3 text-sm leading-relaxed">
          ※ 本ページの収録内容は、広島県議会公式サイトの公表情報に基づきます。議案の詳細は公式サイトをご確認ください。
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">公式資料（一次情報）</h2>
        <p className="mt-3 text-base leading-[1.75]">
          {session?.name}の会議結果（広島県議会公式）
        </p>
        {session ? (
          <p className="mt-1 text-sm leading-relaxed">
            このページのデータ更新日: {formatDate(session.checked)}
            （内容は公式資料に基づきます。正確な情報は公式サイトでご確認ください）
          </p>
        ) : null}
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
