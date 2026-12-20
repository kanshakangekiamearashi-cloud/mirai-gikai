import Link from "next/link";
import { BillCard, KenNav, PrototypeBadge } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import {
  bills,
  billsOfSession,
  formatDate,
  members,
  questionItems,
  questionsOfSession,
  sessions,
} from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

export default function Home() {
  const split = bills.filter((b) => b.is_split_vote);
  return (
    <Container className="pb-16 pt-6">
      <section className="relative overflow-hidden rounded-3xl">
        {/* 写真: Wikimedia Commons「File:厳島神社その2満潮 - panoramio.jpg」CC BY-SA 3.0（静的版みえるみらい＠広島県と同画像） */}
        {/* biome-ignore lint/performance/noImgElement: 外部ホストの写真をそのまま使う */}
        <img
          src="https://commons.wikimedia.org/wiki/Special:FilePath/%E5%8E%B3%E5%B3%B6%E7%A5%9E%E7%A4%BE%E3%81%9D%E3%81%AE2%E6%BA%80%E6%BD%AE_-_panoramio.jpg?width=1600"
          alt="厳島神社の大鳥居と瀬戸内海"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-white/70" aria-hidden="true" />
        <div className="relative px-6 py-10 md:px-10 md:py-14">
          <PrototypeBadge />
          <h1 className="mt-6 text-3xl font-bold leading-snug md:text-4xl">
            いま広島県議会で議論されていること
            <br />
            やさしい言葉で説明します
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-[1.75]">
            令和8年2月・6月・9月の3定例会について、案件{bills.length}
            件、代表・一般質問
            {questionItems.length}項目、議員{members.length}
            人を収録しています。出典は広島県議会の公式資料のみで、公表されていないものは「未公表」と明記し、推測で埋めていません。
          </p>
        </div>
      </section>
      <p className="mt-2 text-sm leading-relaxed">
        写真：
        <a
          className="underline"
          href="https://commons.wikimedia.org/wiki/File:%E5%8E%B3%E5%B3%B6%E7%A5%9E%E7%A4%BE%E3%81%9D%E3%81%AE2%E6%BA%80%E6%BD%AE_-_panoramio.jpg"
          target="_blank"
          rel="noreferrer"
        >
          Wikimedia Commons「File:厳島神社その2満潮 - panoramio.jpg」
        </a>
        、ライセンス：CC BY-SA 3.0
      </p>
      <KenNav />

      {[...sessions].reverse().map((s) => {
        const sb = billsOfSession(s.key);
        const sq = questionsOfSession(s.key);
        const sSplit = sb.filter((b) => b.is_split_vote).length;
        return (
          <section key={s.slug} className="mt-14">
            <h2 className="text-2xl font-bold">{s.name}</h2>
            <p className="mt-2 text-base leading-[1.75]">
              会期 {formatDate(s.start)}〜{formatDate(s.end)}／案件{sb.length}
              件（賛否が分かれた{sSplit}件）／質問{sq.length}項目（
              {s.basis}）
            </p>
            <p className="mt-3">
              <Link
                className="inline-flex min-h-11 items-center font-bold text-primary underline"
                href={routes.sessionBills(s.slug)}
              >
                {s.name}の案件一覧を見る
              </Link>
            </p>
            <div className="mt-4 grid gap-4">
              {sb
                .filter((b) => b.is_split_vote)
                .slice(0, 3)
                .map((b) => (
                  <BillCard key={b.slug} bill={b} />
                ))}
            </div>
          </section>
        );
      })}

      <p className="mt-14 text-base leading-[1.75]">
        賛否が分かれた案件は全{split.length}
        件です。票数は公式「議案等審議結果」の会派別賛否記号と会派人数からの算出値で、案件ページにその旨を併記しています。右下の「収録データから探す案内」で、収録の中だけを探して質問できます。運営：まつき
      </p>
    </Container>
  );
}
