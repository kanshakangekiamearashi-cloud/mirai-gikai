/**
 * 呉市seedデータを共通の型（BillWithContent / CouncilSession）へ変換する層。
 * ページ・コンポーネントは共通のまま使い、差し替えはデータだけに閉じる。
 * やさしい版(detail_easy)/詳しい版(detail_hard)は171件全件を書き分け済み
 * （金額・対象・時期は呉市公式一次資料で裏取り）。
 * 「詳しく」トグルで要約・本文そのものが切り替わる。推測補完せず、
 * 未公表・推定・賛否の算出注記は両版に明記する。
 * 結果バッジは status（色・進捗用）とは別に status_label へ公式の
 * decision_result をそのまま渡し、「同意」等を「可決」と誤表示しない。
 */
import type {
  BillWithContent,
  FactionStance,
} from "@/features/bills/shared/types";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { billImageSlugs } from "./bill-image-manifest";
import {
  billSummaryLabel,
  bills,
  fieldsOfBill,
  formatDate,
  generatedAt,
  type Bill as KureBill,
  resolveSources,
  sessions,
} from "./kure";

export const kureCouncilSessions: CouncilSession[] = sessions.map((s) => ({
  id: s.slug,
  name: s.name,
  slug: s.slug,
  start_date: s.start,
  end_date: s.end,
  council_url: "https://www.city.kure.lg.jp/site/gikai/",
  is_active: s.key === "dec",
  created_at: `${s.start}T00:00:00+09:00`,
  updated_at: `${s.checked}T00:00:00+09:00`,
}));

const sessionSlugByKey = new Map(sessions.map((s) => [s.key, s.slug]));
const sessionNameByKey = new Map(sessions.map((s) => [s.key, s.name]));

/** 注目の議案 = 直近（12月）定例会で賛否が分かれた全件（決算認定2件は9月提出分なので含めない） */
export function isFeaturedKureBill(b: KureBill): boolean {
  return b.session === "dec" && b.is_split_vote;
}

export function statusOf(b: KureBill): BillWithContent["status"] {
  if (b.is_continued) return "in_committee";
  if (b.is_report || b.decision_result === "報告終了") return "reported";
  if (b.decision_result === "否決" || b.decision_result === "不採択") {
    return "rejected";
  }
  if (b.decision_result === "未公表") return "preparing";
  // 可決・同意・承認・決定・当選・異議なしと答申などは色だけ approved 系にし、
  // 表示ラベルは status_label（decision_result そのまま）で出し分ける。
  return "approved";
}

function statusNoteOf(b: KureBill): string {
  const vote =
    b.vote_total != null
      ? `（賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}）`
      : "";
  return `${b.decision_result}${vote}`;
}

/**
 * 「詳しく」ON時の冒頭要約。広島市版では要約文そのものが詳しい版の文に
 * 切り替わる。県データに本文区分は無いため、公式の正式件名と審議経過
 * （seedの公式事実のみ）で要約を組み立て、冒頭で見て分かる変化にする。
 * 推測補完はしない。
 */
export function hardSummary(b: KureBill): string {
  if (b.detail_hard?.summary) return b.detail_hard.summary;
  const session = sessionNameByKey.get(b.session) ?? b.session;
  const parts: string[] = [`${b.bill_number}「${b.name}」。`];
  const submitted = b.submitted_date
    ? `${formatDate(b.submitted_date)}に提出され`
    : "提出日は収録した資料では確認できておらず";
  const committee = b.committee_label
    ? `${b.committee_label}に付託され`
    : "付託委員会は収録した資料では確認できておらず";
  if (b.is_continued) {
    parts.push(`${session}で${submitted}、${committee}、現在は審査中です。`);
  } else if (b.is_report) {
    const decided = b.decision_date
      ? `${formatDate(b.decision_date)}に${b.decision_result}`
      : b.decision_result;
    parts.push(
      `${session}で${submitted}、${committee}、${decided}となりました。`
    );
  } else {
    const decided = b.decision_date
      ? `${formatDate(b.decision_date)}に${b.decision_result}`
      : b.decision_result;
    const vote =
      b.vote_total != null
        ? `（賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}、票数は公式資料からの算出値）`
        : "";
    parts.push(
      `${session}で${submitted}、${committee}、${decided}${vote}となりました。`
    );
  }
  return parts.join("");
}

