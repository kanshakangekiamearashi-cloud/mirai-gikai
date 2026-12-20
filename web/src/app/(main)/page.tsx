import { KenNav, PrototypeBadge } from "@/components/hiroshima-ken";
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

      {/* 大きな検索欄（既存の /search へ。スマホで押しやすい高さにする） */}
      <Container className="pt-8">
        <form
          action="/search"
          method="get"
          role="search"
          className="rounded-3xl border border-primary/15 bg-white p-5 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
        >
          <label
            htmlFor="ken-top-search"
            className="text-lg font-bold leading-[1.6] text-primary"
          >
            議案・質問・議員を探す
          </label>
          <div className="mt-3 flex gap-2">
            <input
              id="ken-top-search"
              name="q"
              type="search"
              placeholder="例：予算、カキ、窪田、港湾"
              className="min-h-14 w-full rounded-full border-2 border-primary bg-white px-5 text-base leading-[1.7]"
            />
            <button
              type="submit"
              className="min-h-14 shrink-0 rounded-full bg-primary-accent px-6 text-base font-bold text-white shadow-[0_2px_10px_rgba(183,51,24,0.2)] transition active:scale-[0.98]"
            >
              検索
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            案件122件、代表・一般質問251項目、議員63人から探せます。条件で絞りたいときは
            <a href="/bills" className="font-bold text-primary underline underline-offset-2">
              議案一覧の絞り込み
            </a>
            へ。
          </p>
        </form>
      </Container>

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

      <Container>
        {/* このサービスについて セクション */}
        <About />

        <KenNav current="home" />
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
