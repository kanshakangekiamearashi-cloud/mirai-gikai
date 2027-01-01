import type { Database } from "@mirai-gikai/supabase";

export type InterviewConfig =
  Database["public"]["Tables"]["interview_configs"]["Row"];

/** 呉市版にAIインタビュー設定は無い */
export async function getInterviewConfig(
  _billId: string
): Promise<InterviewConfig | null> {
  return null;
}
