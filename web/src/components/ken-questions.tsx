"use client";

import type { Route } from "next";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  emptyQuestionFilter,
  type FilterableQuestion,
  filterQuestions,
  type QuestionAnswerFilter,
  type QuestionFilter,
} from "@/lib/data/hiroshima-ken-questions";
import { KenQuestionRonten } from "@/components/ken-question-ronten";
import { routes } from "@/lib/routes";

export type QuestionCard = {
  slug: string;
  questionType: string;
  dateLabel: string;
  questionerName: string;
  questionerKana: string | null;
  questionerFaction: string;
  questionerConstituency: string;
  officialItemName: string;
  questionSummary: string;
  answerSummary: string;
  questionEasy: string;
  answerEasy: string;
  questionHard: string;
  answerHard: string;
  sessionName: string;
  answerer: string | null;
  issuePoint: string | null;
  sourceCategory: string;
  sourceLabel: string;
  sourceNote: string | null;
  fieldKeys: string[];
  fieldLabels: string[];
  relatedBills: { slug: string; label: string; term: string }[];
  sources: { key: string; label: string; url: string }[];
};

const selectClass =
  "min-h-12 w-full rounded-full border border-primary/25 bg-white px-4 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]";


/** 詳しい表示で付ける出典区分の正式な説明。 */
const sourceCategoryDetail: Record<string, string> = {
  council_newsletter:
    "答弁要旨は、広島県議会が発行する県議会だよりに掲載された要旨を収録したものです。",
  plenary_recording:
    "答弁要旨は、本会議の公式録画の字幕をもとに要約したもので、正式会議録ではありません。正式会議録が公開されている定例会では、出典リンクから会議録でも確認できます。",
  formal_minutes:
    "答弁要旨は、正式会議録（議事録の閲覧と検索で公開されている公式記録）をもとに要約したものです。",
  unpublished:
    "この項目は質問の通告項目名だけを収録しており、答弁要旨は未公表のため未収録です。答弁内容は推測して記載していません。",
};

