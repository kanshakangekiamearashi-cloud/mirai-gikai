import { KenNav, PrototypeBadge, kenMetadata, voteText } from "@/components/hiroshima-ken";
import { type BillListItem, KenBillsFilter } from "@/components/ken-bills-filter";
import { Container } from "@/components/layouts/container";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import {
  billFields,
  bills,
  billsOfField,
  fieldsOfBill,
  sessions,
} from "@/lib/data/hiroshima-ken";

/**
 * 議案一覧（絞り込み）。会期・分野・結果・賛否が分かれたもので絞れる。
 * 分野は表示上の整理で、公式の分類ではない（hiroshima-ken.ts の規則）。
 */
export const metadata = kenMetadata(
  "議案一覧",
  "令和8年2月・6月・9月定例会の議案122件を、会期・分野・結果・賛否で絞り込める一覧です。",
  "/bills"
);

export default async function BillsPage() {
  const difficulty = await getDifficultyLevel();
  const sessionLabel = new Map(sessions.map((s) => [s.key, s.name]));

  const items: BillListItem[] = [...bills]
    .sort((a, b) => {
      const sessionOrder =
        sessions.findIndex((s) => s.key === b.session) -
        sessions.findIndex((s) => s.key === a.session);
      return sessionOrder !== 0 ? sessionOrder : a.sort_order - b.sort_order;
    })
    .map((b) => ({
      slug: b.slug,
      billNumber: b.bill_number,
      name: b.name,
      plainTitle: b.plain_title,
      sessionKey: b.session,
      sessionLabel: sessionLabel.get(b.session) ?? b.session,
      decisionResult: b.decision_result,
      isSplitVote: b.is_split_vote,
      voteText: voteText(b),
      submittedLabel: b.submitted_date
        ? b.submitted_date.replaceAll("-", "/")
        : (b.submitted_date_label ?? "未公表"),
      fieldKeys: fieldsOfBill(b).map((f) => f.key),
      fieldLabels: fieldsOfBill(b).map((f) => f.label),
      isUnpublished: b.is_unpublished,
    }));

  const sessionOptions = [...sessions].reverse().map((s) => ({
    key: s.key,
    label: s.name,
    count: bills.filter((b) => b.session === s.key).length,
  }));
  const fieldOptions = billFields.map((f) => ({
    key: f.key,
    label: f.label,
    count: billsOfField(f.key).length,
  }));
  const resultOptions = [...new Set(bills.map((b) => b.decision_result))].map(
    (label) => ({
      label,
      count: bills.filter((b) => b.decision_result === label).length,
    })
  );

  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">議案一覧</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        令和8年2月・6月・9月定例会の議案{bills.length}
        件です。会期・分野・結果・賛否が分かれたもので絞り込めます。分野は探しやすくするための表示上の整理で、公式の分類ではありません。賛否の票数は公式資料からの算出値で、投票総数（分母）を併せて表示しています。
      </p>
      <KenNav current="bills" />
      <KenBillsFilter
        bills={items}
        sessions={sessionOptions}
        fields={fieldOptions}
        results={resultOptions}
        difficulty={difficulty}
      />
    </Container>
  );
}
