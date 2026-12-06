import { Container } from "@/components/layouts/container";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { CommitteeQaSection } from "@/features/council/client/components/committee-qa-section";
import { getCommitteeQaByBillId } from "@/features/council/server/loaders/get-committee-qa-by-bill-id";
import { InterviewLandingSection } from "@/features/interview-config/client/components/interview-landing-section";
import { getInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { getPublicReportsByBillId } from "@/features/interview-report/server/loaders/get-public-reports-by-bill-id";
import { BillTopicsPreviewSection } from "@/features/user-topic-analysis/server/components/bill-topics-preview-section";
import { getPublicTopicAnalysis } from "@/features/user-topic-analysis/server/loaders/get-public-topic-analysis";
import { BillDetailClient } from "../../../client/components/bill-detail/bill-detail-client";
import { BillDisclaimer } from "../../../client/components/bill-detail/bill-disclaimer";
import { BillStatusProgress } from "../../../client/components/bill-detail/bill-status-progress";
import { MiraiStanceCard } from "../../../client/components/bill-detail/mirai-stance-card";
import type { BillWithContent } from "../../../shared/types";
import { getSenketsuShobunNote } from "../../../shared/utils/bill-status-label";
import { getBillDocuments } from "../../loaders/get-bill-documents";
import { getBillVideos } from "../../loaders/get-bill-videos";
import { BillShareButtons } from "../share/bill-share-buttons";
import { BillConclusionBox } from "./bill-conclusion-box";
import { BillContent } from "./bill-content";
import { BillDetailHeader } from "./bill-detail-header";
import { BillDocumentsSection } from "./bill-documents-section";
import { BillVideosSection } from "./bill-videos-section";

interface BillDetailLayoutProps {
  bill: BillWithContent;
  currentDifficulty: DifficultyLevelEnum;
}

export async function BillDetailLayout({
  bill,
  currentDifficulty,
}: BillDetailLayoutProps) {
  const [
    interviewConfig,
    publicReportsResult,
    topicAnalysis,
    videos,
    committeeQa,
    billDocuments,
  ] = await Promise.all([
    getInterviewConfig(bill.id),
    getPublicReportsByBillId(bill.id),
    getPublicTopicAnalysis(bill.id),
    getBillVideos(bill.id),
    getCommitteeQaByBillId(bill.id),
    getBillDocuments(bill.id, bill.diet_session_id),
  ]);

  const senketsuNote = getSenketsuShobunNote(bill.name);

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
        hasInterviewConfig={interviewConfig != null}
      >
        <BillDetailHeader
          bill={bill}
          hasInterviewConfig={interviewConfig != null}
          opinionCount={topicAnalysis?.total_opinions ?? 0}
          topicCount={topicAnalysis?.topics.length ?? 0}
        />
        <Container>
          {/* 議案ステータス進捗 */}
          <div className="my-8">
            <BillStatusProgress
              status={bill.status}
              statusNote={bill.status_note}
            />
            {/* 専決処分の種別（179条の承認／180条の報告）の注記 */}
            {senketsuNote && (
              <p className="mt-3 text-sm leading-relaxed text-mirai-text-secondary">
                {senketsuNote}
              </p>
            )}
          </div>

          {/* 結論ボックス（公式6列の構造化データがある範囲で表示） */}
          <BillConclusionBox bill={bill} />

          <BillContent bill={bill} />
        </Container>
      </BillDetailClient>

      <Container>
        {/* 一次資料（公式PDF）の構造化表示 */}
        <BillDocumentsSection
          perBill={billDocuments.perBill}
          sessionDocs={billDocuments.sessionDocs}
        />

        {/* 委員会での質疑（出典に掲載がある議案のみ） */}
        {committeeQa.length > 0 && (
          <div className="my-8">
            <CommitteeQaSection committeeQa={committeeQa} />
          </div>
        )}

        {/* 法案のトピック一覧（AIインタビュー意見の整理） */}
        <div className="my-8">
          <BillTopicsPreviewSection
            billId={bill.id}
            topics={topicAnalysis?.topics ?? []}
            publicReportCount={publicReportsResult.totalCount}
          />
        </div>

        {interviewConfig != null && (
          <div className="my-8">
            <InterviewLandingSection billId={bill.id} />
          </div>
        )}
        {/*
          賛否が未設定・非公開（公開日時前を含む）なら出さない。法案提出前でも、
          賛否を登録していない段階で「法案提出前」のカードだけを出すことはしない。
        */}
        {bill.mirai_stance && (
          <div className="my-8">
            {/*
              動画は賛否の判断に関する議論なので、賛否カードの中に置く。
              賛否が公開されていない間は動画も出さない。
            */}
            <MiraiStanceCard
              stance={bill.mirai_stance}
              billStatus={bill.status}
            >
              {videos.length > 0 && <BillVideosSection videos={videos} />}
            </MiraiStanceCard>
          </div>
        )}
        {/* シェアボタン */}
        <div className="my-8">
          <BillShareButtons bill={bill} />
        </div>

        {/* データの出典と免責事項 */}
        <div className="my-8">
          <BillDisclaimer />
        </div>
      </Container>
    </div>
  );
}
