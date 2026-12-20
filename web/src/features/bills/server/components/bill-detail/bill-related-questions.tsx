import type { Route } from "next";
import Link from "next/link";
import { formatDate, questionSourceLabel } from "@/lib/data/hiroshima-ken";
import { relatedQuestionsOfBillSlug } from "@/lib/data/hiroshima-ken-related-questions";
import { routes } from "@/lib/routes";

/**
 * 「関連する代表・一般質問」セクション。
 * 同じ会期で、議案の主題の語が公式項目名に含まれる質問だけを出す
 * （紐付け規則は hiroshima-ken-related-questions.ts）。
 * 該当が無い議案では何も出さない。
 */
export function BillRelatedQuestions({ billSlug }: { billSlug: string }) {
  const related = relatedQuestionsOfBillSlug(billSlug);
  if (related.length === 0) return null;
  return (
    <section aria-labelledby="related-questions-heading" className="my-8">
      <h2 id="related-questions-heading" className="text-[22px] font-bold">
        関連する代表・一般質問
      </h2>
      <p className="mt-2 text-base leading-[1.75]">
        同じ定例会で、この議案と同じ主題を扱った代表質問・一般質問です。
        議案そのものへの質疑とは限りません。委員会での質疑は、上の本文の
        「委員会での質疑」にまとめています。
      </p>
      <div className="mt-4 grid gap-3">
        {related.map(({ question: q, term }) => (
          <article
            key={q.slug}
            className="rounded-2xl border border-primary/15 bg-white p-4 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
          >
            <p className="text-sm font-bold leading-relaxed text-primary-accent">
              {q.question_type === "representative" ? "代表質問" : "一般質問"}・
              {formatDate(q.question_date)}・{q.questioner_name}議員（
              {q.questioner_faction}・{q.questioner_constituency}）
            </p>
            <h3 className="mt-1 text-lg font-bold leading-[1.6]">
              <Link
                href={
                  `${routes.questions()}?session=${q.session}#${q.slug}` as Route
                }
                className="underline decoration-primary/40 underline-offset-4 hover:opacity-70"
              >
                {q.official_item_name}
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-relaxed">
              主題の語「{term}」が議案と公式項目名の両方に含まれています。
              出典区分：
              {questionSourceLabel[q.source_category] ?? q.source_category}
              {q.source_note ? `／${q.source_note}` : ""}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
