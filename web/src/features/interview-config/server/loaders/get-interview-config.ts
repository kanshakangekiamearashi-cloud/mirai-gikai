import type { Database } from "@mirai-gikai/supabase";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { findPublicInterviewConfigByBillId } from "../repositories/interview-config-repository";

export type InterviewConfig =
  Database["public"]["Tables"]["interview_configs"]["Row"];

export async function getInterviewConfig(
  billId: string
): Promise<InterviewConfig | null> {
  return _getCachedInterviewConfig(billId);
}

const _getCachedInterviewConfig = unstable_cache(
  async (billId: string): Promise<InterviewConfig | null> => {
    const { data, error } = await findPublicInterviewConfigByBillId(billId);

    if (error) {
      // レコードが存在しない場合はnullを返す（エラーではない）
      if (error.code === "PGRST116") {
        return null;
      }
      // DB 障害等のエラーを null に潰してキャッシュすると、障害時の結果が
      // 固定されてしまうため throw する（エラーはキャッシュに載らない）。
      throw new Error(`Failed to fetch interview config: ${error.message}`);
    }

    return data;
  },
  ["interview-config"],
  {
    revalidate: 86400, // 1日（86400秒）
    tags: [CACHE_TAGS.INTERVIEW_CONFIGS],
  }
);
