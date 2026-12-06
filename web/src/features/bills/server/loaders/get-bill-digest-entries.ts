import "server-only";

import { unstable_cache } from "next/cache";
import type { CouncilBillDigestEntry } from "@/features/council/shared/types";
import { toJstIsoDate } from "@/features/council/shared/utils/format-jst-iso-date";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { routes } from "@/lib/routes";
import { SITE_ORIGIN } from "@/lib/site-origin";
import { getCardStatusLabel } from "../../shared/utils/bill-status";
import { extractBillDigestFacts } from "../../shared/utils/extract-bill-digest-facts";
import {
  findNormalContentsByBillIds,
  findPublishedBillDigestRowsByDietSession,
} from "../repositories/bill-repository";

/**
 * 会期の公開済み議案を、チャット用ダイジェスト向けに取得する。
 *
 * 正式名称・平易な見出し・審議結果の文言に加え、本文（normal難易度）から
 * 機械的に抜き出せる事実（付託委員会・賛否の内訳・数値を含む文）と、
 * 回答に出典リンクとして示すための詳細ページURLを含める。
 * 本文に明記されていない事実は null のままにし、推測で埋めない。
 *
 * 審議結果の文言は status_note（議案ページに表示される結果表記）を優先し、
 * 無い議案だけステータスの簡略ラベルで補う。
 */
export async function getBillDigestEntries(
  dietSessionId: string
): Promise<CouncilBillDigestEntry[]> {
  return _getCachedBillDigestEntries(dietSessionId);
}

const _getCachedBillDigestEntries = unstable_cache(
  async (dietSessionId: string): Promise<CouncilBillDigestEntry[]> => {
    const rows = await findPublishedBillDigestRowsByDietSession(dietSessionId);
    if (rows.length === 0) {
      return [];
    }

    const contents = await findNormalContentsByBillIds(
      rows.map((row) => row.id)
    );

    return rows.map((row) => {
      const content = contents.get(row.id);
      const facts = extractBillDigestFacts(content?.content);
      return {
        id: row.id,
        name: row.name,
        plainHeading: content?.summary ?? null,
        statusLabel:
          row.status_note ?? getCardStatusLabel(row.status, row.name),
        submittedDate: toJstIsoDate(row.submitted_date),
        decisionDate: toJstIsoDate(row.decision_date),
        referredCommittee: facts.referredCommittee,
        voteBreakdown: facts.voteBreakdown,
        numericHighlights: facts.numericHighlights,
        url: `${SITE_ORIGIN}${routes.billDetail(row.id)}`,
      };
    });
  },
  ["bill-digest-entries-by-session"],
  {
    revalidate: 3600, // 1時間
    tags: [CACHE_TAGS.BILLS],
  }
);
