import { describe, expect, it } from "vitest";
import type { GeneralQuestion } from "../types";
import {
  type SuggestableQuestion,
  suggestQuestions,
  toSuggestableQuestion,
} from "./suggest-questions";

function makeQuestion(
  overrides: Partial<GeneralQuestion> = {}
): GeneralQuestion {
  return {
    id: "q1",
    diet_session_id: "s3",
    speaker_name: "田坂 武文",
    speaker_faction: "創志会",
    asked_on: "2026-09-08",
    topic: "第五次総合計画について",
    answer_status: "summary_published",
    answer_summary: "計画の進捗を説明した要旨",
    answer_source: "議会だよりvol.213",
    answer_detail: null,
    answer_detail_source: null,
    issue_point: null,
    seq: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

const session = { name: "令和8年第3回定例会", slug: "higashihiroshima-r8-3" };

describe("toSuggestableQuestion", () => {
  it("会期情報と要旨を候補用の形に移す", () => {
    const item = toSuggestableQuestion(makeQuestion(), session);

    expect(item).toEqual({
      id: "q1",
      topic: "第五次総合計画について",
      speakerName: "田坂 武文",
      speakerFaction: "創志会",
      sessionName: "令和8年第3回定例会",
      sessionSlug: "higashihiroshima-r8-3",
      answerSummary: "計画の進捗を説明した要旨",
    });
  });

  it("未公表の項目は要旨を null にし、検索対象から外す", () => {
    const item = toSuggestableQuestion(
      makeQuestion({
        answer_status: "not_published",
        answer_summary: null,
      }),
      session
    );

    expect(item.answerSummary).toBeNull();
  });
});

describe("suggestQuestions", () => {
  const items: SuggestableQuestion[] = [
    toSuggestableQuestion(makeQuestion(), session),
    toSuggestableQuestion(
      makeQuestion({
        id: "q2",
        topic: "学校給食の無償化について",
        speaker_name: "山田 花子",
        answer_summary: "給食費の支援を検討する要旨",
      }),
      session
    ),
  ];

  it("質問項目で一致する", () => {
    expect(suggestQuestions(items, "給食").map((q) => q.id)).toEqual(["q2"]);
  });

  it("質問者名で一致する", () => {
    expect(suggestQuestions(items, "田坂").map((q) => q.id)).toEqual(["q1"]);
  });

  it("答弁要旨で一致する", () => {
    expect(suggestQuestions(items, "進捗").map((q) => q.id)).toEqual(["q1"]);
  });

  it("空白を挟んでも一致する（既存の正規化にそろう）", () => {
    expect(suggestQuestions(items, "田坂 武文").map((q) => q.id)).toEqual([
      "q1",
    ]);
  });

  it("空クエリでは候補を出さない", () => {
    expect(suggestQuestions(items, "")).toEqual([]);
    expect(suggestQuestions(items, "  ")).toEqual([]);
  });

  it("候補は上限6件まで（結果全体の上限ではない）", () => {
    const many = Array.from({ length: 10 }, (_, i) =>
      toSuggestableQuestion(
        makeQuestion({ id: `q${i}`, topic: `共通の話題 ${i}` }),
        session
      )
    );

    expect(suggestQuestions(many, "共通")).toHaveLength(6);
  });
});
