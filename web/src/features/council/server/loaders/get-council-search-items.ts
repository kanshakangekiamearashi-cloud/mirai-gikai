import "server-only";

import { unstable_cache } from "next/cache";
import { getCurrentDietSession } from "@/features/diet-sessions/server/loaders/get-current-diet-session";
import { getDietSessionsBefore } from "@/features/diet-sessions/server/loaders/get-diet-sessions-before";
import { getLatestClosedDietSession } from "@/features/diet-sessions/server/loaders/get-latest-closed-diet-session";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { getJapanTime } from "@/lib/utils/date";
import type { SuggestableMember } from "../../shared/utils/suggest-members";
import { toSuggestableMember } from "../../shared/utils/suggest-members";
import type { SuggestableQuestion } from "../../shared/utils/suggest-questions";
import { toSuggestableQuestion } from "../../shared/utils/suggest-questions";
import { getCouncilMembersBySessionId } from "./get-council-members-by-session";
import { getGeneralQuestionsBySessionId } from "./get-general-questions-by-session";

/** 検索モーダルの候補用に渡す、一般質問と議員の軽量データ */
export type CouncilSearchItems = {
  questions: SuggestableQuestion[];
  members: SuggestableMember[];
};

/**
 * 検索モーダルの候補用に、全会期の一般質問と議員名簿（基準会期分）を
 * 軽量な形で取得する。
 *
 * 会期の選び方はチャット用ダイジェストと同じ（基準会期＋それより前の
 * 全会期、新しい順）。取得に失敗した場合は空の候補を返し、議案検索
 * 自体は止めない。
 */
export async function getCouncilSearchItems(): Promise<CouncilSearchItems> {
  try {
    return await _getCachedCouncilSearchItems();
  } catch (error) {
    console.error("Failed to fetch council search items:", error);
    return { questions: [], members: [] };
  }
}

const _getCachedCouncilSearchItems = unstable_cache(
  async (): Promise<CouncilSearchItems> => {
    const now = getJapanTime();
    const targetSession =
      (await getCurrentDietSession(now)) ??
      (await getLatestClosedDietSession(now));
    if (!targetSession) {
      return { questions: [], members: [] };
    }

    const [pastSessions, memberRows] = await Promise.all([
      getDietSessionsBefore(targetSession.start_date),
      getCouncilMembersBySessionId(targetSession.id),
    ]);

    const sessions = [targetSession, ...pastSessions].filter(
      (session) => session.slug
    );
    const questionGroups = await Promise.all(
      sessions.map(async (session) => {
        const rows = await getGeneralQuestionsBySessionId(session.id);
        return rows.map((row) =>
          toSuggestableQuestion(row, {
            name: session.name,
            slug: session.slug as string,
          })
        );
      })
    );

    return {
      questions: questionGroups.flat(),
      members: targetSession.slug
        ? memberRows.map((row) =>
            toSuggestableMember(row, {
              name: targetSession.name,
              slug: targetSession.slug as string,
            })
          )
        : [],
    };
  },
  ["council-search-items"],
  {
    revalidate: 3600, // 1時間
    tags: [
      CACHE_TAGS.GENERAL_QUESTIONS,
      CACHE_TAGS.COUNCIL_MEMBERS,
      CACHE_TAGS.DIET_SESSIONS,
    ],
  }
);
