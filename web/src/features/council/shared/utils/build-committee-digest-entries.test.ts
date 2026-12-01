import { describe, expect, it } from "vitest";
import type {
  CouncilCommittee,
  CouncilMember,
  CouncilMemberCommittee,
} from "../types";
import { buildCommitteeDigestEntries } from "./build-committee-digest-entries";

function makeCommittee(
  overrides: Partial<CouncilCommittee> = {}
): CouncilCommittee {
  return {
    id: "c1",
    diet_session_id: "s1",
    name: "総務委員会",
    category: "standing",
    as_of: "2026-09-01",
    seq: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function makeMember(overrides: Partial<CouncilMember> = {}): CouncilMember {
  return {
    id: "m1",
    diet_session_id: "s1",
    name: "山田 太郎",
    reading: "やまだ たろう",
    faction: "会派A",
    role: "member",
    seq: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function makeAssignment(
  overrides: Partial<CouncilMemberCommittee> = {}
): CouncilMemberCommittee {
  return {
    id: "a1",
    council_committee_id: "c1",
    council_member_id: "m1",
    role: "member",
    seq: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("buildCommitteeDigestEntries", () => {
  it("委員長・副委員長・委員を役職と掲載順で振り分ける", () => {
    const entries = buildCommitteeDigestEntries(
      [makeCommittee()],
      [
        makeMember({ id: "m1", name: "委員長 一郎" }),
        makeMember({ id: "m2", name: "副委員長 二郎" }),
        makeMember({ id: "m3", name: "委員 三郎" }),
        makeMember({ id: "m4", name: "委員 四郎" }),
      ],
      [
        makeAssignment({ id: "a1", council_member_id: "m3", seq: 3 }),
        makeAssignment({
          id: "a2",
          council_member_id: "m1",
          role: "chair",
          seq: 1,
        }),
        makeAssignment({
          id: "a3",
          council_member_id: "m2",
          role: "vice_chair",
          seq: 2,
        }),
        makeAssignment({ id: "a4", council_member_id: "m4", seq: 4 }),
      ]
    );

    expect(entries).toEqual([
      {
        name: "総務委員会",
        seq: 1,
        chairName: "委員長 一郎",
        viceChairName: "副委員長 二郎",
        memberNames: ["委員 三郎", "委員 四郎"],
      },
    ]);
  });

  it("役職が記録されていない委員会では null のままにする", () => {
    const entries = buildCommitteeDigestEntries(
      [makeCommittee()],
      [makeMember({ id: "m1", name: "委員 三郎" })],
      [makeAssignment({ council_member_id: "m1" })]
    );

    expect(entries[0].chairName).toBeNull();
    expect(entries[0].viceChairName).toBeNull();
    expect(entries[0].memberNames).toEqual(["委員 三郎"]);
  });

  it("名簿に無い議員 ID の所属は無視する", () => {
    const entries = buildCommitteeDigestEntries(
      [makeCommittee()],
      [],
      [makeAssignment({ council_member_id: "unknown", role: "chair" })]
    );

    expect(entries[0].chairName).toBeNull();
    expect(entries[0].memberNames).toEqual([]);
  });

  it("委員会が空なら空配列を返す", () => {
    expect(buildCommitteeDigestEntries([], [], [])).toEqual([]);
  });
});
