import "server-only";

import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  mapPublicInterviewReports,
  type PublicInterviewReportDisplay,
} from "../../shared/utils/public-report-display";
import {
  countPublicReportsByBillId,
  findPublicReportsByBillId,
} from "../repositories/interview-report-repository";

export type PublicInterviewReport = PublicInterviewReportDisplay;

export type PublicReportsResult = {
  reports: PublicInterviewReport[];
  totalCount: number;
};

/**
 * 議案IDから公開インタビューレポート（最大3件）と総件数を取得
 *
 * 以前はキャッシュなしで毎回 DB を引いていたため、議案詳細ページの
 * 表示ごとに2クエリが DB 直行していた。unstable_cache で1日保持する
 * （リポジトリ側はエラー時に throw するので、障害時の結果はキャッシュに
 * 載らない）。公開操作時は CACHE_TAGS.PUBLIC_INTERVIEW_REPORTS で
 * revalidate される。
 */
export async function getPublicReportsByBillId(
  billId: string
): Promise<PublicReportsResult> {
  return _getCachedPublicReportsByBillId(billId);
}

const _getCachedPublicReportsByBillId = unstable_cache(
  async (billId: string): Promise<PublicReportsResult> => {
    const totalCount = await countPublicReportsByBillId(billId);
    const rawReports = await findPublicReportsByBillId(billId, 3);
    const reports = mapPublicInterviewReports(rawReports);

    return { reports, totalCount };
  },
  ["public-reports-by-bill"],
  {
    revalidate: 86400, // 1日（86400秒）
    tags: [CACHE_TAGS.PUBLIC_INTERVIEW_REPORTS],
  }
);
