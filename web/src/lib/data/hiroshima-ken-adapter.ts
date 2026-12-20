/**
 * 県seedデータを広島市版の型（BillWithContent / CouncilSession）へ変換する層。
 * ページ・コンポーネントは広島市版のまま使い、差し替えはデータだけに閉じる。
 * やさしい版/詳しい版の本文区分は県データに無いため、本文は同じ説明を使う。
 * 「詳しく」ONでは冒頭要約を公式の正式件名・審議経過に切り替え、
 * 議案詳細の全セクション冒頭に、そのセクションに関係する公式記録
 * （正式件名・会期・日付・付託委員会・賛否・出典区分・公式資料）を出し、
 * 末尾に詳しい記録を足す（推測補完しない。無い情報は「未公表」と明記）。
 */
import type { BillWithContent, FactionStance } from "@/features/bills/shared/types";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import {
  billSummaryLabel,
  bills,
  fieldsOfBill,
  formatDate,
  resolveSources,
  sessions,
  type Bill as KenBill,
} from "./hiroshima-ken";

export const kenCouncilSessions: CouncilSession[] = sessions.map((s) => ({
  id: s.slug,
  name: s.name,
  slug: s.slug,
  start_date: s.start,
  end_date: s.end,
  council_url: "https://www.pref.hiroshima.lg.jp/site/gikai/shingikekka.html",
  is_active: s.key === "sep",
  created_at: `${s.start}T00:00:00+09:00`,
  updated_at: `${s.checked}T00:00:00+09:00`,
}));

const sessionSlugByKey = new Map(sessions.map((s) => [s.key, s.slug]));
const sessionNameByKey = new Map(sessions.map((s) => [s.key, s.name]));

/** 注目の議案 = 直近（9月）定例会で賛否が分かれた全件 */
export function isFeaturedKenBill(b: KenBill): boolean {
  return b.session === "sep" && b.is_split_vote;
}

function statusOf(b: KenBill): BillWithContent["status"] {
  if (b.is_continued) return "in_committee";
  if (b.is_report) return "reported";
  if (b.decision_result === "否決") return "rejected";
  return "approved";
}

function statusNoteOf(b: KenBill): string {
  const vote =
    b.vote_total != null
      ? `（賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}）`
      : "";
  return `${b.decision_result}${vote}`;
}

function hardRecordMarkdown(b: KenBill): string {
  // 「詳しく」ON時のみ追加する公式記録の詳細。seedの公式事実だけを使い、推測補完しない。
  const srcs = resolveSources(b.source_keys);
  const lines: string[] = ["## 詳しい記録（公式資料）", ""];
  lines.push(
    `- 正式件名：${b.bill_number}「${b.name}」`,
    `- 会期：${sessionNameByKey.get(b.session) ?? b.session}`,
    `- 提出日：${b.submitted_date ? formatDate(b.submitted_date) : "未公表"}`,
    `- 議決日：${b.decision_date ? formatDate(b.decision_date) : "未公表"}`,
    `- 付託委員会：${b.committee_label ?? "未公表"}`,
    `- 結果：${b.decision_result}`
  );
  if (b.vote_total != null) {
    lines.push(
      `- 賛否：賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}${b.opposing_factions ? `（${b.opposing_factions}）` : ""}`,
      `- ※票数と投票総数は公式「議案等審議結果」PDFの会派別賛否記号と会派人数から算出した値で、公式に印字された票数ではありません。${b.vote_note ?? ""}`
    );
  } else if (b.is_report) {
    lines.push("- 報告案件のため、表決の賛否は公表されていません。");
  } else if (b.is_continued) {
    lines.push("- 継続審査中のため、表決はまだ行われていません。");
  }
  if (b.summary_source_category && billSummaryLabel[b.summary_source_category]) {
    lines.push(`- 本文の出典区分：${billSummaryLabel[b.summary_source_category]}`);
  }
  if (srcs.length) {
    lines.push("", "公式資料：", "");
    for (const src of srcs) lines.push(`- [${src.label}](${src.url})`);
  }
  lines.push("");
  return lines.join("\n");
}

/**
 * 「詳しく」ON時の冒頭要約。広島市版では要約文そのものが詳しい版の文に
 * 切り替わる。県データに本文区分は無いため、公式の正式件名と審議経過
 * （seedの公式事実のみ）で要約を組み立て、冒頭で見て分かる変化にする。
 * 推測補完はしない。
 */
