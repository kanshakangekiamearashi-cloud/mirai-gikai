import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { prototypeBill, prototypeSession } from "@/lib/data/prototype-sample";
import { routes } from "@/lib/routes";

export function generateStaticParams() {
  return [{ id: prototypeBill.id }];
}

export const dynamicParams = false;

export default async function BillDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (id !== prototypeBill.id) notFound();
  const bill = prototypeBill;
  return (
    <Container className="py-24">
      <p className="text-sm font-bold text-primary-accent">
        試作版・{prototypeSession.name}
      </p>
      <h1 className="mt-3 text-3xl font-bold leading-snug">{bill.plainTitle}</h1>
      <p className="mt-2 text-lg">{bill.officialTitle}</p>

      <dl className="mt-8 grid gap-3 rounded-2xl border bg-white p-6 leading-relaxed">
        <div>議案番号：{bill.billNumber}</div>
        <div>提出日：{bill.submittedDate}（{bill.submittedBy}提出）</div>
        <div>付託委員会：{bill.committees.join("、")}</div>
        <div>議決日：{bill.decisionDate}</div>
        <div>
          議決結果：{bill.decisionResult}（{bill.decisionResultOfficialWording}）
        </div>
        <div>
          賛否：賛成{bill.vote.for}／反対{bill.vote.against}／投票総数
          {bill.vote.totalVoting}
        </div>
      </dl>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">概要</h2>
        <p className="mt-3 leading-relaxed">{bill.summary}</p>
      </section>
      <section className="mt-10">
        <h2 className="text-2xl font-bold">委員会での質疑</h2>
        <p className="mt-3 leading-relaxed">{bill.committeeNote}</p>
        <p className="mt-2 leading-relaxed">{bill.voteNote}</p>
      </section>
      <section className="mt-10">
        <h2 className="text-2xl font-bold">出典・関連リンク</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {bill.sources.map((s) => (
            <li key={s.url}>
              <a className="underline" href={s.url} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-10">
        <Link className="underline" href={routes.home()}>
          トップへ戻る
        </Link>
      </p>
    </Container>
  );
}
