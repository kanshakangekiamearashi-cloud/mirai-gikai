import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PrototypeBadge } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { getBillsByCouncilSession } from "@/features/bills/server/loaders/get-bills-by-council-session";
import { getComingSoonBillsBySession } from "@/features/bills/server/loaders/get-coming-soon-bills-by-session";
import { CouncilSessionBillList } from "@/features/council-sessions/client/components/council-session-bill-list";
import { getCouncilSessionBySlug } from "@/features/council-sessions/server/loaders/get-council-session-by-slug";
import { sessions } from "@/lib/data/hiroshima-ken";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const session = await getCouncilSessionBySlug(slug);

  if (!session) {
    return { title: "定例会が見つかりません" };
  }

  return {
    title: `${session.name}の議案一覧 | ${siteConfig.siteName}`,
    description: `${session.name}（${session.start_date}〜${session.end_date}）に上程された議案の一覧です。`,
  };
}

export default async function SessionBillsPage({ params }: Props) {
  const { slug } = await params;
  const session = await getCouncilSessionBySlug(slug);

  if (!session) {
    notFound();
  }

  const [bills, comingSoonBills, difficulty] = await Promise.all([
    getBillsByCouncilSession(session.id),
    getComingSoonBillsBySession(session.id),
    getDifficultyLevel(),
  ]);

  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <div className="mb-4">
        <PrototypeBadge />
      </div>
      <Suspense>
        <CouncilSessionBillList
          difficulty={difficulty}
          session={session}
          bills={bills}
          comingSoonBills={comingSoonBills}
        />
      </Suspense>
    </Container>
  );
}

export function generateStaticParams() {
  return sessions.map((s) => ({ slug: s.slug }));
}
export const dynamicParams = false;
