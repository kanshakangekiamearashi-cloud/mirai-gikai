import { LinkButton } from "@/components/top/link-button";
import { siteConfig } from "@/config/site.config";

export function BillDisclaimer() {
  return (
    <div className="space-y-4 pt-6 pb-12">
      {/* データの出典について */}
      <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-[0_2px_12px_rgba(11,60,93,0.07)]">
        <h3 className="flex items-center gap-2 text-base font-bold text-black">
          <span
            aria-hidden="true"
            className="h-5 w-1.5 rounded-full bg-primary-accent"
          />
          掲載コンテンツについて
        </h3>
        <p className="mt-2 text-sm leading-[1.8] text-mirai-text-note">
          掲載されている議案情報は、{siteConfig.councilName}
          の公式資料を根拠として（答弁要旨は確定記録／録画字幕由来／答弁未公表の3区分で表示）、AIを活用しながら背景情報を整理したものです。令和8年3月・6月・9月・12月定例会の案件171件、代表・一般質問172項目、議員32人を収録しています。12月の答弁要旨は未公表のため通告項目のみです。公表されていないものは「未公表」と明記して推測で埋めず、票数は公式の議員別賛否表を数えた計算値であることを明記しています。
        </p>
      </section>

      {/* 掲載コンテンツについての免責事項 */}
      <section className="rounded-3xl border border-primary/10 bg-white p-5 shadow-[0_2px_12px_rgba(11,60,93,0.07)]">
        <h3 className="flex items-center gap-2 text-base font-bold text-black">
          <span
            aria-hidden="true"
            className="h-5 w-1.5 rounded-full bg-primary"
          />
          免責事項
        </h3>
        <p className="mt-2 text-sm leading-[1.8] text-mirai-text-note">
          本サイトで公開する情報は、可能な限り正確かつ最新の情報を反映するよう努めていますが、その正確性・完全性・即時性について保証するものではありません。また、AIチャットは不正確または誤解を招く回答を生成する可能性があります。正確な情報は、公式文書や一次資料をご確認ください。
        </p>
      </section>

      <LinkButton
        href="/faq"
        icon={{
          src: "/icons/question-bubble.svg",
          alt: "note",
          width: 22,
          height: 22,
        }}
      >
        よくある質問
      </LinkButton>
    </div>
  );
}
