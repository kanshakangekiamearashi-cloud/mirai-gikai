import { notFound } from "next/navigation";
import { BillCard, KenNav, PrototypeBadge } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import {
  billsOfSession,
  formatDate,
  questionsOfSession,
  sessionBySlug,
  sessions,
} from "@/lib/data/hiroshima-ken";

export function generateStaticParams() {
  return sessions.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export default async function SessionBillsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = sessionBySlug(slug);
  if (!session) notFound();
  const list = billsOfSession(session.key);
  const split = list.filter((b) => b.is_split_vote).length;
  const questions = questionsOfSession(session.key).length;
  return (
    <Container className="py-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">
        {session.name}の案件一覧
      </h1>
      <p className="mt-3 text-base leading-[1.75]">
        会期 {formatDate(session.start)}〜{formatDate(session.end)}／全
        {list.length}件（賛否が分かれた{split}件）／代表・一般質問{questions}
        項目（{session.basis}）。最終確認日 {formatDate(session.checked)}。
      </p>
      <KenNav />
      <div className="mt-10 grid gap-4">
        {list.map((b) => (
          <BillCard key={b.slug} bill={b} />
        ))}
      </div>
    </Container>
  );
}