function contentMarkdown(
  b: KureBill,
  difficulty: "normal" | "hard" = "normal"
): string {
  const hard = difficulty === "hard";
  const d = hard ? b.detail_hard : b.detail_easy;
  const srcs = resolveSources(b.source_keys);
  const session = sessionNameByKey.get(b.session) ?? b.session;
  const submitted = b.submitted_date ? formatDate(b.submitted_date) : "未公表";
  const decided = b.decision_date ? formatDate(b.decision_date) : "未公表";
  const lines: string[] = [];
  lines.push("## 概要", "", d?.summary ?? b.one_line_summary, "");
  if (
    b.summary_source_category &&
    billSummaryLabel[b.summary_source_category]
  ) {
    lines.push(
      `※本文の出典区分：${billSummaryLabel[b.summary_source_category]}`,
      ""
    );
  }
  if (d?.points?.length) {
    lines.push("## この議案のポイント", "");
    for (const p of d.points) lines.push(`- ${p}`);
    lines.push("");
  }
  if (d?.reason) {
    lines.push("## この議案が必要とされる理由", "", d.reason, "");
  }
  if (d?.issues) {
    lines.push("## 主な論点", "", d.issues, "");
  }
  if (d?.faq?.length) {
    lines.push("## よくある質問", "");
    for (const [q, a] of d.faq) lines.push(`### ${q}`, "", a, "");
  }
  if (d?.impact) {
    lines.push("## 影響を受ける可能性がある人・団体", "", d.impact, "");
  }
  lines.push("## 委員会での質疑", "");
  lines.push(
    d?.committee ??
      `付託委員会：${b.committee_label ?? "未公表"}。委員会での質疑の要旨は未収録です。`,
    ""
  );
  const committeeSrcs = srcs.filter((src) => src.label.includes("委員会概要"));
  if (committeeSrcs.length) {
    lines.push(
      `委員会の審議概要・委員会資料・主要な質疑事項は、${committeeSrcs
        .map((src) => `[${src.label}](${src.url})`)
        .join("、")}で確認できます。`,
      ""
    );
  }
  lines.push("## 審議結果", "");
  lines.push(
    `- 会期：${session}`,
    `- 案件番号：${b.bill_number}`,
    `- 提出日：${submitted}`,
    `- 議決日：${decided}`,
    `- 結果：${b.decision_result}`
  );
  if (b.vote_total != null) {
    lines.push(
      `- 賛否：賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}${b.opposing_factions ? `（${b.opposing_factions}）` : ""}`,
      `- ※票数と投票総数は公式「議案等審議結果」PDFの会派別賛否記号と会派人数から算出した値で、公式に印字された票数ではありません。${(b.vote_note ?? "").replace(/^公式「議案等審議結果」PDFの会派別賛否記号と会派人数から算出。/, "")}`
    );
  } else if (b.is_report) {
    lines.push("- 報告案件のため、表決の賛否は公表されていません。");
  } else if (b.is_continued) {
    lines.push("- 審査中のため、表決はまだ行われていません。");
  }
  lines.push("");
  if (srcs.length) {
    lines.push("## 出典・関連リンク", "");
    for (const src of srcs) lines.push(`- [${src.label}](${src.url})`);
    lines.push(
      "",
      "議案・質問の根拠は呉市議会の公式一次資料のみです。未公表のものは「未公表」と明記し、推測で埋めていません。",
      ""
    );
  }
  return lines.join("\n");
}

export function toBillWithContent(
  b: KureBill,
  difficulty: "normal" | "hard" = "normal"
): BillWithContent {
  const stances: FactionStance[] = (
    (b.stances ?? []) as Array<{ type: string; faction_label: string }>
  ).map((s, i) => ({
    id: `${b.slug}-stance-${i}`,
    stance:
      s.type === "for" ? "for" : s.type === "against" ? "against" : "neutral",
    comment: null,
    faction: {
      id: s.faction_label,
      name: s.faction_label,
      display_name: s.faction_label,
      sort_order: i,
    },
  }));
  return {
    id: b.slug,
    bill_number: b.bill_number,
    name: `${b.bill_number}「${b.name}」`,
    status: statusOf(b),
    status_label: b.decision_result,
    status_note: statusNoteOf(b),
    status_order: b.sort_order,
    council_session_id: sessionSlugByKey.get(b.session) ?? null,
    committee_id: b.committee ?? null,
    is_featured: isFeaturedKureBill(b),
    publish_status: "published",
    publish_status_order: b.sort_order,
    published_at: b.submitted_date,
    pdf_url: b.vote_source_url ?? null,
    thumbnail_url: billImageSlugs.has(b.slug)
      ? `/images/bills/${b.slug}.webp`
      : `/images/bills/field-${fieldsOfBill(b)[0]?.key ?? "admin"}.webp`,
    share_thumbnail_url: null,
    created_at: `${b.submitted_date ?? "2026-01-01"}T00:00:00+09:00`,
    updated_at: `${generatedAt}T12:00:00+09:00`,
    bill_content: {
      id: `${b.slug}-content`,
      bill_id: b.slug,
      title: b.plain_title,
      summary: difficulty === "hard" ? hardSummary(b) : b.one_line_summary,
      content: contentMarkdown(b, difficulty),
      difficulty_level: difficulty,
      created_at: `${generatedAt}T12:00:00+09:00`,
      updated_at: `${generatedAt}T12:00:00+09:00`,
    },
    faction_stances: stances,
    tags: fieldsOfBill(b).map((f) => ({ id: f.key, label: f.label })),
    hasPublicInterview: false,
  };
}

export function kureBillsWithContent(
  difficulty: "normal" | "hard" = "normal"
): BillWithContent[] {
  return bills.map((b) => toBillWithContent(b, difficulty));
}

/** 難易度に応じた議案詳細（詳しくONで要約・本文そのものが詳しい版に切り替わる） */
export function kureBillWithContentById(
  id: string,
  difficulty: "normal" | "hard"
): BillWithContent | null {
  const b = bills.find((x) => x.slug === id);
  return b ? toBillWithContent(b, difficulty) : null;
}
