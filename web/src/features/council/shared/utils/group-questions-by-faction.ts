import type { GeneralQuestion } from "../types";
import {
  groupQuestionsBySpeaker,
  type SpeakerQuestionGroup,
} from "./group-questions-by-speaker";

export type FactionQuestionGroup = {
  faction: string;
  speakers: SpeakerQuestionGroup[];
};

/**
 * 一般質問を会派ごとにまとめる純粋関数。
 *
 * まず質問者ごとにまとめ（登壇順は維持）、その質問者グループを
 * 会派の初出順に振り分ける。同じ会派の質問者が離れた順番で登壇しても
 * 1つの会派グループに集まる。並び順そのものは作らず、入力の順序だけを
 * 根拠にする（会派の規模順など、データに無い解釈は加えない）。
 */
export function groupQuestionsByFaction(
  questions: GeneralQuestion[]
): FactionQuestionGroup[] {
  const speakerGroups = groupQuestionsBySpeaker(questions);
  const factionGroups: FactionQuestionGroup[] = [];

  for (const speakerGroup of speakerGroups) {
    const existing = factionGroups.find(
      (group) => group.faction === speakerGroup.speakerFaction
    );
    if (existing) {
      existing.speakers.push(speakerGroup);
    } else {
      factionGroups.push({
        faction: speakerGroup.speakerFaction,
        speakers: [speakerGroup],
      });
    }
  }

  return factionGroups;
}
