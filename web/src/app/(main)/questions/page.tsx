import type { Route } from "next";
import Link from "next/link";
import { KureNav, kureMetadata, PrototypeBadge } from "@/components/kure";
import { KureQuestions, type QuestionCard } from "@/components/kure-questions";
import { Container } from "@/components/layouts/container";
import {
  formatDate,
  questionItems,
  questionSourceLabel,
  questionsOfSession,
  resolveSources,
  sessions,
} from "@/lib/data/kure";
import { fieldsOfQuestion, questionFields } from "@/lib/data/kure-questions";
import { relatedBillsOfQuestion } from "@/lib/data/kure-related-questions";
import { routes } from "@/lib/routes";

/**
 * 代表質問・一般質問。全172項目を1ページに出すとHTMLが大きくなるため、
 * 会期ごとに分けて表示する（初期表示は直近の定例会）。
 * 検索結果からのリンクは ?session=<会期キー>#<項目slug> で該当会期を開く。
 * 会期内では質問者・分野・種類・答弁要旨の有無とページ内検索で絞り込める。
 */
export const metadata = kureMetadata(
  "代表質問・一般質問",
  "令和8年3月・6月・9月・12月定例会の代表質問・一般質問172項目と、市の答えの要旨（出典区分つき）です。12月分は答弁要旨が未公表のため通告項目のみです。",
  "/questions"
);

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const { session: sessionKey } = await searchParams;
  const ordered = [...sessions].reverse();
  const current = ordered.find((s) => s.key === sessionKey) ?? ordered[0];
  const list = questionsOfSession(current.key);
  const invalidSession =
    sessionKey !== undefined && !ordered.some((s) => s.key === sessionKey);

  const cards: QuestionCard[] = list.map((q) => {
    const fields = fieldsOfQuestion(q);
    const sources = resolveSources(q.source_keys);
    const labelCounts = new Map<string, number>();
    for (const s of sources) {
      labelCounts.set(s.label, (labelCounts.get(s.label) ?? 0) + 1);
    }
    return {
      slug: q.slug,
      questionType: q.question_type,
      dateLabel: formatDate(q.question_date),
      questionerName: q.questioner_name,
      questionerKana: q.questioner_kana,
      questionerFaction: q.questioner_faction,
      questionerConstituency: q.questioner_constituency,
      officialItemName: q.official_item_name,
      questionSummary: q.question_short ?? q.question_summary,
      answerSummary: q.answer_short ?? q.answer_summary,
      answerer: q.answerer,
      issuePoint: q.issue_short ?? q.issue_point,
      sourceCategory: q.source_category,
      sourceLabel: questionSourceLabel[q.source_category] ?? q.source_category,
      sourceNote: q.source_note,
      fieldKeys: fields.map((f) => f.key),
      fieldLabels: fields.map((f) => f.label),
      relatedBills: relatedBillsOfQuestion(q).map(({ bill, term }) => ({
        slug: bill.slug,
        label: `${bill.bill_number}「${bill.plain_title}」`,
        term,
      })),
      sources: sources.map((s) => ({
        key: s.source_key,
        label:
          (labelCounts.get(s.label) ?? 0) < 2
            ? s.label
            : s.url.toLowerCase().endsWith(".pdf")
              ? `${s.label}（PDF）`
              : `${s.label}（公式ページ）`,
        url: s.url,
      })),
    };
  });

  const fieldOptions = questionFields
    .map((f) => ({
      key: f.key,
      label: f.label,
      count: cards.filter((c) => c.fieldKeys.includes(f.key)).length,
    }))
    .filter((f) => f.count > 0);

  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">
        代表質問・一般質問
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        令和8年3月・6月・9月・12月の4定例会で、全{questionItems.length}
        項目を収録しています。答弁要旨の出典区分は3つです。確定記録は正式会議録・議会だよりによるもの（9月46項目）。録画字幕由来は公式YouTube本会議録画の字幕によるもので、公式記録ではなく誤変換の可能性があります（3月・6月89項目）。答弁未公表は、議会だより第40号・会議録とも未公表のため通告項目のみのもの（12月37項目）です。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        項目名は公式の通告項目名で、並びは質問者ごとの掲載順です。答弁者が示されていない項目は、出典資料で確認できていないものです。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        わからない言葉は、長押しで選択するとAIに質問できます。
      </p>
      {invalidSession ? (
        <p
          className="mt-3 max-w-2xl text-base font-bold leading-[1.75]"
          role="status"
        >
          指定された定例会は収録していないため、直近の定例会を表示しています。
        </p>
      ) : null}
      <KureNav current="questions" />

      {/* 会期の切り替え（1会期分だけ描画してページを軽くする） */}
      <nav aria-label="定例会の切り替え" className="mt-10">
        <ul className="flex flex-wrap gap-2">
          {ordered.map((s) => {
            const count = questionsOfSession(s.key).length;
            const active = s.key === current.key;
            return (
              <li key={s.slug}>
                <Link
                  href={`${routes.questions()}?session=${s.key}` as Route}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-full border px-4 text-base font-bold ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-primary bg-white text-primary"
                  }`}
                >
                  {s.name}（{count}項目）
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">質問項目（{list.length}項目）</h2>
        <p className="mt-2 text-base leading-[1.75]">{current.basis}</p>
        {current.key === "dec" ? (
          <p className="mt-4 rounded-2xl border bg-white p-5 text-base font-bold leading-[1.75]">
            12月定例会は答弁未公表です。議会だより第40号・会議録が出次第、答えを更新します。各項目の「答え」は短く表示しています。
          </p>
        ) : null}
        <KureQuestions items={cards} fieldOptions={fieldOptions} />
      </section>
    </Container>
  );
}