export function hardSummary(b: KenBill): string {
  const session = sessionNameByKey.get(b.session) ?? b.session;
  const parts: string[] = [`${b.bill_number}「${b.name}」。`];
  const submitted = b.submitted_date
    ? `${formatDate(b.submitted_date)}に提出され`
    : "提出日は未公表で";
  const committee = b.committee_label
    ? `${b.committee_label}に付託され`
    : "付託委員会は未公表で";
  if (b.is_continued) {
    parts.push(
      `${session}で${submitted}、${committee}、現在は継続審査中です。`
    );
  } else if (b.is_report) {
    const decided = b.decision_date
      ? `${formatDate(b.decision_date)}に${b.decision_result}`
      : b.decision_result;
    parts.push(`${session}で${submitted}、${committee}、${decided}となりました。`);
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


/** 「詳しく」ON時に各セクション冒頭へ出す公式記録ブロック（引用形式） */
function hardNote(text: string): string[] {
  return [`> **詳しく（公式記録）**：${text}`, ""];
}

function voteText(b: KenBill): string {
  if (b.vote_total != null) {
    return `賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}${
      b.opposing_factions ? `（${b.opposing_factions}）` : ""
    }。票数は公式「議案等審議結果」PDFの会派別賛否記号と会派人数からの算出値で、公式に印字された票数ではありません`;
  }
  if (b.is_report) return "報告案件のため表決の賛否は未公表";
  if (b.is_continued) return "継続審査中のため表決は未実施";
  return "賛否は未公表";
}

function sourceCategoryText(b: KenBill): string {
  return b.summary_source_category && billSummaryLabel[b.summary_source_category]
    ? billSummaryLabel[b.summary_source_category]
    : "未公表";
}

function contentMarkdown(b: KenBill, difficulty: "normal" | "hard" = "normal"): string {
  const d = b.detail;
  const srcs = resolveSources(b.source_keys);
  const hard = difficulty === "hard";
  const session = sessionNameByKey.get(b.session) ?? b.session;
  const submitted = b.submitted_date ? formatDate(b.submitted_date) : "未公表";
  const decided = b.decision_date ? formatDate(b.decision_date) : "未公表";
  const committee = b.committee_label ?? "未公表";
  const official = `${b.bill_number}「${b.name}」`;
  const srcLabels = srcs.length
    ? srcs.map((src) => src.label).join("、")
    : "未公表";
  const lines: string[] = [];
  if (hard) {
    lines.push("## 概要", "", hardSummary(b), "", b.one_line_summary, "");
    lines.push(
      "※県版では、詳しく表示で各セクションの冒頭に公式記録を出しています。本文の説明は通常表示と同じものを使っています。",
      ""
    );
  } else {
    lines.push("## 概要", "", b.one_line_summary, "");
  }
  if (b.summary_source_category && billSummaryLabel[b.summary_source_category]) {
    lines.push(`※本文の出典区分：${billSummaryLabel[b.summary_source_category]}`, "");
  }
  if (d.pts?.length) {
    lines.push("## この議案のポイント", "");
    if (hard)
      lines.push(
        ...hardNote(
          `${official}。${session}、提出日${submitted}、議決日${decided}、結果は${b.decision_result}。${voteText(b)}。`
        )
      );
    for (const p of d.pts) lines.push(`- ${p}`);
    lines.push("");
  }
  if (b.detail_text) {
    if (hard)
      lines.push(
        ...hardNote(
          `以下の説明の出典区分は${sourceCategoryText(b)}です。公式資料：${srcLabels}。`
        )
      );
    lines.push(b.detail_text, "");
  }
  if (d.reason) {
    lines.push("## この議案が必要とされる理由", "");
    if (hard)
      lines.push(
        ...hardNote(
          `${official}（${session}）。理由の説明の出典区分は${sourceCategoryText(b)}で、根拠となる公式資料は${srcLabels}です。`
        )
      );
    lines.push(d.reason, "");
  }
  if (d.issues) {
    lines.push("## 主な論点", "");
    if (hard)
      lines.push(
        ...hardNote(
          `付託委員会は${committee}、提出日${submitted}、議決日${decided}、結果は${b.decision_result}。論点の要旨の出典区分は${sourceCategoryText(b)}です。${voteText(b)}。委員会での質疑の詳細本文は、収録データの範囲では未収録です。`
        )
      );
    lines.push(d.issues, "");
  }
  if (d.faq?.length) {
    lines.push("## よくある質問", "");
    if (hard)
      lines.push(
        ...hardNote(
          `${official}（${session}）についての質問です。回答の出典区分は${sourceCategoryText(b)}、公式資料は${srcLabels}です。`
        )
      );
    for (const [q, a] of d.faq) lines.push(`### ${q}`, "", a, "");
  }
  if (d.impact) {
    lines.push("## 影響を受ける可能性がある人・団体", "");
    if (hard)
      lines.push(
        ...hardNote(
          `${official}、${session}で${b.decision_result}（議決日${decided}）。影響の説明の出典区分は${sourceCategoryText(b)}です。公式資料に明記されていない影響範囲は未公表として扱い、推測で広げていません。`
        )
      );
    lines.push(d.impact, "");
  }
  const committeeSrcs = srcs.filter((s) => s.label.includes("委員会概要"));
  lines.push("## 委員会での質疑", "");
  if (hard)
    lines.push(
      ...hardNote(
        `付託委員会は${committee}。${session}、提出日${submitted}から議決日${decided}までの間に審査され、結果は${b.decision_result}でした。${
          committeeSrcs.length
            ? `委員会概要の公式資料：${committeeSrcs
                .map((src) => `[${src.label}](${src.url})`)
                .join("、")}。`
            : "この案件に紐付く委員会概要の個別リンクは未公表です。"
        }質疑の要旨の出典区分は${sourceCategoryText(b)}です。`
      )
    );
  lines.push(
    `付託委員会：${committee}。委員会での質疑の要旨は、収録データの範囲では上の「主な論点」に含まれるもの以外は未収録です。${
      committeeSrcs.length
        ? "委員会の審議概要・委員会資料・主要な質疑事項は、下の「出典・関連リンク」の委員会概要で確認できます。"
        : "常任委員会概要（審議概要・委員会資料・主要な質疑事項）は出典ページの「共通の出典」に掲載しています。"
    }`,
    ""
  );
  lines.push("## 審議結果", "");
  if (hard)
    lines.push(
      ...hardNote(
        `${official}は${session}で審議され、${decided}に${b.decision_result}となりました。${voteText(b)}。`
      )
    );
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
      `- ※票数と投票総数は公式「議案等審議結果」PDFの会派別賛否記号と会派人数から算出した値で、公式に印字された票数ではありません。${b.vote_note ?? ""}`
    );
    if (b.vote_source_url)
      lines.push(`- [公式の審議結果PDF](${b.vote_source_url})`);
  } else if (b.is_report) {
    lines.push("- 報告案件のため、表決の賛否は公表されていません。");
  } else if (b.is_continued) {
    lines.push("- 継続審査中のため、表決はまだ行われていません。");
  }
  lines.push("");
  if (srcs.length) {
    lines.push("## 出典・関連リンク", "");
    if (hard)
      lines.push(
        ...hardNote(
          `この案件の公式資料は${srcs.length}件、本文の出典区分は${sourceCategoryText(b)}です。出典は広島県議会の公式一次資料のみで、未公表のものは「未公表」と明記しています。`
        )
      );
    for (const s of srcs) lines.push(`- [${s.label}](${s.url})`);
    lines.push(
      "",
      "出典は広島県議会の公式資料のみです。未公表のものは「未公表」と明記し、推測で埋めていません。",
      ""
    );
  } else if (hard) {
    lines.push("## 出典・関連リンク", "");
    lines.push(...hardNote("この案件に紐付く公式資料リンクは未公表です。"));
  }
  if (hard) lines.push(hardRecordMarkdown(b));
  return lines.join("\n");
}

