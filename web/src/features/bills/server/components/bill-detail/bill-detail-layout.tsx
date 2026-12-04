import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { InterviewLandingSection } from "@/features/interview-config/client/components/interview-landing-section";
import { getInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { BillInterviewOpinionsSection } from "@/features/interview-report/server/components/bill-interview-opinions-section";
import { getPublicReportsByBillId } from "@/features/interview-report/server/loaders/get-public-reports-by-bill-id";
import { BillDetailClient } from "../../../client/components/bill-detail/bill-detail-client";
import { BillDisclaimer } from "../../../client/components/bill-detail/bill-disclaimer";
import { BillStatusProgress } from "../../../client/components/bill-detail/bill-status-progress";
import { FactionStanceCard } from "../../../client/components/bill-detail/faction-stance-card";
import type { BillWithContent } from "../../../shared/types";
import { findAllCouncilSessions } from "@/features/council-sessions/server/repositories/council-session-repository";
import { BillShareButtons } from "../share/bill-share-buttons";
import { BillOfficialSources } from "./bill-official-sources";
import { BillContent } from "./bill-content";
import { BillDetailHeader } from "./bill-detail-header";

interface BillDetailLayoutProps {
  bill: BillWithContent;
  currentDifficulty: DifficultyLevelEnum;
}

export async function BillDetailLayout({
  bill,
  currentDifficulty,
}: BillDetailLayoutProps) {
  const showStances =
    bill.status === "preparing" ||
    (bill.faction_stances && bill.faction_stances.length > 0);

  const [interviewConfig, publicReportsResult, sessions] = await Promise.all([
    getInterviewConfig(bill.id),
    getPublicReportsByBillId(bill.id),
    findAllCouncilSessions().catch(() => []),
  ]);
  const session =
    sessions.find((s) => s.id === bill.council_session_id) ?? null;

  return (
    <div className="container mx-auto pb-8 max-w-4xl">
      {/*
        テキスト選択機能とチャット連携の実装パターン:
        - BillContentはServer Componentのまま保持（SSRによる高速な初期レンダリング）
        - BillDetailClientでクライアントサイド機能（テキスト選択、チャット連携）を提供
        - このパターンによりSSRを保持しつつインタラクティブ機能を実装
      */}
      <BillDetailClient
        bill={bill}
        currentDifficulty={currentDifficulty}
        hasInterviewConfig={
          siteConfig.features.aiInterview && interviewConfig != null
        }
      >
        <BillDetailHeader
          bill={bill}
          hasInterviewConfig={
            siteConfig.features.aiInterview && interviewConfig != null
          }
          opinionCount={
            siteConfig.features.aiInterview ? publicReportsResult.totalCount : 0
          }
        />
        <Container>
          {/* 議案ステータス進捗 */}
          <div className="my-8">
            <BillStatusProgress
              status={bill.status}
              statusNote={bill.status_note}
            />
          </div>

          <BillContent bill={bill} />
        </Container>
      </BillDetailClient>

      <Container>
        {siteConfig.features.aiInterview &&
          publicReportsResult.totalCount > 0 && (
            <div className="my-8">
              <BillInterviewOpinionsSection
                billId={bill.id}
                reports={publicReportsResult.reports}
                totalCount={publicReportsResult.totalCount}
              />
            </div>
          )}
        {siteConfig.features.aiInterview && interviewConfig != null && (
          <div className="my-8">
            <InterviewLandingSection billId={bill.id} />
          </div>
        )}
        {showStances && (
          <div className="my-8">
            <FactionStanceCard
              stances={bill.faction_stances ?? []}
              billStatus={bill.status}
            />
          </div>
        )}
        {/* シェアボタン */}
        <div className="my-8">
          <BillShareButtons bill={bill} />
        </div>

        {/* 公式資料への導線と更新日 */}
        <div className="my-8">
          <BillOfficialSources bill={bill} session={session} />
        </div>

        {/* データの出典と免責事項 */}
        <div className="my-8">
          <BillDisclaimer />
        </div>
      </Container>
    </div>
  );
}
