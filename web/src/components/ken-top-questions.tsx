import type { Route } from "next";
import Link from "next/link";
import {
  formatDate,
  questionItems,
  questionSourceLabel,
  questionsOfSession,
  sessions,
} from "@/lib/data/hiroshima-ken";
import { KenQuestionRonten } from "@/components/ken-question-ronten";
import { pickTopQuestions } from "@/lib/data/hiroshima-ken-questions";
import { routes } from "@/lib/routes";

/**
 * トップページの代表・一般質問セクション。
 * 直近の定例会から5件を、収録されている質問・答弁要旨の全文でカード表示し、続きは質問ページへつなぐ。
 * 選定は機械的な規則（pickTopQuestions）で、基準を画面にも明記する。
 */
export function KenTopQuestions() {
  const latest = [...sessions].reverse()[0];
  if (!latest) return null;
  const picked = pickTopQuestions(questionsOfSession(latest.key), 5);
  if (picked.length === 0) return null;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[22px] font-bold leading-[1.48] text-[#1F2937]">
          代表・一般質問
        </h2>
        <p className="text-xs font-medium leading-[1.67] text-mirai-text-secondary">
          直近の定例会（{latest.name}
          ）の代表質問から、質問者ごとに順番に5件を掲載しています。全
          {questionItems.length}項目は「もっと読む」から見られます。論点は質問・答弁要旨をもとにした編集による整理です
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {picked.map((q) => (
          <Link
            key={q.slug}
            href={
              `${routes.questions()}?session=${latest.key}#${q.slug}` as Route
            }
            prefetch={false}
            className="block rounded-2xl border bg-white p-5 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
          >
            <p className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">
                {q.question_type === "representative"
                  ? "代表質問"
                  : "一般質問"}
              </span>
              <span className="inline-block rounded-full border border-primary/25 bg-white px-3 py-1 text-sm font-bold text-primary">
                {questionSourceLabel[q.source_category] ?? q.source_category}
              </span>
            </p>
            <h3 className="mt-3 break-words text-xl font-bold leading-[1.6]">
              {q.official_item_name}
            </h3>
            <p className="mt-2 text-sm font-bold leading-relaxed text-primary-accent">
              {latest.name}・{formatDate(q.question_date)}・{q.questioner_name}
              議員（{q.questioner_faction}・{q.questioner_constituency}）
            </p>
            <KenQuestionRonten issuePoint={q.issue_point} />
            {q.question_summary ? (
              <p className="mt-4 break-words text-base leading-[1.85]">
                <span className="font-bold">質問：</span>
                {q.question_summary}
              </p>
            ) : null}
            <p className="mt-3 break-words text-base leading-[1.85]">
              <span className="font-bold">
                県の答え{q.answerer ? `（${q.answerer}）` : ""}：
              </span>
              {q.answer_summary}
            </p>
          </Link>
        ))}
      </div>

      <div className="flex justify-center">
        <Link
          href={routes.questions() as Route}
          prefetch={false}
          className="flex min-h-14 w-full max-w-md items-center justify-center rounded-full border-2 border-[#1F2937] bg-white px-8 text-lg font-bold text-[#1F2937]"
        >
          もっと読む
        </Link>
      </div>
    </section>
  );
}
