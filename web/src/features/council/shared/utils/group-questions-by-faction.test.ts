import { describe, expect, it } from "vitest";
import type { GeneralQuestion } from "../types";
import { groupQuestionsByFaction } from "./group-questions-by-faction";

function makeQuestion(
  overrides: Partial<GeneralQuestion> = {}
): GeneralQuestion {
  return {
    id: "q1",
    diet_session_id: "s1",
    speaker_name: "山田 太郎",
    speaker_faction: "会派A",
    asked_on: "2026-09-08",
    seq: 1,
    topic: "項目1",
    answer_summary: "要旨",
    answer_detail: null,
    answer_detail_source: null,
    issue_point: null,
    answer_source: "議会だよりvol.213",
    answer_status: "summary_published",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("groupQuestionsByFaction", () => {
  it("会派の初出順にまとめ、同じ会派の質問者を集める", () => {
    const groups = groupQuestionsByFaction([
      makeQuestion({ id: "q1", seq: 1, speaker_name: "山田 太郎" }),
      makeQuestion({
        id: "q2",
        seq: 2,
        speaker_name: "佐藤 花子",
        speaker_faction: "会派B",
      }),
      makeQuestion({ id: "q3", seq: 3, speaker_name: "鈴木 一郎" }),
    ]);

    expect(groups.map((g) => g.faction)).toEqual(["会派A", "会派B"]);
    expect(groups[0].speakers.map((s) => s.speakerName)).toEqual([
      "山田 太郎",
      "鈴木 一郎",
    ]);
    expect(groups[1].speakers.map((s) => s.speakerName)).toEqual(["佐藤 花子"]);
  });

  it("同じ質問者の複数項目は質問者グループ内に残る", () => {
    const groups = groupQuestionsByFaction([
      makeQuestion({ id: "q1", seq: 1, topic: "項目1" }),
      makeQuestion({ id: "q2", seq: 2, topic: "項目2" }),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].speakers).toHaveLength(1);
    expect(groups[0].speakers[0].items.map((q) => q.topic)).toEqual([
      "項目1",
      "項目2",
    ]);
  });

  it("空配列では空の結果を返す", () => {
    expect(groupQuestionsByFaction([])).toEqual([]);
  });
});
