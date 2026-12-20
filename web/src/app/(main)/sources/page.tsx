import { KenNav, PrototypeBadge, SourceList, kenMetadata } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import type { Route } from "next";
import Link from "next/link";
import { sessions, sources } from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

export const metadata = kenMetadata(
  "出典",
  "みらい議会＠広島県の出典である広島県議会の公式一次資料へのリンク一覧です。",
  "/sources",
);

export default function SourcesPage() {
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">出典</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        このサイトの出典は広島県議会の公式一次資料のみです（全
        {sources.length}
        件、同一URLの重複はありません）。正確な内容は、必ず出典の公式資料で確認してください。公表されていないものは「未公表」と明記し、推測で埋めていません。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        最終確認日：2026年12月21日。請願・決議は令和8年2月・6月・9月の議案等審議結果に掲載がなく、陳情の個別内容、報告案件と議員提出議案の本文は公式サイトに掲載がありません（未公表）。政務活動費・議長交際費・条例集・予算決算資料・請願陳情の手続きへの公式リンクも共通の出典に含めています。広島県法規集は県公式サイトからリンクされる外部の例規検索です。
      </p>
      <p className="mt-4">
        <Link
          href={routes.corrections() as Route}
          className="inline-flex min-h-12 items-center rounded-full border border-primary/25 bg-white px-5 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
        >
          修正履歴を見る
        </Link>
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
          <h2 className="text-2xl font-bold">
            共通の出典（{sources.filter((x) => !x.session).length}件）
          </h2>
          <div className="mt-4">
            <SourceList sources={sources.filter((x) => !x.session)} />
          </div>
        </section>
      ) : null}
    </Container>
  );
}
