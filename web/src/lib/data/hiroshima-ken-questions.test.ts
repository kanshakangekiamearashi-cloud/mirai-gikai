import { describe, expect, it } from "vitest";
import { questionItems } from "./hiroshima-ken";
import {
  emptyQuestionFilter,
  type FilterableQuestion,
  fieldsOfQuestion,
  filterQuestions,
  pickTopQuestions,
  splitIssuePoints,
} from "./hiroshima-ken-questions";

const items: FilterableQuestion[] = questionItems.map((q) => ({
  ...q,
  fieldKeys: fieldsOfQuestion(q).map((f) => f.key),
}));

describe("fieldsOfQuestion", () => {
  it("全334項目に1つ以上の分野が付く", () => {
    expect(items).toHaveLength(334);
    for (const q of items) {
      expect(q.fieldKeys.length).toBeGreaterThan(0);
    }
  });

  it("項目名の語で分野が決まる", () => {
    const kaki = items.find((q) =>
      q.official_item_name.includes("カキのへい死原因")
    );
    expect(kaki?.fieldKeys).toContain("industry");
    const nuclear = items.find((q) => q.official_item_name === "非核三原則");
    expect(nuclear?.fieldKeys).toContain("peace");
    // 「ツキノワグマ」は「クマ」を含まないため、グマでも防災・安全に当てる
    const bear = items.find(
      (q) =>
        q.official_item_name === "ツキノワグマによる人的被害の防止に向けた取組"
    );
    expect(bear?.fieldKeys).toContain("disaster");
    expect(bear?.fieldKeys).not.toContain("admin");
  });
});

describe("filterQuestions", () => {
  it("絞り込みなしでは全件を返す", () => {
    expect(filterQuestions(items, emptyQuestionFilter)).toHaveLength(334);
  });

  it("答弁要旨の有無で分ける（通告のみ101件）", () => {
    const noticeOnly = filterQuestions(items, {
      ...emptyQuestionFilter,
      answer: "notice-only",
    });
    expect(noticeOnly).toHaveLength(101);
    const recorded = filterQuestions(items, {
      ...emptyQuestionFilter,
      answer: "recorded",
    });
    expect(recorded).toHaveLength(334 - 101);
  });

  it("質問者と種類で絞る", () => {
    const byQuestioner = filterQuestions(items, {
      ...emptyQuestionFilter,
      questioner: "窪田泰久",
    });
    expect(byQuestioner).toHaveLength(15);
    expect(byQuestioner.every((q) => q.questioner_name === "窪田泰久")).toBe(
      true
    );
    const representative = filterQuestions(items, {
      ...emptyQuestionFilter,
      questionType: "representative",
    });
    expect(representative).toHaveLength(55);
  });

  it("かなの差を吸収して検索する", () => {
    const found = filterQuestions(items, {
      ...emptyQuestionFilter,
      query: "かき",
    });
    expect(found.length).toBeGreaterThan(0);
    expect(found.some((q) => q.official_item_name.includes("カキ"))).toBe(true);
  });

  it("空白区切りの複数語はAND検索する", () => {
    const kaki = filterQuestions(items, {
      ...emptyQuestionFilter,
      query: "カキ へい死",
    });
    expect(kaki.length).toBeGreaterThan(0);
    expect(
      kaki.some((q) => q.official_item_name.includes("カキのへい死"))
    ).toBe(true);
    const kubota = filterQuestions(items, {
      ...emptyQuestionFilter,
      query: "予算 窪田",
    });
    expect(kubota.length).toBeGreaterThan(0);
    expect(kubota.every((q) => q.questioner_name === "窪田泰久")).toBe(true);
    // 全角空白でも同じ
    const fullWidth = filterQuestions(items, {
      ...emptyQuestionFilter,
      query: "予算　窪田",
    });
    expect(fullWidth).toHaveLength(kubota.length);
  });
});

describe("pickTopQuestions", () => {
  it("9月定例会から代表質問5件を選ぶ（通告のみは含まない）", () => {
    const sep = questionItems.filter((q) => q.session === "sep");
    const picked = pickTopQuestions(sep, 5);
    expect(picked).toHaveLength(5);
    expect(picked.every((q) => q.question_type === "representative")).toBe(
      true
    );
    expect(picked.every((q) => q.source_category !== "unpublished")).toBe(
      true
    );
    // 質問者3人全員の最初の項目が入る
    expect(new Set(picked.map((q) => q.questioner_name)).size).toBe(3);
  });
});

describe("splitIssuePoints", () => {
  it("論点を文ごとに分け、文は変えない", () => {
    expect(splitIssuePoints("一点目です。二点目です。")).toEqual([
      "一点目です。",
      "二点目です。",
    ]);
    expect(splitIssuePoints("")).toEqual([]);
  });

  it("トップ5件の論点が2〜3点に分かれる", () => {
    const sep = questionItems.filter((q) => q.session === "sep");
    const picked = pickTopQuestions(sep, 5);
    expect(picked).toHaveLength(5);
    for (const q of picked) {
      expect(q.issue_point).toBeTruthy();
      const points = splitIssuePoints(q.issue_point ?? "");
      expect(points.length).toBeGreaterThanOrEqual(2);
      expect(points.length).toBeLessThanOrEqual(3);
    }
  });
});
