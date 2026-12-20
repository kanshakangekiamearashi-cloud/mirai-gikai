import { KenNav, PrototypeBadge, SourceList } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import { sessions, sources } from "@/lib/data/hiroshima-ken";

export default function SourcesPage() {
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">出典</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        このサイトの出典は広島県議会の公式資料のみです（全{sources.length}
        件）。正確な内容は、必ず出典の公式資料で確認してください。公表されていないものは「未公表」と明記し、推測で埋めていません。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        最終確認日：2026年12月21日（一次資料の充実日）。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        2026年12月21日に一次資料を充実しました。意見書本文、会期日程と委員会開催日程、予算説明書と補正予算案の概要、決算審査意見書、常任委員会概要、正式会議録（議事録の閲覧と検索）へのリンクを追加しています。請願・決議は令和8年2月・6月・9月の議案等審議結果に掲載がなく、陳情の個別内容、報告案件と議員提出議案の本文は公式サイトに掲載がありません（未公表）。
      </p>
      <KenNav current="sources" />

      {[...sessions].reverse().map((s) => {
        const list = sources.filter((x) => x.session === s.key);
        return (
          <section key={s.slug} className="mt-12">
            <h2 className="text-2xl font-bold">
              {s.name}（{list.length}件）
            </h2>
            {s.source_note ? (
              <p className="mt-3 text-base leading-[1.75]">{s.source_note}</p>
            ) : null}
            <div className="mt-4">
              <SourceList sources={list} />
            </div>
          </section>
        );
      })}

      {sources.some((x) => !x.session) ? (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">共通の出典</h2>
          <div className="mt-4">
            <SourceList sources={sources.filter((x) => !x.session)} />
          </div>
        </section>
      ) : null}
    </Container>
  );
}
