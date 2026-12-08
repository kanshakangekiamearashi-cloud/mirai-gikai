import "server-only";

import {
  getPublicTopicAnalysis as fetchPublicTopicAnalysis,
  type PublicTopicAnalysis,
} from "@mirai-gikai/topic-analysis-core/public-server";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { CACHE_TAGS } from "@/lib/cache-tags";

/**
 * 議案の公開中トピック分析を、§8 の表示時フィルタ適用後の表示用データで取得する。
 * Server Components から直接呼ぶ（公開 API と同じデータ契約）。
 * 公開版が無ければ null（呼び出し側で「分析準備中」扱いにする）。
 *
 * 取得・フィルタの本体は @mirai-gikai/topic-analysis-core/public に集約（web/admin 共有）。
 * 以前は React cache() のみで、リクエストのたびに DB を引いていた。
 * unstable_cache で1日保持し（取得側はエラー時に throw するので、障害時の
 * 結果はキャッシュに載らない）、React cache() でリクエスト内の重複も
 * 排除する（generateMetadata とページ本体で同じ billId を取得しても
 * 1回のクエリで済む）。
 */
const _getCachedPublicTopicAnalysis = unstable_cache(
  async (billId: string): Promise<PublicTopicAnalysis | null> =>
    fetchPublicTopicAnalysis(billId),
  ["public-topic-analysis"],
  {
    revalidate: 86400, // 1日（86400秒）
    tags: [CACHE_TAGS.TOPIC_ANALYSIS],
  }
);

export const getPublicTopicAnalysis = cache(
  (billId: string): Promise<PublicTopicAnalysis | null> =>
    _getCachedPublicTopicAnalysis(billId)
);
