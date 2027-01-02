import {
  KureNav,
  PrototypeBadge,
  SourceList,
  kureMetadata,
} from "@/components/kure";
import { Container } from "@/components/layouts/container";
import { sessions, sources } from "@/lib/data/kure";

export const metadata = kureMetadata(
  "出典",
  "みらい議会＠呉市の出典（呉市議会公式資料355件）へのリンク一覧です。",
  "/sources"
);

export default function SourcesPage() {
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">出典</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        議案・質問の根拠は呉市議会公式資料です。答弁要旨は、確定記録（正式会議録・議会だより）、録画字幕由来（公式記録ではなく誤変換の可能性あり）、答弁未公表の3区分で表示しています。出典一覧（全
        {sources.length}
        件）には、議案書・議案資料（説明資料）・新旧対照表、議案及び審議結果、一般質問項目、議員別賛否、議会だより、会議録、本会議録画、議員名簿、委員会資料、予算・決算資料、監査意見書、政務活動費、議長交際費、条例集（例規集）が含まれます。正確な内容は、必ず出典の公式資料で確認してください。公表されていないものは「未公表」と明記し、推測で埋めていません。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        最終確認日：2027年1月2日。12月定例会の答弁要旨は、議会だより第40号・会議録とも未公表のため通告項目のみです。9月の決算認定20件は、公式議案一覧の結果欄は空欄ですが、議会だより第39号で本会議において賛成多数により認定されたことが確認できたため「認定」として収録しています（議決日は会議録で未確認）。会議録検索システムは2027年1月4日までメンテナンス中のため、3月・6月の会議録個別URLは未確認です。確認できない項目は未確認として明記しています。
      </p>
      <KureNav current="sources" />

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
