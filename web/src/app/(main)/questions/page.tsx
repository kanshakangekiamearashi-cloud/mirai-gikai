import { KenNav, PrototypeBadge, SourceList } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import {
  formatDate,
  questionItems,
  questionSourceLabel,
  questionsOfSession,
  resolveSources,
  sessions,
} from "@/lib/data/hiroshima-ken";

export default function QuestionsPage() {
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">
        代表質問・一般質問
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        令和8年2月・6月・9月の3定例会で、全{questionItems.length}
        項目を収録しています。答弁要旨には出典区分を付けています。「本会議録画の字幕由来」は正式会議録ではありません。正式会議録は3定例会とも公開されており、各項目の出典リンクから「議事録の閲覧と検索」で確認できます（要旨は出典区分のとおりの根拠のままです）。9月の75項目は県議会だより第85号掲載項目数です（通告ベースでは100項目）。
      </p>
      <KenNav />

      {[...sessions].reverse().map((s) => {
        const list = questionsOfSession(s.key);
        return (
          <section key={s.slug} className="mt-14">
            <h2 className="text-2xl font-bold">
              {s.name}（{list.length}項目）
            </h2>
            <p className="mt-2 text-base leading-[1.75]">{s.basis}</p>
            <div className="mt-6 grid gap-4">
              {list.map((q) => (
                <article
                  key={q.slug}
                  id={q.slug}
                  className="rounded-2xl border bg-white p-5"
                >
                  <p className="text-sm font-bold leading-relaxed text-primary-accent">
                    {q.question_type === "representative"
                      ? "代表質問"
                      : "一般質問"}
                    ・{formatDate(q.question_date)}・{q.questioner_name}議員（
                    {q.questioner_faction}・{q.questioner_constituency}）
                  </p>
                  <h3 className="mt-2 text-xl font-bold leading-[1.6]">
                    {q.official_item_name}
                  </h3>
                  <p className="mt-3 text-base leading-[1.75]">
                    <span className="font-bold">質問：</span>
                    {q.question_summary}
                  </p>
                  <p className="mt-3 text-base leading-[1.75]">
                    <span className="font-bold">
                      県の答え{q.answerer ? `（${q.answerer}）` : ""}：
                    </span>
                    {q.answer_summary}
                  </p>
                  {q.issue_point ? (
                    <p className="mt-3 text-base leading-[1.75]">
                      <span className="font-bold">論点：</span>
                      {q.issue_point}
                    </p>
                  ) : null}
                  <p className="mt-4 text-sm leading-relaxed">
                    出典区分：
                    {questionSourceLabel[q.source_category] ??
                      q.source_category}
                    {q.source_note ? `／${q.source_note}` : ""}
                  </p>
                  <details className="mt-2">
                    <summary className="flex min-h-11 cursor-pointer items-center font-bold text-primary">
                      出典リンク
                    </summary>
                    <SourceList sources={resolveSources(q.source_keys)} />
                  </details>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </Container>
  );
}
