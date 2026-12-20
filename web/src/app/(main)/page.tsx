import Link from "next/link";
import { BillCard, PrototypeBadge } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import {
  billFields,
  bills,
  billsOfSession,
  fieldsOfBill,
  formatDate,
  members,
  questionItems,
  questionsOfSession,
  sessions,
} from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

export default function Home() {
  const split = bills.filter((b) => b.is_split_vote);
  const latest = sessions[sessions.length - 1];
  const latestBills = billsOfSession(latest.key);
  // 注目の議案の選定基準: 最新の定例会で賛否が分かれた案件（全件）。
  // 恣意的な選定ではなく、会派間で意見が分かれたことが公式記録で分かる案件に限る。
  const featured = latestBills.filter((b) => b.is_split_vote);
  const archive = sessions[sessions.length - 2];
  const archiveBills = billsOfSession(archive.key);
  return (
    <Container className="pb-16 pt-6">
      <section className="relative h-[70vh] min-h-[440px] overflow-hidden rounded-3xl">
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
          <h1 className="mt-6 text-2xl font-bold leading-relaxed md:text-3xl">
            いま広島県議会で議論されていること
            <br />
            やさしい言葉で説明します
          </h1>
        </div>
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center" aria-hidden="true">
          <div className="h-[34px] w-[1px] bg-black" />
          <p className="mt-2 text-[10px] leading-[20px] text-black">Scroll</p>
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
      <form action={routes.search()} method="get" role="search" className="mt-6">
        <label htmlFor="top-search-input" className="text-base font-bold">
          案件・質問・議員を検索
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="top-search-input"
            name="q"
            type="search"
            placeholder="例：予算、窪田、港湾"
            className="min-h-12 w-full rounded-full border border-primary bg-white px-5 text-base leading-[1.7]"
          />
          <button
            type="submit"
            className="min-h-12 shrink-0 rounded-full bg-primary px-5 text-base font-bold text-primary-foreground"
          >
            探す
          </button>
        </div>
      </form>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">本日は</h2>
        <p className="mt-2 text-3xl font-bold">閉会中</p>
        <p className="mt-2 text-base leading-[1.75]">
          収録は{latest.name}（{formatDate(latest.start)}〜
          {formatDate(latest.end)}）までです。次の定例会の結果は、公式資料が出てから追加します。
        </p>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">注目の議案🔥</h2>
        <p className="mt-2 text-base leading-[1.75]">
          県民の暮らしへの影響が大きいものを中心に、運営者が選んだ議案です（{latest.name}で賛否が分かれた案件を全部載せています）。
        </p>
        <div className="mt-4 grid gap-4">
          {featured.map((b) => (
            <BillCard key={b.slug} bill={b} featured />
          ))}
        </div>
      </section>

      {billFields.map((field) => {
        const inLatest = latestBills.filter((b) =>
          fieldsOfBill(b).some((f) => f.key === field.key),
        );
        if (inLatest.length === 0) return null;
        return (
          <section key={field.key} className="mt-14">
            <h2 className="text-2xl font-bold">{field.label}</h2>
            <p className="mt-2 text-base leading-[1.75]">
              {field.description}
            </p>
            <div className="mt-4 grid gap-4">
              {inLatest.slice(0, 3).map((b) => (
                <BillCard key={b.slug} bill={b} />
              ))}
            </div>
            <p className="mt-3">
              <Link
                className="inline-flex min-h-11 items-center font-bold text-primary underline"
                href={routes.fieldBills(field.key)}
              >
                その他の{field.label}議案はこちら
              </Link>
            </p>
          </section>
        );
      })}

      <section className="mt-14">
        <h2 className="text-2xl font-bold">Archive</h2>
        <p className="mt-2 text-base leading-[1.75]">過去の定例会に上程された議案</p>
        <p className="mt-6 text-base font-bold">2026年</p>
        <h3 className="mt-1 text-xl font-bold">
          {archive.name}の議案{archiveBills.length}件
        </h3>
        <p className="mt-2 text-base leading-[1.75]">
          {formatDate(archive.start)}〜{formatDate(archive.end)}に実施された{archive.name}
        </p>
        <div className="mt-4 grid gap-4">
          {archiveBills.slice(0, 5).map((b) => (
            <BillCard key={b.slug} bill={b} variant="list" />
          ))}
        </div>
        <p className="mt-3">
          <Link
            className="inline-flex min-h-11 items-center font-bold text-primary underline"
            href={routes.sessionBills(archive.slug)}
          >
            もっと読む
          </Link>
        </p>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">過去の会期一覧</h2>
        <p className="mt-2 text-base leading-[1.75]">
          会期ごとの提出議案をまとめて見られます
        </p>
        <ul className="mt-4 grid gap-3">
          {[...sessions].reverse().map((s) => {
            const sb = billsOfSession(s.key);
            const sq = questionsOfSession(s.key);
            return (
              <li key={s.slug}>
                <Link
                  className="flex min-h-11 flex-wrap items-center gap-x-3 rounded-2xl border border-primary px-4 py-3 text-base font-bold text-primary"
                  href={routes.sessionBills(s.slug)}
                >
                  <span>{s.name}</span>
                  <span>
                    {s.start.replaceAll("-", ".")}〜{s.end.replaceAll("-", ".")}
                  </span>
                  <span>
                    {sb.length}件（質問{sq.length}項目）
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">みらい議会＠広島県とは</h2>
        <p className="mt-3 text-xl font-bold leading-relaxed">
          議会での議論を
          <br />
          できる限りわかりやすく
        </p>
        <p className="mt-3 text-base leading-[1.75]">
          みらい議会＠広島県は、広島県議会で今どんな議案が検討されているか、わかりやすく伝えるプラットフォームです。皆さまの意見を政治に届けることを目指して、継続的にアップデートしていきます。令和8年2月・6月・9月の3定例会について、案件{bills.length}件、代表・一般質問{questionItems.length}項目、議員{members.length}人を収録しています。
        </p>
        <p className="mt-3 text-base leading-[1.75]">
          このサイトは「チームみらい」開発の「みらい議会」をベースに作成しています。
        </p>
        <p className="mt-4 flex flex-wrap gap-3">
          <a className="inline-flex min-h-11 items-center rounded-full border border-primary px-4 font-bold text-primary" href="https://team-mir.ai/" target="_blank" rel="noreferrer">
            「チームみらい」について
          </a>
          <a className="inline-flex min-h-11 items-center rounded-full border border-primary px-4 font-bold text-primary" href="https://gikai.team-mir.ai/" target="_blank" rel="noreferrer">
            本家「みらい議会」を見に行く
          </a>
        </p>
        <p className="mt-4 text-base leading-[1.75]">
          このサイトは「チームみらい」の公式ではない、非公式のサイトです。ご意見や不具合等がございましたら党公式への連絡ではなく、開発者のまつき（運営：まつき）にご連絡お願いします。
        </p>
        <h3 className="mt-8 text-xl font-bold">掲載コンテンツについて</h3>
        <p className="mt-2 text-base leading-[1.75]">
          掲載されている議案情報は、広島県議会に上程された議案などの公開情報を基に、AIを活用しながら背景情報を整理したものです。出典は広島県議会の公式資料のみで、公表されていないものは「未公表」と明記し、答弁要旨は出典区分（正式会議録／県議会だより／本会議録画の字幕由来）を分けて表示します。賛否が分かれた案件は全{split.length}件で、票数は公式「議案等審議結果」の会派別賛否記号と会派人数からの算出値であることを案件ページに併記しています。同じ内容の静的版「
          <a className="font-bold text-primary underline" href="https://muse.ai/s/mirai-gikai-hiroshima-ken-wxs6qxaj5gxr3c/7nYk4EGmVToTSKY3oml80IMJR6FBZIJ3bX7rL_KyE8I" target="_blank" rel="noreferrer">
            みえるみらい＠広島県
          </a>
          」も並行して公開しています。
        </p>
        <h3 className="mt-8 text-xl font-bold">免責事項</h3>
        <p className="mt-2 text-base leading-[1.75]">
          本サイトで公開する情報は、可能な限り正確かつ最新の情報を反映するよう努めていますが、その正確性・完全性・即時性について保証するものではありません。また、AIチャットは不正確または誤解を招く回答を生成する可能性があります。正確な情報は、公式文書や一次資料をご確認ください。
        </p>
        <nav aria-label="県版の主要ページ" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {[
              { href: routes.search(), label: "🔍 検索" },
              { href: routes.questions(), label: "代表・一般質問" },
              { href: routes.members(), label: "議員名簿" },
              { href: routes.committees(), label: "委員会" },
              { href: routes.sources(), label: "出典" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-11 items-center rounded-full border border-primary px-4 text-base font-bold text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </Container>
  );
}
