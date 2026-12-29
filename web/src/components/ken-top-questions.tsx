import type { Route } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  formatDate,
  questionItems,
  questionSourceLabel,
  questionsOfSession,
  resolveSources,
  sessions,
} from "@/lib/data/hiroshima-ken";
import { KenQuestionRonten } from "@/components/ken-question-ronten";
import { pickTopQuestions } from "@/lib/data/hiroshima-ken-questions";
import { routes } from "@/lib/routes";

/**
 * トップページの代表・一般質問セクション。
 * 代表質問のある直近の定例会（令和8年9月定例会）から5件を、収録されている
 * 質問・答弁要旨の全文でカード表示し、続きは質問ページへつなぐ。
 * 12月定例会は代表質問がなく答弁要旨も未公表のため、対象は9月に固定する。
 * 選定は機械的な規則（pickTopQuestions）で、基準を画面にも明記する。
 */
export function KenTopQuestions() {
  const latest = sessions.find((s) => s.key === "sep");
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
          直近の代表質問（{latest.name}
          ）から、質問者ごとに順番に5件を掲載しています。12月定例会は代表質問がなく、答弁要旨も未公表のため、ここでは9月定例会分を掲載しています。全
          {questionItems.length}項目は「もっと読む」から見られます。論点は質問・答弁要旨をもとにした編集による整理です
        </p>
      </div>

      <div className="relative flex flex-col gap-4">
        {picked.map((q) => (
          <article
            key={q.slug}
            className="rounded-2xl border bg-white p-5"
          >
          <Link
            href={
              `${routes.questions()}?session=${latest.key}#${q.slug}` as Route
            }
            prefetch={false}
            className="block"
          >
            <p className="text-sm font-bold leading-relaxed text-primary-accent">
              {q.question_type === "representative"
                ? "代表質問"
                : "一般質問"}
              ・{formatDate(q.question_date)}・{q.questioner_name}議員（
              {q.questioner_faction}・{q.questioner_constituency}）
            </p>
            <h3 className="mt-2 break-words text-xl font-bold leading-[1.6]">
              {q.official_item_name}
            </h3>
            {q.question_summary ? (
              <p className="mt-3 break-words text-base leading-[1.75]">
                <span className="font-bold">質問：</span>
                {q.question_summary}
              </p>
            ) : null}
            <p className="mt-3 break-words text-base leading-[1.75]">
              <span className="font-bold">
                県の答え{q.answerer ? `（${q.answerer}）` : ""}：
              </span>
              {q.answer_summary}
            </p>
            <KenQuestionRonten issuePoint={q.issue_point} />
            <p className="mt-4 text-sm leading-relaxed">
              出典区分：
              {questionSourceLabel[q.source_category] ?? q.source_category}
              {q.source_note ? `／${q.source_note}` : ""}
            </p>
          </Link>
          <details className="mt-2">
            <summary className="flex min-h-11 cursor-pointer items-center font-bold text-primary">
              出典リンク（公式資料）
            </summary>
            {resolveSources(q.source_keys).length === 0 ? (
              <p className="leading-[1.7]">未公表</p>
            ) : (
              <ul className="list-disc space-y-2 pl-6 text-base leading-[1.7]">
                {resolveSources(q.source_keys).map((s) => (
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
        ))}

        {/* もっと読むリンク（議案カードと同じグラデーションオーバーレイ付き） */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[118px] bg-mirai-white-fade rounded-b-2xl">
          <div className="absolute inset-x-0 bottom-6 flex justify-center pointer-events-auto">
            <Button
              variant="outline"
              size="lg"
              asChild
              className="w-[214px] h-12 text-base font-bold border-mirai-text rounded-full hover:bg-gray-50 bg-white"
            >
              <Link href={routes.questions() as Route} prefetch={false}>
                もっと読む
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
