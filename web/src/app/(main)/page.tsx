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
    <Container className="py-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug md:text-4xl">
        いま広島県議会で議論されていること
        <br />
        やさしい言葉で説明します
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-[1.75]">
        令和8年2月・6月・9月の3定例会について、案件{bills.length}件、代表・一般質問
        {questionItems.length}項目、議員{members.length}
        人を収録しています。出典は広島県議会の公式資料のみで、公表されていないものは「未公表」と明記し、推測で埋めていません。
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
        件です。票数は公式「議案等審議結果」の会派別賛否記号と会派人数からの算出値で、案件ページにその旨を併記しています。AIチャットは準備中です。運営：まつき
      </p>
    </Container>
  );
}
