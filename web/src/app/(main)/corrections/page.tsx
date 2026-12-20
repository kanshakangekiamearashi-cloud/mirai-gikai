import type { Route } from "next";
import Link from "next/link";
import { KenNav, PrototypeBadge, kenMetadata } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import {
  bills,
  formatDate,
  generatedAt,
  members,
  questionItems,
  sources,
} from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

/**
 * 修正履歴。公式一次資料との照合で分かった誤り・欠落と、その修正だけを
 * 日付順に載せる。記録にないことは書かない。未確認のものは未確認のまま残す。
 */
export const metadata = kenMetadata(
  "修正履歴",
  "みらい議会＠広島県が公式一次資料と照合して直した内容の記録です。",
  "/corrections"
);

const entries: { date: string; title: string; items: string[] }[] = [
  {
    date: "2026年12月21日",
    title: "全件ファクトチェックと修正",
    items: [
      "議案122件・質問・議員63人を公式一次資料と照合し、本文の誤り約24件を修正しました（例：債権者名「アーバンビュー平和公園管理組合」、交付金名の「騰」の脱落、学校職員定数、請負金額・請負者名、施行日の補完、委員会質疑の帰属の是正）。",
      "議員名簿で未確認だった19人のふりがな・期数・特別委員会・公式プロフィールを公式プロフィールで確認し、63人全員分になりました。",
      "出典の同一URL重複4件を統合し、出典は149件から145件になりました（その後の追加で現在は171件です）。",
      "資料不足の表示は35件から19件に減りました。残りは公式資料で確認できないため、推測で埋めず未公表・未収録のまま表示しています。",
    ],
  },
  {
    date: "2026年12月21日",
    title: "委員会質疑の反映",
    items: [
      "常任委員会・予算特別委員会・決算特別委員会の公式概要ページと県議会だより「常任委員会の動き」をもとに、議案詳細88件の「委員会での質疑」を更新しました。",
      "公式概要には質問者名・答弁内容の掲載がないため、その旨を明記しています。正式会議録は本文を転記せず案内のみとし、録画は公式記録ではない旨を付けています。",
    ],
  },
  {
    date: "2026年12月21日",
    title: "9月定例会の質問と出典の追加",
    items: [
      "9月定例会の質問を、県議会だより第85号掲載の75項目から、公式「質問者別質問事項」の通告項目100項目に広げました（全体226項目から251項目）。うち18項目は答弁要旨が未収録のため「通告項目のみ」と明記しています。",
      "政務活動費・議長交際費・条例集・予算決算資料・請願陳情の手続きなど公式出典26件を追加し、出典は145件から171件になりました。請願・陳情の結果は新規公開がなかったため、未公表のままです。",
    ],
  },
  {
    date: "2026年12月21日",
    title: "表示と案内の修正",
    items: [
      "AIチャットで「県第6号」が「県第64号」に前方一致し、別の会期の出典が付く不具合を修正しました。同名の別議案の出典を件名一致だけで拾わないようにもしています。",
      "議案詳細に「関連する代表・一般質問」（18議案・25件）、RSS（議決結果）、詳しい版のURL（/bills/議案/detailed）を追加しました。附帯決議はデータが0件のため表示していません。",
      "「詳しく」をONにしたまま議案カードを押すと、やさしい版が開いてトグルがOFF表示になる不具合を修正し、カードのリンク先がトグル状態に追随するようにしました。",
      "各議案詳細の上部に最終確認日と公式出典への直接リンクを表示し、この修正履歴ページを新設しました。",
    ],
  },
];

export default function CorrectionsPage() {
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">修正履歴</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        このサイトは広島県議会の公式一次資料のみを出典にしています。照合で誤りや欠落が分かったときは直し、その内容をここに残します。公式資料で確認できないものは推測で埋めず、「未公表」「未収録」と明記したままにします。
      </p>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        現在の収録は議案{bills.length}件、代表・一般質問{questionItems.length}
        項目、議員{members.length}人、出典{sources.length}件で、最終確認日は
        {formatDate(generatedAt)}です。令和8年12月定例会はまだ収録していません。
      </p>
      <p className="mt-4">
        <Link
          href={routes.sources() as Route}
          className="inline-flex min-h-12 items-center rounded-full border border-primary/25 bg-white px-5 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
        >
          出典の一覧を見る
        </Link>
      </p>
      <KenNav current="sources" />

      {entries.map((entry) => (
        <section
          key={entry.title}
          className="mt-10 rounded-3xl border border-primary/15 bg-white p-5 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
        >
          <p className="text-sm font-bold text-primary-accent">{entry.date}</p>
          <h2 className="mt-1 text-2xl font-bold leading-[1.6]">
            {entry.title}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-[1.75]">
            {entry.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="text-2xl font-bold leading-[1.6]">まだ確認できていないこと</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-base leading-[1.75]">
          <li>
            録画字幕由来・正式会議録由来の答弁要旨は、項目ごとの本文照合までは行っていません。出典区分は各質問に表示しています。
          </li>
          <li>
            委員会録画の字幕の有無は未確認のため、字幕由来の委員会質疑要旨は作っていません。
          </li>
          <li>
            答弁者が空欄の項目など、公式資料で対応付けを確認できないものは空欄・未確認のまま表示しています。
          </li>
        </ul>
      </section>
    </Container>
  );
}
