import { notFound } from "next/navigation";
import { PrototypeBadge } from "@/components/hiroshima-ken";
import { KenSessionFilter } from "@/components/ken-session-filter";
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
        {session.name}に上程された議案
      </h1>
      <p className="mt-6 text-base font-bold">2026年</p>
      <h2 className="mt-1 text-2xl font-bold">
        {session.name}の提出議案 {list.length}件
      </h2>
      <p className="mt-3 text-base leading-[1.75]">
        {formatDate(session.start)}〜{formatDate(session.end)}に実施された
        {session.name}
      </p>
      <p className="mt-1 text-base leading-[1.75]">議案番号順に並んでいます</p>
      <p className="mt-1 text-sm leading-relaxed">
        賛否が分かれた{split}件／代表・一般質問{questions}項目（
        {session.basis}）。最終確認日 {formatDate(session.checked)}。
      </p>
      <KenSessionFilter bills={list} />
    </Container>
  );
}
