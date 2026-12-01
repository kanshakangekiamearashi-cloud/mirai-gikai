import type {
  CouncilCommittee,
  CouncilCommitteeDigestEntry,
  CouncilMember,
  CouncilMemberCommittee,
} from "../types";

/**
 * 委員会・議員・所属の行データから、チャット用ダイジェストに渡す
 * 委員会エントリを組み立てる純粋関数。
 *
 * 委員会は渡された順（掲載順）のまま並べ、各委員会では委員長・副委員長を
 * 役職で拾い、それ以外の委員は所属の掲載順（seq）に名前だけを並べる。
 * 役職が記録されていない委員会ではその断片を null のままにし、推測で
 * 埋めない。議員名簿に無い議員 ID の所属は無視する
 * （attach-committees-to-members と同じ役職値 chair / vice_chair / member を使う）。
 */
export function buildCommitteeDigestEntries(
  committees: CouncilCommittee[],
  members: CouncilMember[],
  assignments: CouncilMemberCommittee[]
): CouncilCommitteeDigestEntry[] {
  const memberNameById = new Map(
    members.map((member) => [member.id, member.name])
  );

  return committees.map((committee) => {
    const committeeAssignments = assignments
      .filter((assignment) => assignment.council_committee_id === committee.id)
      .sort((a, b) => a.seq - b.seq);

    let chairName: string | null = null;
    let viceChairName: string | null = null;
    const memberNames: string[] = [];
    for (const assignment of committeeAssignments) {
      const name = memberNameById.get(assignment.council_member_id);
      if (!name) {
        continue;
      }
      if (assignment.role === "chair") {
        chairName ??= name;
      } else if (assignment.role === "vice_chair") {
        viceChairName ??= name;
      } else {
        memberNames.push(name);
      }
    }

    return {
      name: committee.name,
      seq: committee.seq,
      chairName,
      viceChairName,
      memberNames,
    };
  });
}
