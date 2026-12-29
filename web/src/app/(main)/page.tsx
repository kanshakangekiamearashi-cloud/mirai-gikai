import type { Metadata } from "next";
import { KenNav, PrototypeBadge } from "@/components/hiroshima-ken";
import { KenTopQuestions } from "@/components/ken-top-questions";
import { Container } from "@/components/layouts/container";
import { About } from "@/components/top/about";

import { Hero } from "@/components/top/hero";
import { TeamMirai } from "@/components/top/team-mirai";
import { siteConfig } from "@/config/site.config";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { BillDisclaimer } from "@/features/bills/client/components/bill-detail/bill-disclaimer";
import { BillsByTagSection } from "@/features/bills/server/components/bills-by-tag-section";
import { FeaturedBillSection } from "@/features/bills/server/components/featured-bill-section";
import { PreviousSessionSection } from "@/features/bills/server/components/previous-session-section";
import { loadHomeData } from "@/features/bills/server/loaders/load-home-data";
import type { BillWithContent } from "@/features/bills/shared/types";
import { HomeChatClient } from "@/features/chat/client/components/home-chat-client";
import { CurrentCouncilSession } from "@/features/council-sessions/client/components/current-council-session";
import { PastSessionsSection } from "@/features/council-sessions/server/components/past-sessions-section";
import { getCurrentCouncilSession } from "@/features/council-sessions/server/loaders/get-current-council-session";
import { getSessionsWithBillCounts } from "@/features/council-sessions/server/loaders/get-sessions-with-bill-counts";
import { getJapanTime } from "@/lib/utils/date";

// トップページの正規URL（metadataBase で絶対URLになる）。
// ルートlayoutに付けると他ページにも継承されるため、ここでだけ指定する。
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteConfig.siteName,
    description: siteConfig.siteDescription,
    url: "/",
    siteName: siteConfig.siteName,
    images: [
      {
        url: "/ogp-ken-soft.jpg",
        width: 1200,
        height: 630,
        alt: `${siteConfig.siteName}のOGPイメージ`,
      },
    ],
  },
};

export default async function Home() {
  const { billsByTag, featuredBills, previousSessionData, activeSessionSlug } =
    await loadHomeData();
  const sessionsWithCounts = await getSessionsWithBillCounts().catch(() => []);

  // ゆくゆくタグ機能がマージされたらBFFに統合する
  const [currentSession, currentDifficulty] = await Promise.all([
    getCurrentCouncilSession(getJapanTime()),
    getDifficultyLevel(),
  ]);

  const featuredBillIds = new Set(featuredBills.map((b) => b.id));

  const toBillChatContext = (bill: BillWithContent) => {
    return {
      name: `${bill.bill_content?.title}（${bill.name}）`,
      summary: bill.bill_content?.summary,
      tags: bill.tags?.map((tag) => tag.label) || [],
      isFeatured: featuredBills.some((b) => b.id === bill.id),
    };
  };

  return (
    <>
      <Hero />

      {/* 本日の定例会セクション */}
      <CurrentCouncilSession session={currentSession} />

      {/* 議案一覧セクション */}
      <Container className="">
        <div className="py-10">
          <PrototypeBadge />
          <main className="flex flex-col gap-16">
            {/* 注目の議案セクション */}
            <FeaturedBillSection
              bills={featuredBills}
              difficulty={currentDifficulty}
            />

            {/* タグ別議案一覧セクション */}
            <BillsByTagSection
              difficulty={currentDifficulty}
              billsByTag={billsByTag}
              featuredBillIds={featuredBillIds}
              sessionSlug={activeSessionSlug}
              sessionCount={sessionsWithCounts.length}
            />
          </main>
        </div>
      </Container>
      {/* 前回の定例会セクション（Archive） */}
      {previousSessionData && (
        <div className="bg-mirai-surface-muted py-10">
          <Container>
            <PreviousSessionSection
              difficulty={currentDifficulty}
              session={previousSessionData.session}
              bills={previousSessionData.bills}
              totalBillCount={previousSessionData.totalBillCount}
            />
          </Container>
        </div>
      )}

      {/* 過去の会期一覧 */}
      <Container className="py-10">
        <PastSessionsSection sessions={sessionsWithCounts} />
      </Container>

      {/* 代表・一般質問（直近の定例会から5件） */}
      <Container className="py-10">
        <KenTopQuestions />
      </Container>

      <Container className="pb-28">
        <KenNav current="home" />

        {/* このサービスについて セクション */}
        <About />
        {/* チームみらいについて セクション */}
        <TeamMirai />

        {/* 免責事項 */}
        <BillDisclaimer />
      </Container>

      {/* チャット機能 */}
      {siteConfig.features.aiChat && (
        <HomeChatClient
          currentDifficulty={currentDifficulty}
          bills={billsByTag
            .flatMap((x) => x.bills)
            .concat(featuredBills)
            .map(toBillChatContext)}
        />
      )}
    </>
  );
}
