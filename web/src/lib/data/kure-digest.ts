/**
 * 「収録データから探す案内」用のダイジェスト。
 *
 * seed JSONから、案件171件・質問172項目・議員32人・委員会・
 * 出典区分・賛否分母の算出注記を1つのテキストにまとめる。
 * チャットAPIがリクエストごとにこれを文脈としてGeminiへ渡す。
 * 収録外のことは答えさせないため、出典区分と未公表・推定の明示を落とさない。
 */
import {
  bills,
  committeeMembers,
  committees,
  factions,
  members,
  questionItems,
  questionSourceLabel,
  sessions,
} from "./kure";

function clip(text: string | null | undefined, max: number): string {
  if (!text) return "";
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}

let cached: string | null = null;

export function buildKureDigest(): string {
  if (cached) return cached;
  const lines: string[] = [];

  lines.push(
    "みらい議会＠呉市（試作版）。令和8年3月・6月・9月・12月定例会の案件171件、代表・一般質問172項目、議員32人（定数32・欠員なし、最終確認日2027年1月2日）、出典355件。議案・質問の根拠は呉市議会の公式一次資料のみ。12月定例会の質問37項目は答弁要旨が未公表のため通告項目のみ。9月の決算認定20件は議会だより第39号で認定が確認できたため認定として収録（議決日は会議録で未確認）。"
  );
  lines.push(
    "会期別の件数（集計の答えはこの数を使うこと）：議案は3月定例会57件・6月定例会42件・9月定例会45件・12月定例会27件（合計171件）。代表・一般質問は3月31項目・6月58項目・9月46項目・12月37項目（合計172項目）。議員32人、出典355件。"
  );
  lines.push(
    "票数と投票総数は、公式の議員別賛否表を数えた計算値で、公式に印字された票数ではない。分母は議長を除く31人（欠席時は28〜30人）。答える際は計算値である旨を添えること。"
  );
  lines.push(
    "答弁要旨の出典区分：本会議録画の字幕由来89項目（3月・6月、正式会議録ではない）／正式会議録27項目・議会だより第39号19項目（9月）／通告項目のみで答弁要旨未収録37項目（12月）。録画字幕由来を正式会議録と混同しないこと。通告のみの項目は答弁内容を推測せず、未収録・未公表と答えること。"
  );

  for (const s of sessions) {
    lines.push(
      `\n会期 ${s.name} ${s.start}〜${s.end}／質問項目数の基準：${s.basis}`
    );
    if (s.source_note) lines.push(`収録範囲の注記：${s.source_note}`);
    lines.push("■案件");
    for (const b of bills.filter((x) => x.session === s.key)) {
      const vote =
        b.vote_for != null
          ? `賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}（算出値）`
          : b.decision_result === "結果未公表"
            ? "議決日・結果・賛否は未公表"
            : "表決なし";
      const unpublished = b.is_unpublished ? "／本文未公表" : "";
      const inferred =
        b.summary_source_category === "inferred_outlook"
          ? "／概要は提案見込からの推定"
          : "";
      lines.push(
        `- [${b.slug}] ${b.bill_number}「${b.name}」${clip(b.plain_title, 80)}｜結果:${b.decision_result ?? "未公表"}｜${vote}${b.opposing_factions ? `｜${b.opposing_factions}` : ""}｜付託:${b.committee_label ?? "不明"}${unpublished}${inferred}｜${clip(b.one_line_summary, 180)}｜詳しい版:${clip(b.detail_hard.summary, 160)}｜影響:${clip(b.detail_hard.impact, 90)}`
      );
    }
    lines.push("■代表・一般質問");
    for (const q of questionItems.filter((x) => x.session === s.key)) {
      const label = questionSourceLabel[q.source_category] ?? q.source_category;
      lines.push(
        `- [${q.slug}] ${q.questioner_name}（${q.questioner_faction ?? ""}・${q.questioner_constituency ?? ""}）「${q.official_item_name}」答弁者:${q.answerer ?? "未公表"}｜出典区分:${label}｜問:${clip(q.question_summary, 200)}｜答:${clip(q.answer_summary, 320)}`
      );
    }
  }

  lines.push("\n公式議員名簿、2027年1月2日最終確認、32人（定数32）");
  for (const m of members) {
    lines.push(
      `- ${m.name}${m.name_kana ? `（${m.name_kana}）` : ""}｜${m.faction_label}｜${m.constituency}${m.role_title ? `｜${m.role_title}` : ""}`
    );
  }
  lines.push("");
  for (const f of factions) {
    lines.push(
      `- ${f.name} ${f.member_count}人${f.is_active ? "" : "（現在は解消）"}`
    );
  }
  lines.push("");
  for (const c of committees) {
    const cms = committeeMembers.filter((cm) => cm.committee === c.name);
    const chair = cms.find((cm) => cm.committee_role === "chair");
    lines.push(
      `- ${c.name}（${c.committee_type === "standing" ? "常任委員会" : c.committee_type}）構成${cms.length}人${chair ? `・委員長${chair.member}` : ""}${clip(c.review_note, 160) ? `｜${clip(c.review_note, 160)}` : ""}`
    );
  }

  cached = lines.join("\n");
  return cached;
}