export function KenQuestions({
  items,
  fieldOptions,
  difficulty = "normal",
}: {
  items: QuestionCard[];
  fieldOptions: { key: string; label: string; count: number }[];
  difficulty?: "normal" | "hard";
}) {
  const hard = difficulty === "hard";
  const [filter, setFilter] = useState<QuestionFilter>(emptyQuestionFilter);

  const questioners = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of items) {
      counts.set(q.questionerName, (counts.get(q.questionerName) ?? 0) + 1);
    }
    return [...counts.entries()].map(([name, count]) => ({ name, count }));
  }, [items]);

  const noticeOnlyCount = useMemo(
    () => items.filter((q) => q.sourceCategory === "unpublished").length,
    [items]
  );

  const filtered = useMemo(
    () =>
      filterQuestions<QuestionCard & FilterableQuestion>(
        items.map((q) => ({
          ...q,
          official_item_name: q.officialItemName,
          questioner_name: q.questionerName,
          questioner_kana: q.questionerKana,
          questioner_faction: q.questionerFaction,
          questioner_constituency: q.questionerConstituency,
          question_type: q.questionType,
          source_category: q.sourceCategory,
          question_summary: `${q.questionSummary} ${q.questionEasy} ${q.questionHard}`,
          answer_summary: `${q.answerSummary} ${q.answerEasy} ${q.answerHard}`,
        })),
        filter
      ),
    [items, filter]
  );

  const isFiltering =
    filter.query !== "" ||
    filter.questioner !== "" ||
    filter.fieldKey !== "" ||
    filter.questionType !== "" ||
    filter.answer !== "";

  const update = (patch: Partial<QuestionFilter>) =>
    setFilter((prev) => ({ ...prev, ...patch }));

  return (
    <div>
      {hard ? (
        <p
          className="mt-6 rounded-2xl border border-primary/25 bg-white px-5 py-4 text-base font-bold leading-[1.75]"
          role="status"
        >
          詳しく表示中：質問と県の答えは、公式資料の具体を入れた詳しい内容で表示しています。出典区分の説明と公式資料へのリンクも付けています。わからない言葉は、長押しで選択するとAIに質問できます。
        </p>
      ) : (
        <p className="mt-6 rounded-2xl border border-primary/15 bg-white px-5 py-4 text-base leading-[1.75]">
          やさしい表示中：質問と県の答えを、平易な言葉で短く表示しています。上の「詳しく」をオンにすると、公式資料の具体を入れた詳しい内容に切り替わります。出典リンクはどちらの表示にも付けています。わからない言葉は、長押しで選択するとAIに質問できます。
        </p>
      )}
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="mt-6 rounded-3xl border border-primary/15 bg-white p-5 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
      >
        <label htmlFor="ken-question-query" className="text-base font-bold">
          この定例会の質問を探す
        </label>
        <input
          id="ken-question-query"
          type="search"
          value={filter.query}
          onChange={(e) => update({ query: e.target.value })}
          placeholder="例：カキ、かき、窪田、くぼた、宿泊税"
          className="mt-2 min-h-12 w-full rounded-full border border-primary bg-white px-5 text-base leading-[1.7]"
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ken-question-questioner"
              className="text-sm font-bold"
            >
              質問者で絞る
            </label>
            <select
              id="ken-question-questioner"
              value={filter.questioner}
              onChange={(e) => update({ questioner: e.target.value })}
              className={`${selectClass} mt-1`}
            >
              <option value="">すべての質問者</option>
              {questioners.map((q) => (
                <option key={q.name} value={q.name}>
                  {q.name}議員（{q.count}項目）
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ken-question-field" className="text-sm font-bold">
              分野で絞る
            </label>
            <select
              id="ken-question-field"
              value={filter.fieldKey}
              onChange={(e) => update({ fieldKey: e.target.value })}
              className={`${selectClass} mt-1`}
            >
              <option value="">すべての分野</option>
              {fieldOptions.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}（{f.count}項目）
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ken-question-type" className="text-sm font-bold">
              質問の種類で絞る
            </label>
            <select
              id="ken-question-type"
              value={filter.questionType}
              onChange={(e) => update({ questionType: e.target.value })}
              className={`${selectClass} mt-1`}
            >
              <option value="">代表質問・一般質問の両方</option>
              <option value="representative">代表質問だけ</option>
              <option value="general">一般質問だけ</option>
            </select>
          </div>
          <div>
            <label htmlFor="ken-question-answer" className="text-sm font-bold">
              答弁要旨の有無で絞る
            </label>
            <select
              id="ken-question-answer"
              value={filter.answer}
              onChange={(e) =>
                update({ answer: e.target.value as QuestionAnswerFilter })
              }
              className={`${selectClass} mt-1`}
            >
              <option value="">すべて</option>
              <option value="recorded">
                答弁要旨の収録あり（{items.length - noticeOnlyCount}項目）
              </option>
              <option value="notice-only">
                通告項目のみ・答弁要旨は未収録（{noticeOnlyCount}項目）
              </option>
            </select>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed">
          分野は項目名の語で付けた表示上の整理で、公式の分類ではありません。1項目が複数の分野に入ることがあります。
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-3 text-base leading-[1.7]">
          <span role="status">
            {filtered.length}項目を表示しています（この定例会の全
            {items.length}項目）
          </span>
          {isFiltering ? (
            <button
              type="button"
              onClick={() => setFilter(emptyQuestionFilter)}
              className="min-h-11 rounded-full border border-primary px-4 text-base font-bold text-primary"
            >
              絞り込みを消す
            </button>
          ) : null}
        </p>
      </form>

      {filtered.length === 0 ? (
        <p className="mt-8 text-base leading-[1.75]" role="status">
          条件に合う質問項目はありませんでした。言葉を短くするか、絞り込みを消して試してみてください。
        </p>
      ) : (
        <div className="mt-6 grid gap-4">
          {filtered.map((q) => (
            <article
              key={q.slug}
              id={q.slug}
              className="scroll-mt-32 rounded-2xl border bg-white p-5"
            >
              <p className="text-sm font-bold leading-relaxed text-primary-accent">
                {q.questionType === "representative"
                  ? "代表質問"
                  : "一般質問"}
                ・{q.dateLabel}・
                <Link
                  href={
                    `${routes.members()}#member-${q.questionerName}` as Route
                  }
                  prefetch={false}
                  className="underline decoration-primary-accent/40 underline-offset-4 hover:opacity-70"
                >
                  {q.questionerName}議員
                </Link>
                （{q.questionerFaction}・{q.questionerConstituency}）
                {hard ? (
                  <span className="mt-1 block text-sm font-normal leading-relaxed">
                    {q.sessionName}・{q.dateLabel}
                    {q.questionerKana
                      ? `・質問者ふりがな：${q.questionerKana}`
                      : ""}
                    {q.fieldLabels.length > 0
                      ? `・分野（表示上の整理）：${q.fieldLabels.join("、")}`
                      : ""}
                  </span>
                ) : null}
              </p>
              <h3 className="mt-2 break-words text-xl font-bold leading-[1.6]">
                {q.officialItemName}
              </h3>
              <p className="mt-3 break-words text-base leading-[1.75]">
                <span className="font-bold">
                  {hard ? "質問（詳しい内容）：" : "質問："}
                </span>
                {hard ? q.questionHard : q.questionEasy}
              </p>
              <p className="mt-3 break-words text-base leading-[1.75]">
                <span className="font-bold">
                  {hard
                    ? `県の答え（答弁要旨${q.answerer ? `・答弁者：${q.answerer}` : ""}）：`
                    : `県の答え${q.answerer ? `（${q.answerer}）` : ""}：`}
                </span>
                {hard ? q.answerHard : q.answerEasy}
              </p>
              <KenQuestionRonten issuePoint={q.issuePoint} />
              {hard && q.relatedBills.length > 0 ? (
                <p className="mt-4 text-base leading-[1.75]">
                  <span className="font-bold">同じ主題の議案：</span>
                  {q.relatedBills.map((b, i) => (
                    <span key={b.slug}>
                      {i > 0 ? "、" : ""}
                      <Link
                        href={routes.billDetail(b.slug) as Route}
                        prefetch={false}
                        className="font-bold text-primary underline decoration-primary/40 underline-offset-4 hover:opacity-70"
                      >
                        {b.label}
                      </Link>
                      （主題の語「{b.term}」）
                    </span>
                  ))}
                  <span className="mt-1 block text-sm leading-relaxed">
                    同じ定例会で同じ主題を扱った議案です。この質問がその議案への質疑とは限りません。
                  </span>
                </p>
              ) : null}
              <p className="mt-4 text-sm leading-relaxed">
                出典区分：{q.sourceLabel}
                {q.sourceNote ? `／${q.sourceNote}` : ""}
              </p>
              {hard && sourceCategoryDetail[q.sourceCategory] ? (
                <p className="mt-2 text-sm leading-relaxed">
                  出典区分の説明：{sourceCategoryDetail[q.sourceCategory]}
                </p>
              ) : null}
              {hard ? (
                <div className="mt-2">
                  <p className="flex min-h-11 items-center font-bold text-primary">
                    出典リンク（公式資料）
                  </p>
                  {q.sources.length === 0 ? (
                    <p className="leading-[1.7]">未公表</p>
                  ) : (
                    <ul className="list-disc space-y-2 pl-6 text-base leading-[1.7]">
                      {q.sources.map((s) => (
                        <li key={s.key}>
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
                </div>
              ) : (
                <details className="mt-2">
                  <summary className="flex min-h-11 cursor-pointer items-center font-bold text-primary">
                    出典リンク（公式資料）
                  </summary>
                  {q.sources.length === 0 ? (
                    <p className="leading-[1.7]">未公表</p>
                  ) : (
                    <ul className="list-disc space-y-2 pl-6 text-base leading-[1.7]">
                      {q.sources.map((s) => (
                        <li key={s.key}>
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
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
