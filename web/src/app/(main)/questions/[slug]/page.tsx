import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KureNav, kureMetadata, PrototypeBadge } from "@/components/kure";
import { KureQuestionRonten } from "@/components/kure-question-ronten";
import { Container } from "@/components/layouts/container";
import {
  formatDate,
  questionBySlug,
  questionItems,
  questionSourceLabel,
  resolveSources,
  sessionByKey,
} from "@/lib/data/kure";
import { relatedBillsOfQuestion } from "@/lib/data/kure-related-questions";
import { routes } from "@/lib/routes";

export function generateStaticParams() {
  return questionItems.map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const q = questionBySlug(slug);
  if (!q) return {};
  return kureMetadata(
    q.official_item_name,
    `${q.questioner_name}議員の質問「${q.official_item_name}」の問い・答え・論点です。出典区分：${questionSourceLabel[q.source_category] ?? q.source_category}。`,
    routes.questionDetail(q.slug)
  );
}

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const q = questionBySlug(slug);
  if (!q) notFound();
  const session = sessionByKey(q.session);
  const sources = resolveSources(q.source_keys);
  const related = relatedBillsOfQuestion(q);

  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <p className="mt-6 text-sm font-bold leading-relaxed text-primary-accent">
        {q.question_type === "representative" ? "代表質問" : "一般質問"}・
        {session?.name}・{formatDate(q.question_date)}・
        <Link
          href={`${routes.members()}#member-${q.questioner_name}` as Route}
          prefetch={false}
          className="underline decoration-primary-accent/40 underline-offset-4 hover:opacity-70"
        >
          {q.questioner_name}議員
        </Link>
        （{q.questioner_faction}・{q.questioner_constituency}）
      </p>
      <h1 className="mt-2 break-words text-3xl font-bold leading-snug">
        {q.official_item_name}
      </h1>
      <article className="mt-6 rounded-2xl border bg-white p-5">
        <p className="break-words text-base leading-[1.75]">
          <span className="font-bold">問い：</span>
          {q.question_short ?? q.question_summary}
        </p>
        <p className="mt-3 break-words text-base leading-[1.75]">
          <span className="font-bold">
            答え{q.answerer ? `（${q.answerer}）` : ""}：
          </span>
          {q.source_category === "unpublished"
            ? "答弁未公表です。議会だより第40号・会議録が出次第、答えを更新します。"
            : (q.answer_short ?? q.answer_summary)}
        </p>
        <KureQuestionRonten issuePoint={q.issue_short ?? q.issue_point} />
        {related.length > 0 ? (
          <p className="mt-4 text-base leading-[1.75]">
            <span className="font-bold">同じ主題の議案：</span>
            {related.map(({ bill, term }, i) => (
              <span key={bill.slug}>
                {i > 0 ? "、" : ""}
                <Link
                  href={routes.billDetail(bill.slug) as Route}
                  prefetch={false}
                  className="font-bold text-primary underline decoration-primary/40 underline-offset-4 hover:opacity-70"
                >
                  {bill.bill_number}「{bill.plain_title}」
                </Link>
                （主題の語「{term}」）
              </span>
            ))}
          </p>
        ) : null}
        <p className="mt-4 text-sm leading-relaxed">
          出典区分：
          {questionSourceLabel[q.source_category] ?? q.source_category}
          {q.source_note ? `／${q.source_note}` : ""}
        </p>
        <details className="mt-2" open>
          <summary className="flex min-h-11 cursor-pointer items-center font-bold text-primary">
            出典リンク
          </summary>
          {sources.length === 0 ? (
            <p className="leading-[1.7]">未公表</p>
          ) : (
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
          )}
        </details>
      </article>
      <p className="mt-6">
        <Link
          href={`${routes.questions()}?session=${q.session}#${q.slug}` as Route}
          prefetch={false}
          className="font-bold text-primary underline decoration-primary/40 underline-offset-4 hover:opacity-70"
        >
          {session?.name}の質問一覧に戻る
        </Link>
      </p>
      <KureNav current="questions" />
    </Container>
  );
}
