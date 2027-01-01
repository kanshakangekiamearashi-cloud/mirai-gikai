import type { Route } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { findAllCouncilSessions } from "@/features/council-sessions/server/repositories/council-session-repository";
import { InterviewLandingSection } from "@/features/interview-config/client/components/interview-landing-section";
import { getInterviewConfig } from "@/features/interview-config/server/loaders/get-interview-config";
import { BillInterviewOpinionsSection } from "@/features/interview-report/server/components/bill-interview-opinions-section";
import { getPublicReportsByBillId } from "@/features/interview-report/server/loaders/get-public-reports-by-bill-id";
import { routes } from "@/lib/routes";
import { BillDetailClient } from "../../../client/components/bill-detail/bill-detail-client";
import { BillDisclaimer } from "../../../client/components/bill-detail/bill-disclaimer";
import { BillStatusProgress } from "../../../client/components/bill-detail/bill-status-progress";
import { FactionStanceCard } from "../../../client/components/bill-detail/faction-stance-card";
import type { BillWithContent } from "../../../shared/types";
import { BillShareButtons } from "../share/bill-share-buttons";
import { BillContent } from "./bill-content";
import { BillDetailHeader } from "./bill-detail-header";
import { BillOfficialSources } from "./bill-official-sources";
import { BillRelatedQuestions } from "./bill-related-questions";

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
          difficultyLevel={currentDifficulty}
          hasInterviewConfig={
            siteConfig.features.aiInterview && interviewConfig != null
          }
          opinionCount={
            siteConfig.features.aiInterview ? publicReportsResult.totalCount : 0
          }
        />
        <Container>
          {currentDifficulty === "hard" && (
            <div
              role="note"
              className="mt-6 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-base leading-relaxed"
            >
              <strong>詳しく表示中</strong>
              ：公式の正式件名・審議経過を含む詳しい版の本文を表示しています。票数は公式資料からの算出値です。
            </div>
          )}
          {/* やさしい版／詳しい版の相互リンク（版ごとにURLが分かれている）。
              切り替えで履歴を積まないよう replace 遷移にする */}
          <p className="mt-6">
            {currentDifficulty === "hard" ? (
              <Link
                replace
                href={
                  `${routes.billDetail(bill.id)}?difficulty=normal` as Route
                }
                className="inline-flex min-h-11 items-center rounded-full border border-primary bg-white px-5 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)] transition hover:bg-primary/5"
              >
                やさしい説明に戻る
              </Link>
            ) : (
              <Link
                replace
                href={
                  `${routes.billDetailDetailed(bill.id)}?difficulty=hard` as Route
                }
                className="inline-flex min-h-11 items-center rounded-full border border-primary bg-white px-5 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)] transition hover:bg-primary/5"
              >
                専門用語を含む詳しい説明を読む
              </Link>
            )}
          </p>
          {/* 議案ステータス進捗 */}
          <div className="my-8">
            <BillStatusProgress
              status={bill.status}
              statusLabel={bill.status_label}
              statusNote={bill.status_note}
            />
          </div>

          <BillContent bill={bill} />
        </Container>
      </BillDetailClient>

      <Container>
        <BillRelatedQuestions billSlug={bill.id} />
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
            {currentDifficulty === "hard" && (
              <p className="mb-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-base leading-relaxed">
                <strong>詳しく</strong>
                ：会派別賛否は公式「議案等審議結果」PDFに基づきます（票数は算出値）。
              </p>
            )}
            <FactionStanceCard
              stances={bill.faction_stances ?? []}
              billStatus={bill.status}
            />
          </div>
        )}
        {/* シェアボタン */}
        <div className="my-8">
          <BillShareButtons bill={bill} difficultyLevel={currentDifficulty} />
        </div>

        {/* 公式資料への導線と更新日 */}
        <div className="my-8">
          {currentDifficulty === "hard" && (
            <p className="mb-3 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-base leading-relaxed">
              <strong>詳しく</strong>
              ：下の公式資料は、市公式資料（議会・財政課・監査委員など）へのリンクです。
            </p>
          )}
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
