import { describe, expect, it } from "vitest";
import type { CouncilMember } from "../types";
import {
  type SuggestableMember,
  suggestMembers,
  toSuggestableMember,
} from "./suggest-members";

function makeMember(overrides: Partial<CouncilMember> = {}): CouncilMember {
  return {
    id: "m1",
    diet_session_id: "s3",
    name: "奥谷 求",
    reading: "おくたに もとむ",
    faction: "清新の会",
    role: "chair",
    seq: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

const session = { name: "令和8年第3回定例会", slug: "higashihiroshima-r8-3" };

describe("toSuggestableMember", () => {
  it("会期情報を候補用の形に移す", () => {
    const item = toSuggestableMember(makeMember(), session);

    expect(item).toEqual({
      id: "m1",
      name: "奥谷 求",
      reading: "おくたに もとむ",
      faction: "清新の会",
      sessionName: "令和8年第3回定例会",
      sessionSlug: "higashihiroshima-r8-3",
    });
  });
});

describe("suggestMembers", () => {
  const items: SuggestableMember[] = [
    toSuggestableMember(makeMember(), session),
    toSuggestableMember(
      makeMember({
        id: "m2",
        name: "岡田 育三",
        reading: "おかだ いくぞう",
        faction: "創志会",
        role: "vice_chair",
      }),
      session
    ),
  ];

  it("氏名で一致する", () => {
    expect(suggestMembers(items, "奥谷").map((m) => m.id)).toEqual(["m1"]);
  });

  it("読み（ふりがな）で一致する", () => {
    expect(suggestMembers(items, "おかだ").map((m) => m.id)).toEqual(["m2"]);
  });

  it("会派名で一致する", () => {
    expect(suggestMembers(items, "清新の会").map((m) => m.id)).toEqual(["m1"]);
  });

  it("全角で打っても一致する（既存の正規化にそろう）", () => {
    const withAlphabet = [
      toSuggestableMember(makeMember({ name: "ＡＢ 議員" }), session),
    ];
    expect(suggestMembers(withAlphabet, "AB")).toHaveLength(1);
  });

  it("空クエリでは候補を出さない", () => {
    expect(suggestMembers(items, "")).toEqual([]);
  });

  it("候補は上限6件まで（結果全体の上限ではない）", () => {
    const many = Array.from({ length: 10 }, (_, i) =>
      toSuggestableMember(
        makeMember({ id: `m${i}`, name: `共通 議員${i}` }),
        session
      )
    );

    expect(suggestMembers(many, "共通")).toHaveLength(6);
  });
});
