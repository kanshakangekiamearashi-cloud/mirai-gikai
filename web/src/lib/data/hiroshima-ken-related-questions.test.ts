import { describe, expect, it } from "vitest";
import { bills, questionItems } from "./hiroshima-ken";
import {
  isInitialGeneralAccountBudget,
  relatedBillsOfQuestion,
  relatedQuestionsOfBill,
  relatedQuestionsOfBillSlug,
  relatedQuestionTerm,
} from "./hiroshima-ken-related-questions";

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
    const ken62 = bill("ken-62"); // 9月補正予算（物価高・カキ）
    const kaki = questionByName("カキのへい死原因の検証と需要回復への取組");
    expect(relatedQuestionTerm(ken62, kaki)).toBe("カキ");
  });

  it("別会期の質問とは紐付けない", () => {
    const ken62 = bill("ken-62"); // sep
    const febKaki = questionItems.find(
      (q) => q.session === "feb" && q.official_item_name.includes("カキ")
    );
    if (!febKaki) throw new Error("feb kaki question not found");
    expect(relatedQuestionTerm(ken62, febKaki)).toBeNull();
  });

  it("「予算」のような一般語だけでは紐付けない", () => {
    const ken2 = bill("ken-2"); // 証紙等特別会計予算（feb）
    const initial = questionByName("令和8年度当初予算案に込めた知事の思い");
    expect(relatedQuestionTerm(ken2, initial)).toBeNull();
  });

  it("当初予算の質問は一般会計の当初予算案だけに紐付く", () => {
    const initial = questionByName("令和8年度当初予算案に込めた知事の思い");
    expect(relatedQuestionTerm(bill("ken-1"), initial)).toBe("当初予算");
    // 補正予算には紐付けない
    expect(relatedQuestionTerm(bill("tsuiken-1"), initial)).toBeNull();
  });
});

describe("isInitialGeneralAccountBudget", () => {
  it("一般会計の当初予算だけ true", () => {
    expect(isInitialGeneralAccountBudget(bill("ken-1"))).toBe(true);
    expect(isInitialGeneralAccountBudget(bill("ken-62"))).toBe(false);
    expect(isInitialGeneralAccountBudget(bill("ken-2"))).toBe(false);
  });
});

describe("relatedQuestionsOfBill（実データ）", () => {
  it("県第62号（9月補正）にはカキの質問が出る", () => {
    const names = relatedQuestionsOfBill(bill("ken-62")).map(
      (r) => r.question.official_item_name
    );
    expect(names).toContain("カキのへい死原因の検証と需要回復への取組");
    expect(names).toContain("カキの安定した生産体制の構築");
  });

  it("ひろしまビジョン変更（ken-59）には同会期のビジョン質問が出る", () => {
    const names = relatedQuestionsOfBill(bill("ken-59")).map(
      (r) => r.question.official_item_name
    );
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((n) => n.includes("ひろしまビジョン"))).toBe(true);
  });

  it("核兵器の意見書（hatsugi-7）には核兵器の質問が出る", () => {
    const names = relatedQuestionsOfBill(bill("hatsugi-7")).map(
      (r) => r.question.official_item_name
    );
    expect(names).toContain("核兵器のない平和な世界の実現に向けた取組");
  });

  it("該当なし議案では空配列（セクションを出さない）", () => {
    // 工事請負契約の締結（ken-30）は主題の語が公式項目名に無い
    expect(relatedQuestionsOfBill(bill("ken-30"))).toEqual([]);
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
    const kaki = questionByName("カキのへい死原因の検証と需要回復への取組");
    const related = relatedBillsOfQuestion(kaki);
    expect(related.length).toBeGreaterThan(0);
    expect(related.map((r) => r.bill.slug)).toContain("ken-62");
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
