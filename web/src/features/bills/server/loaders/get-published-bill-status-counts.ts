import "server-only";

import { unstable_cache } from "next/cache";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  type BillStatusGroup,
  countByStatusGroup,
} from "../../shared/utils/bill-status-group";
import { getPublishedBillStatusesByDietSession } from "../repositories/bill-repository";

/**
 * 会期ごとの公開議案の結果内訳（ステータスグループ別の件数、キャッシュ付き）。
 * トップページの会期入口で「議決済み○件・報告○件」のように見せるために使う。
 * グループ分けとラベルは会期別議案ページの絞り込みと同じものを使う。
 * 取得に失敗したときは null を返す（呼び出し側で内訳行を出さない。
 * 失敗結果はキャッシュしない）。
 */
export async function getPublishedBillStatusCounts(
  dietSessionId: string,
  difficultyLevel: DifficultyLevelEnum
): Promise<Record<BillStatusGroup, number> | null> {
  try {
    return await _getCachedPublishedBillStatusCounts(
      dietSessionId,
      difficultyLevel
    );
  } catch (error) {
    console.error(error);
    return null;
  }
}

const _getCachedPublishedBillStatusCounts = unstable_cache(
  async (
    dietSessionId: string,
    difficultyLevel: DifficultyLevelEnum
  ): Promise<Record<BillStatusGroup, number>> => {
    const statuses = await getPublishedBillStatusesByDietSession(
      dietSessionId,
      difficultyLevel
    );
    return countByStatusGroup(statuses.map((status) => ({ status })));
  },
  ["published-bill-status-counts-by-session"],
  { revalidate: 600, tags: [CACHE_TAGS.BILLS] }
);
