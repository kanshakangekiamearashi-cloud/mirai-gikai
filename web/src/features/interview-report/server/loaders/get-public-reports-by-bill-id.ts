export type PublicInterviewReport = {
  id: string;
  stance: string | null;
  role: string | null;
  role_title: string | null;
  summary: string | null;
  total_content_richness: number | null;
  created_at: string;
};

export type PublicReportsResult = {
  reports: PublicInterviewReport[];
  totalCount: number;
};

/** 呉市版に公開インタビューレポートは無い */
export async function getPublicReportsByBillId(
  _billId: string
): Promise<PublicReportsResult> {
  return { reports: [], totalCount: 0 };
}
