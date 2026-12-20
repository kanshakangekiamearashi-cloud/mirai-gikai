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
      <KenNav />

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
