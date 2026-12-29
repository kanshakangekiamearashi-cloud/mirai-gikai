import { KenNav, PrototypeBadge, SourceList, kenMetadata } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import { sessions, sources } from "@/lib/data/hiroshima-ken";

export const metadata = kenMetadata(
  "出典",
  "みらい議会＠広島県の出典（県公式資料を中心とする195件）へのリンク一覧です。",
  "/sources",
);

export default function SourcesPage() {
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">出典</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        議案・質問の根拠は広島県議会の公式一次資料のみです。出典一覧（全
        {sources.length}
        件、同一URLの重複はありません）には、県財政課・監査委員など県公式の資料のほか、トップ写真（Wikimedia
        Commons）と広島県法規集（県公式サイトからリンクされる外部の例規検索）も含まれます。正確な内容は、必ず出典の公式資料で確認してください。公表されていないものは「未公表」と明記し、推測で埋めていません。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        最終確認日：2026年12月29日。請願・決議は令和8年2月・6月・9月の議案等審議結果に掲載がありませんでした。12月定例会の請願5件は12月21日に不採択となりました（議案カードにはせず、12月定例会の説明に明記しています）。陳情の個別内容、報告案件と議員提出議案の本文は公式サイトに掲載がありません（未公表）。12月の付託委員会と、報第20〜24号の本文・議決日・結果も未公表です。政務活動費・議長交際費・条例集・予算決算資料・請願陳情の手続きへの公式リンクも共通の出典に含めています。広島県法規集は県公式サイトからリンクされる外部の例規検索です。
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
