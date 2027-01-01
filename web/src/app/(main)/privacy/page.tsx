import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import { PrototypeBadge } from "@/components/hiroshima-ken";
import {
  LegalList,
  LegalPageLayout,
  LegalParagraph,
  LegalSectionTitle,
} from "@/components/layouts/legal-page-layout";
import { siteConfig } from "@/config/site.config";

export const metadata: Metadata = {
  title: `プライバシーポリシー | ${siteConfig.siteName}`,
  description: `${siteConfig.siteName}のプライバシーポリシー`,
};

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      className="bg-transparent pt-24 md:pt-12"
      title="プライバシーポリシー"
      description={`${siteConfig.siteName}における個人情報の取り扱いについてご説明します。`}
    >
      <Container className="space-y-8">
        <PrototypeBadge />
        <p className="text-sm text-mirai-text-muted">
          最終更新日：2027年1月1日
        </p>
        <p className="text-sm text-mirai-text-muted">
          ※
          AIチャットは対話内容（質問や回答の文章）を保存しません。収録データで答えられなかった質問については、質問文や個人を特定できる情報を含めず、分類と件数だけを最大90日記録し、収録範囲の改善に使います。利用回数の制限のため、接続元の情報を短時間だけ保持します。質問文は回答生成のため
          Google の Gemini へ送信されます。Gemini
          の無料枠を利用しているため、送信された質問文と回答は Google
          の製品改善に利用され、人が確認する場合があります。個人情報は入力しないでください。
        </p>

        <section className="space-y-4">
          <LegalSectionTitle>1. 個人情報の定義</LegalSectionTitle>
          <LegalParagraph>
            個人情報とは、以下のような情報であって、特定の個人を識別することができるものを指します。
          </LegalParagraph>
          <LegalList
            items={[
              "氏名、年齢、性別、住所、電話番号、職業、メールアドレス",
              "個人ごとに割り当てられたIDやパスワード、その他識別可能な記号",
              "他の情報と容易に照合することができ、それにより特定の個人を識別できることとなるもの",
            ]}
          />
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>2. 個人情報の収集方法と使用範囲</LegalSectionTitle>
          <LegalParagraph>
            個人情報をご提供いただく際には、ユーザーの同意に基づいて行うことを原則とします。また、当組織は、以下に定める目的での利用を除き、個人情報を無断で利用することはありません。
          </LegalParagraph>
          <LegalList
            items={[
              "ユーザーが利用する当組織のサービス（以下「当組織サービス」といいます。）の運営およびそれに伴うユーザーとのやりとり・情報提供",
              "当組織サービスの安全な運営に必要な不正対策",
              "当組織サービスの改善・新規開発",
              // 政党が運営主体の場合のみ政策立案を利用目的に含める
              ...(siteConfig.managingParty ? ["当組織における政策立案"] : []),
              "当組織サービスに係る情報提供",
              "上記の各利用目的に必要な各種調査・分析",
              "「3. 第三者への情報提供について」に定める場合における第三者への開示・提供",
            ]}
          />
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>3. 第三者への情報提供について</LegalSectionTitle>
          <LegalParagraph>
            以下のいずれかに該当する場合を除き、個人情報を第三者に開示・提供することはありません。
          </LegalParagraph>
          <LegalList
            items={[
              "利用者本人の同意がある場合",
              "統計的なデータなど、個人を特定できない状態で提供する場合",
              "法令に基づく開示請求（裁判所・警察等）があった場合",
              "不正アクセスや規約違反など、緊急の対応が必要と判断された場合",
            ]}
          />
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>4. 安全管理措置</LegalSectionTitle>
          <LegalParagraph>
            個人情報の適切な管理を行うために、責任者を定め、厳正な管理体制を構築しています。AI処理に伴うデータ保管についても、最新のセキュリティ対策を講じます。
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>5. Cookie（クッキー）について</LegalSectionTitle>
          <LegalParagraph>
            当ウェブサイトでは、Google
            アナリティクスは使用していません。アクセス解析には、Cookieを使わない
            Cloudflare Web Analytics
            を使用しています。表示設定などの利便性向上のために、ブラウザの保存機能を使う場合があります。
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>6. 保管期間と廃棄</LegalSectionTitle>
          {/* 政治資金規正法は政党に適用される法令のため、政党運営時のみ言及する */}
          <LegalParagraph>
            {siteConfig.managingParty
              ? "取得した個人情報および対話ログは、法令（政治資金規正法等）に基づき必要な期間（原則7年間）保管した後、適切な方法で廃棄・削除します。"
              : "AIチャットの質問文と回答文は当サイトのサーバーに保存しません。答えられなかった質問の分類と件数は最大90日で削除します。利用回数の制限のために保持する接続元の情報は、制限の判定に必要な短時間だけ保持します。"}
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>7. 外部サービスへの送信</LegalSectionTitle>
          <LegalList
            items={[
              "AIチャット：質問文は回答生成のため Google の Gemini へ送信されます。無料枠のため、質問文と回答が Google の製品改善に利用され、人が確認する場合があります。個人情報は入力しないでください。",
              "ふりがな表示：ページの文章は、ふりがなを付けるために外部のふりがなサービス（ルビフル）へ送信される場合があります。送信されるのは公開ページの文章です。",
              "アクセス解析：訪問者数やページ表示数などを把握するため、Cloudflare Web Analytics へ閲覧に関する情報が送信されます。Cookieは使用しません。",
            ]}
          />
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>8. 改訂と通知</LegalSectionTitle>
          <LegalParagraph>
            本ポリシーは必要に応じて改訂されます。改訂内容はウェブサイトへの掲載をもって効力を生じるものとし、個別の通知は行いません。
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>9. お問い合わせ窓口</LegalSectionTitle>
          <LegalParagraph>
            個人情報の確認・修正・削除等のご相談は、下記までご連絡ください。
          </LegalParagraph>
          <LegalParagraph>お問い合わせ窓口</LegalParagraph>
          <LegalParagraph>
            {siteConfig.operator.name} 個人情報保護管理責任者
          </LegalParagraph>
          <LegalParagraph>
            <a
              href={siteConfig.operator.contactUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              {siteConfig.operator.contactUrl}
            </a>
          </LegalParagraph>
        </section>
      </Container>
    </LegalPageLayout>
  );
}
