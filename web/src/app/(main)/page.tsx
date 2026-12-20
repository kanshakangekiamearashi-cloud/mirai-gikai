import Link from "next/link";
import { Container } from "@/components/layouts/container";
import {
  prototypeBill,
  prototypeQuestion,
  prototypeSession,
} from "@/lib/data/prototype-sample";
import { routes } from "@/lib/routes";

export default function Home() {
  return (
    <Container className="py-24">
      <p className="inline-block rounded-full bg-primary px-4 py-1 text-sm font-bold text-primary-foreground">
        試作版（Cloudflare移行の検証中）
      </p>
      <h1 className="mt-6 text-3xl font-bold leading-snug md:text-4xl">
        いま広島県議会で議論されていること
        <br />
        やさしい言葉で説明します
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed">
        これは土台の試作です。{prototypeSession.name}（
        {prototypeSession.periodStart}〜{prototypeSession.periodEnd}
        ）の見本として、議案1件と代表質問1件だけを収録しています。全データの移行は試作の判定後に行います。
      </p>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">議案の見本</h2>
        <Link
          href={routes.billDetail(prototypeBill.id)}
          className="mt-4 block rounded-2xl border border-primary-accent bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-bold text-primary-accent">
            {prototypeBill.billNumber}・{prototypeBill.decisionResult}（賛成
            {prototypeBill.vote.for}／反対{prototypeBill.vote.against}／投票総数
            {prototypeBill.vote.totalVoting}）
          </p>
          <p className="mt-2 text-xl font-bold">{prototypeBill.plainTitle}</p>
          <p className="mt-2 line-clamp-3 leading-relaxed">
            {prototypeBill.summary}
          </p>
        </Link>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">代表質問・一般質問の見本</h2>
        <Link
          href={routes.questions()}
          className="mt-4 block rounded-2xl border border-primary-accent bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-bold text-primary-accent">
            {prototypeQuestion.category}・{prototypeQuestion.questioner}議員（
            {prototypeQuestion.faction}）
          </p>
          <p className="mt-2 text-xl font-bold">
            {prototypeQuestion.officialItemName}
          </p>
          <p className="mt-2 line-clamp-3 leading-relaxed">
            {prototypeQuestion.questionSummary}
          </p>
        </Link>
      </section>

      <p className="mt-12 text-sm leading-relaxed">
        AIチャットは準備中です。出典は広島県公式サイトのみで、確認日は
        {prototypeSession.checkedAt}です。運営：まつき
      </p>
    </Container>
  );
}
