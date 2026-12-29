import type { Route } from "next";
import Link from "next/link";
import {
  KenNav,
  kenMetadata,
  PrototypeBadge,
} from "@/components/hiroshima-ken";
import { KenQuestions, type QuestionCard } from "@/components/ken-questions";
import { Container } from "@/components/layouts/container";
import {
  formatDate,
  questionItems,
  questionSourceLabel,
  questionsOfSession,
  resolveSources,
  sessions,
} from "@/lib/data/hiroshima-ken";
import {
  fieldsOfQuestion,
  questionFields,
} from "@/lib/data/hiroshima-ken-questions";
import { relatedBillsOfQuestion } from "@/lib/data/hiroshima-ken-related-questions";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { routes } from "@/lib/routes";

/**
 * 代表質問・一般質問。全334項目を1ページに出すとHTMLが大きくなるため、
 * 会期ごとに分けて表示する（初期表示は直近の定例会）。
 * 検索結果からのリンクは ?session=<会期キー>#<項目slug> で該当会期を開く。
 * 会期内では質問者・分野・種類・答弁要旨の有無とページ内検索で絞り込める。
 */
export const metadata = kenMetadata(
  "代表質問・一般質問",
  "令和8年2月・6月・9月・12月定例会の代表質問・一般質問334項目と、県の答えの要旨（出典区分つき）です。12月分は答弁要旨が未公表のため通告項目のみです。",
  "/questions"
);

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const { session: sessionKey } = await searchParams;
  const difficulty = await getDifficultyLevel();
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
      questionSummary: q.question_summary,
      answerSummary: q.answer_summary,
      questionEasy: q.question_summary_easy,
      answerEasy: q.answer_summary_easy,
      questionHard: q.question_summary_hard,
      answerHard: q.answer_summary_hard,
      sessionName: current.name,
      answerer: q.answerer,
      issuePoint: q.issue_point,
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
        令和8年2月・6月・9月・12月の4定例会で、全{questionItems.length}
        項目を収録しています。答弁要旨には出典区分を付けています。「本会議録画の字幕由来」は正式会議録ではありません。正式会議録は2月・6月・9月の3定例会で公開されており、各項目の出典リンクから「議事録の閲覧と検索」で確認できます（要旨は出典区分のとおりの根拠のままです）。9月は通告ベースで100項目を収録しています（県議会だより第85号掲載は75項目で、小項目2つ分を1枚にまとめていた7件は通告項目ごとに分け、通告のみの18項目は答弁要旨が未収録です）。12月は代表質問がなく、一般質問9人の通告83項目（大項目57）を収録しています。答弁要旨は未公表（県議会だより第86号は未発行）のため、83項目すべて通告項目のみで、答弁要旨は未収録です。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        項目名は県議会だよりの掲載名（通告のみの項目は通告項目名）で、並びは質問者ごとの掲載順です（発言順ではありません）。答弁者が示されていない項目は、出典資料で確認できていないものです。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        上の「詳しく」切り替えで、質問と県の答えの内容そのものが切り替わります。オフのときは平易な言葉で短く、オンのときは公式資料の具体を入れて詳しく表示します。公式資料への出典リンクは、どちらの表示にも付けています。
      </p>
      {invalidSession ? (
        <p
          className="mt-3 max-w-2xl text-base font-bold leading-[1.75]"
          role="status"
        >
          指定された定例会は収録していないため、直近の定例会を表示しています。
        </p>
      ) : null}
      <KenNav current="questions" />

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
        <KenQuestions items={cards} fieldOptions={fieldOptions} difficulty={difficulty} />
      </section>
    </Container>
  );
}
