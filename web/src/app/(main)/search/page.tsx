import { KenNav, PrototypeBadge } from "@/components/hiroshima-ken";
import { KenSearch, type SearchEntry } from "@/components/ken-search";
import { Container } from "@/components/layouts/container";
import {
  bills,
  fieldsOfBill,
  members,
  questionItems,
  questionSourceLabel,
  sessionByKey,
} from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

/**
 * 統合検索。seedから検索インデックスをビルド時に生成し、
 * ブラウザ側で絞り込む（静的生成のまま、サーバー検索はしない）。
 */
function buildEntries(): SearchEntry[] {
  const billEntries: SearchEntry[] = bills.map((b) => ({
    kind: "bill",
    title: b.plain_title,
    sub: `${sessionByKey(b.session)?.name ?? ""}・${b.bill_number}・${b.decision_result}`,
    href: routes.billDetail(b.slug),
    text: [
      b.name,
      b.plain_title,
      b.one_line_summary,
      b.decision_result,
      b.bill_number,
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
    href: `${routes.questions()}#${q.slug}`,
    text: [
      q.official_item_name,
      q.questioner_name,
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
    href: routes.members(),
    text: [m.name, m.name_kana ?? "", m.faction_label, m.constituency].join(
      " ",
    ),
  }));
  return [...billEntries, ...questionEntries, ...memberEntries];
}

export default function SearchPage() {
  return (
    <Container className="pb-16 pt-28 md:pt-6">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">検索</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        令和8年2月・6月・9月定例会の収録データから探します。答弁要旨の出典区分（県議会だより、録画字幕由来、正式会議録）は結果にも表示します。
      </p>
      <KenSearch entries={buildEntries()} />
      <KenNav />
    </Container>
  );
}
