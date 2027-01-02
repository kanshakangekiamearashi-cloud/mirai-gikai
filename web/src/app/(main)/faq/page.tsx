import type { Metadata } from "next";
import Link from "next/link";
import { PrototypeBadge } from "@/components/kure";
import { Container } from "@/components/layouts/container";
import {
  LegalPageLayout,
  LegalParagraph,
  LegalSectionTitle,
} from "@/components/layouts/legal-page-layout";
import { siteConfig } from "@/config/site.config";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: `よくあるご質問 | ${siteConfig.siteName}`,
  description: `${siteConfig.siteName}に関するよくあるご質問`,
};

type FaqItem = {
  question: string;
  answer: React.ReactNode;
};

const faqs: FaqItem[] = [
  {
    question: "何が収録されていますか？",
    answer:
      "令和8年3月・6月・9月・12月定例会の案件171件、代表質問・一般質問172項目（12月は37項目で、答弁要旨は未公表のため通告項目のみです）、議員32人、委員会8つ、出典355件を収録しています。議案・質問の根拠は呉市議会公式資料です。答弁要旨の出典区分は3つに分けています。確定記録（正式会議録・議会だより、9月46項目）、録画字幕由来（公式YouTube本会議録画の字幕によるもので公式記録ではなく、誤変換の可能性があります。3月・6月89項目）、答弁未公表（12月37項目、通告項目のみ）です。公表されていないものは「未公表」と明記し、推測で埋めていません。票数は公式の議員別賛否表を数えた計算値で、分母も明記しています。",
  },
  {
    question: `${siteConfig.siteName}とは何ですか？`,
    answer: (
      <>
        {siteConfig.siteDescription}
        。議案の情報収集や解説にAIを活用し、{siteConfig.residentTerm}
        の皆さまが議会の動向を把握しやすくすることを目的としています。
      </>
    ),
  },
  {
    question: "チームみらいの公式サービスですか？",
    answer: (
      <>
        いいえ、{siteConfig.siteName}
        はチームみらいの公式サービスではありません。「チームみらい」が開発・公開した「みらい議会」をベースに、有志が独自に運営している非公式サービスです。呉市議会・呉市の公式サイトでもありません。
        <br />
        ご意見・不具合等は、チームみらい公式ではなく、開発者（
        <a
          href={siteConfig.operator.contactUrl}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          {siteConfig.operator.name}
        </a>
        ）にご連絡ください。
      </>
    ),
  },
  {
    question: "議案の情報はどこから取得していますか？",
    answer: (
      <>
        <a
          href={siteConfig.councilBillsDetailUrl}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          {siteConfig.councilName}公式サイト
        </a>
        に公開されている情報をもとに掲載しています。最新情報や正確な内容については公式サイトをご確認ください。
      </>
    ),
  },
  {
    question: "AIによる解説・回答は正確ですか？",
    answer:
      "AIが生成する解説・回答は参考情報であり、正確性・完全性・最新性を保証するものではありません。重要な判断の際は必ず公式情報をご確認ください。",
  },
  {
    question: "個人情報はどのように扱われますか？",
    answer: (
      <>
        詳細は
        <Link href={routes.privacy()} className="underline underline-offset-2">
          プライバシーポリシー
        </Link>
        をご確認ください。AIチャットへの入力内容には個人情報を含めないようお願いします。
      </>
    ),
  },
  {
    question: "不具合や意見はどこに連絡すればいいですか？",
    answer: (
      <>
        開発者（
        <a
          href={siteConfig.operator.contactUrl}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          {siteConfig.operator.name}
        </a>
        ）までご連絡ください。なお、チームみらいの公式窓口への連絡はご遠慮ください。
      </>
    ),
  },
  {
    question: "AIチャットとの対話履歴はサーバー上に残りますか？",
    answer: (
      <>
        AIチャットとの対話内容（質問や回答の文章）は、サーバー上に保存していません。ページを離れると会話は消え、再訪時に復元されることもありません。
        例外として、収録データで答えられなかった質問については、質問文や個人を特定できる情報（接続元など）を含めず、「未収録の会期」「他自治体」といった分類と件数だけを記録します。これは、次に収録すべき範囲を決めるために使い、最大90日で自動的に削除されます。
        また、利用回数の制限のため、接続元の情報を短時間だけ保持します。
        なお、質問文は回答を生成するために Google の Gemini
        へ送信されます。Google 側での取り扱いは Google の規約に従います。
      </>
    ),
  },
  {
    question: "「注目の議案」はどのような基準で選ばれているのでしょうか？",
    answer: (
      <>
        直近の定例会（令和8年12月定例会）で賛否が分かれた議案を全件掲載しています。現在は議第141号・議第142号・議第143号・議第133号の4件です。票数は公式の議員別賛否表を数えた計算値です。
      </>
    ),
  },
  {
    question: "写真や議案カードの画像について教えてください",
    answer: (
      <>
        トップページのヒーロー写真と共有画像（OGP）に用いている呉港の写真は、redlegsfan21
        氏による Wikimedia Commons「
        <a
          href="https://commons.wikimedia.org/wiki/File:Kure_Port_(14054928336).jpg"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          File:Kure Port (14054928336).jpg
        </a>
        」（CC BY-SA
        2.0）です。議案カードの画像は、議案ごとの写真ではなく、分野ごとに共通のイメージ画像を使っています。画像は内容をイメージしやすくするためのもので、議案の対象そのものを写したものではありません。
      </>
    ),
  },
  {
    question: "ソースコードのライセンスを教えてください",
    answer: (
      <>
        本サービスのソースコードは AGPL-3.0（GNU Affero General Public License
        v3）で公開しています（
        <a
          href={siteConfig.sourceCodeUrl}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          ソースコード
        </a>
        ）。利用規約第3条は、同ライセンスにより認められた権利を妨げるものではありません。
      </>
    ),
  },
  {
    question: "ふりがな（ルビ）はどのようにふっているのですか？",
    answer: (
      <>
        ふりがな（ルビ）は、一般財団法人ルビ財団の「ルビフルボタン」というサービスを使用して、自動で表示しています。
        固有名詞などふりがなが不正確な箇所については、今後手動で正しいふりがなに変更していく予定です。
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <LegalPageLayout
      title="よくあるご質問"
      description={`${siteConfig.siteName}に関するよくあるご質問をまとめています。`}
      className="pt-24 md:pt-12"
    >
      <Container className="space-y-10">
        <PrototypeBadge />
        {faqs.map((faq) => (
          <section key={faq.question} className="space-y-3">
            <LegalSectionTitle>{faq.question}</LegalSectionTitle>
            <LegalParagraph>{faq.answer}</LegalParagraph>
          </section>
        ))}
      </Container>
    </LegalPageLayout>
  );
}
