import "server-only";

import type { CouncilCommitteeDigestEntry } from "../../shared/types";
import { buildCommitteeDigestEntries } from "../../shared/utils/build-committee-digest-entries";
import {
  findCouncilCommitteesBySessionId,
  findCouncilMembersBySessionId,
  findMemberCommitteesByCommitteeIds,
} from "../repositories/council-repository";

/**
 * 会期の委員会を、チャット用ダイジェストに渡せる形で取得する。
 * 組み立て自体は純粋関数 buildCommitteeDigestEntries に任せる。
 */
export async function getCouncilCommitteesForDigest(
  sessionId: string
): Promise<CouncilCommitteeDigestEntry[]> {
  const [committees, members] = await Promise.all([
    findCouncilCommitteesBySessionId(sessionId),
    findCouncilMembersBySessionId(sessionId),
  ]);
  if (committees.length === 0) {
    return [];
  }

  const assignments = await findMemberCommitteesByCommitteeIds(
    committees.map((committee) => committee.id)
  );

  return buildCommitteeDigestEntries(committees, members, assignments);
}
