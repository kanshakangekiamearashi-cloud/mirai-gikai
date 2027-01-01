import { describe, expect, it } from "vitest";
import { bills, questionItems } from "./kure";
import {
  isInitialGeneralAccountBudget,
  relatedBillsOfQuestion,
  relatedQuestionsOfBill,
  relatedQuestionsOfBillSlug,
  relatedQuestionTerm,
} from "./kure-related-questions";

function questionByName(name: string) {
  const found = questionItems.find((q) => q.official_item_name === name);
  if (!found) throw new Error(`question not found: ${name}`);
  return found;
}

function bill(slug: string) {
  const found = bills.find((b) => b.slug === slug);
  if (!found) throw new Error(`bill not found: ${slug}`);
  return found;
}

describe("relatedQuestionTerm", () => {
  it("主題の語が議案と公式項目名の両方にある場合だけ関連とする", () => {
    const kakiBill = bill("dec-170"); // カキ養殖支援の意見書（12月）
    const kaki = questionByName("養殖カキの大量死問題への取組について");
    expect(relatedQuestionTerm(kakiBill, kaki)).toBe("カキ");
  });

  it("別会期の質問とは紐付けない", () => {
    const kakiBill = bill("dec-170");
    const marKaki = questionByName("カキのへい死被害対策について");
    expect(relatedQuestionTerm(kakiBill, marKaki)).toBeNull();
  });
});

describe("isInitialGeneralAccountBudget", () => {
  it("一般会計の当初予算だけ true", () => {
    expect(isInitialGeneralAccountBudget(bill("mar-22"))).toBe(true);
    expect(isInitialGeneralAccountBudget(bill("dec-170"))).toBe(false);
  });
});

describe("relatedQuestionsOfBill（実データ）", () => {
  it("カキ養殖の意見書には同会期のカキの質問が出る", () => {
    const names = relatedQuestionsOfBill(bill("dec-170")).map(
      (r) => r.question.official_item_name
    );
    expect(names).toContain("養殖カキの大量死問題への取組について");
  });

  it("該当なし議案では空配列（セクションを出さない）", () => {
    expect(relatedQuestionsOfBillSlug("no-such-bill")).toEqual([]);
  });

  it("全議案で、関連質問は必ず同じ会期で上限以内", () => {
    for (const b of bills) {
      const related = relatedQuestionsOfBill(b);
      expect(related.length).toBeLessThanOrEqual(8);
      for (const r of related) {
        expect(r.question.session).toBe(b.session);
        expect(r.question.official_item_name).toContain(r.term);
      }
    }
  });
});

describe("relatedBillsOfQuestion", () => {
  it("質問と同じ主題の議案を同じ会期から返す", () => {
    const kaki = questionByName("養殖カキの大量死問題への取組について");
    const related = relatedBillsOfQuestion(kaki);
    expect(related.map((r) => r.bill.slug)).toContain("dec-170");
    for (const r of related) {
      expect(r.bill.session).toBe(kaki.session);
    }
  });

  it("全質問で、関連議案は必ず同じ会期で上限以内", () => {
    for (const q of questionItems) {
      const related = relatedBillsOfQuestion(q);
      expect(related.length).toBeLessThanOrEqual(4);
      for (const r of related) {
        expect(r.bill.session).toBe(q.session);
        expect(q.official_item_name).toContain(r.term);
      }
    }
  });
});
