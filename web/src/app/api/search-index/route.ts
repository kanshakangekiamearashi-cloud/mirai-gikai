import type { SearchEntry } from "@/components/kure-search";
import {
  bills,
  fieldsOfBill,
  members,
  questionItems,
  questionSourceLabel,
  sessionByKey,
} from "@/lib/data/kure";
import { routes } from "@/lib/routes";

/**
 * 統合検索のインデックス。検索ページのHTMLに全件を埋め込むと約500KBに
 * なるため、静的JSONとして分離し、検索入力時にブラウザが取得する。
 * title/sub と重複する語は text に入れない（検索側で連結して照合する）。
 */
export const dynamic = "force-static";

function buildEntries(): SearchEntry[] {
  const billEntries: SearchEntry[] = bills.map((b) => ({
    kind: "bill",
    title: b.plain_title,
    sub: `${sessionByKey(b.session)?.name ?? ""}・${b.bill_number}・${b.decision_result}`,
    href: routes.billDetail(b.slug),
    text: [
      b.name,
      b.one_line_summary,
      b.committee_label ?? "",
      ...(b.detail_easy?.points ?? []),
      b.detail_easy?.reason ?? "",
      ...(b.detail_hard?.points ?? []),
      fieldsOfBill(b)
        .map((f) => f.label)
        .join(" "),
    ].join(" "),
  }));
  const questionEntries: SearchEntry[] = questionItems.map((q) => ({
    kind: "question",
    title: q.official_item_name,
    sub: `${sessionByKey(q.session)?.name ?? ""}・${q.questioner_name}議員（${q.questioner_faction}）・${
      questionSourceLabel[q.source_category] ?? q.source_category
    }`,
    href: `${routes.questions()}?session=${q.session}#${q.slug}`,
    text: [
      q.questioner_kana ?? "",
      q.question_summary ?? "",
      q.answer_summary ?? "",
      q.answerer ?? "",
    ].join(" "),
  }));
  const memberEntries: SearchEntry[] = members.map((m) => ({
    kind: "member",
    title: m.name,
    sub: `${m.faction_label}・${m.constituency}${m.role_title ? `・${m.role_title}` : ""}`,
    href: `${routes.members()}#member-${m.name}`,
    text: [
      m.name_kana ?? "",
      m.faction_full,
      ...(m.special_committees ?? []),
    ].join(" "),
  }));
  return [...billEntries, ...questionEntries, ...memberEntries];
}

export function GET() {
  return Response.json(buildEntries(), {
    headers: {
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