export function toBillWithContent(
  b: KenBill,
  difficulty: "normal" | "hard" = "normal"
): BillWithContent {
  const stances: FactionStance[] = (b.stances ?? []).map((s, i) => ({
    id: `${b.slug}-stance-${i}`,
    stance: s.type === "for" ? "for" : s.type === "against" ? "against" : "neutral",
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
    status_note: statusNoteOf(b),
    status_order: b.sort_order,
    council_session_id: sessionSlugByKey.get(b.session) ?? null,
    committee_id: b.committee ?? null,
    is_featured: isFeaturedKenBill(b),
    publish_status: "published",
    publish_status_order: b.sort_order,
    published_at: b.submitted_date,
    pdf_url: b.vote_source_url ?? null,
    thumbnail_url: null,
    share_thumbnail_url: null,
    created_at: `${b.submitted_date ?? "2026-01-01"}T00:00:00+09:00`,
    updated_at: "2026-12-21T00:00:00+09:00",
    bill_content: {
      id: `${b.slug}-content`,
      bill_id: b.slug,
      title: b.plain_title,
      summary: difficulty === "hard" ? hardSummary(b) : b.one_line_summary,
      content: contentMarkdown(b, difficulty),
      difficulty_level: difficulty,
      created_at: "2026-12-21T00:00:00+09:00",
      updated_at: "2026-12-21T00:00:00+09:00",
    },
    faction_stances: stances,
    tags: fieldsOfBill(b).map((f) => ({ id: f.key, label: f.label })),
    hasPublicInterview: false,
  };
}

export function kenBillsWithContent(
  difficulty: "normal" | "hard" = "normal"
): BillWithContent[] {
  return bills.map((b) => toBillWithContent(b, difficulty));
}

/** 難易度に応じた議案詳細（詳しくONで公式記録の詳細セクションが増える） */
export function kenBillWithContentById(
  id: string,
  difficulty: "normal" | "hard"
): BillWithContent | null {
  const b = bills.find((x) => x.slug === id);
  return b ? toBillWithContent(b, difficulty) : null;
}
