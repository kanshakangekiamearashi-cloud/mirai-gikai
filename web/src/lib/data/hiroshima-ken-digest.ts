/**
* 「収録データから探す案内」用のダイジェスト。
*
* seed JSON（正本はNeon）から、案件166件・質問334項目・議員63人・委員会・
* 出典区分・賛否分母の算出注記を1つのテキストにまとめる。
* チャットAPIがリクエストごとにこれを文脈としてGeminiへ渡す。
* 収録外のことは答えさせないため、出典区分と未公表・推定の明示を落とさない。
*/
import {
bills,
committees,
committeeMembers,
factions,
members,
questionItems,
questionSourceLabel,
sessions,
} from "./hiroshima-ken";

function clip(text: string | null | undefined, max: number): string {
if (!text) return "";
const t = text.replace(/\s+/g, " ").trim();
return t.length > max? `${t.slice(0, max)}…`: t;
}

let cached: string | null = null;

export function buildKenDigest(): string {
if (cached) return cached;
const lines: string[] = [];

lines.push(
"みらい議会＠広島県。令和8年2月・6月・9月・12月定例会の案件166件、代表・一般質問334項目、議員63人（定数64、名簿は公式議員名簿2026年11月4日掲載、2026年12月21日最終確認）。議案・質問の根拠は広島県議会の公式一次資料のみ（出典一覧には県公式の資料やトップ写真・広島県法規集の外部出典も含む）。12月定例会は一般質問9人の通告83項目のみで、答弁要旨は未公表（県議会だより第86号は未発行）。請願5件は不採択で、議案カードには収録していない。"
);
lines.push(
"票数と投票総数は、公式「議案等審議結果」PDFの会派別賛否記号と会派人数から算出した値で、公式に印字された票数ではない。答える際は算出値である旨を添えること。"
);
lines.push(
"答弁要旨の出典区分：県議会だより掲載の要旨33項目／本会議録画の字幕由来129項目（正式会議録ではない）／正式会議録71項目／通告項目のみで答弁要旨未収録101項目（9月18項目＋12月83項目）。録画字幕由来を正式会議録と混同しないこと。通告のみの項目は答弁内容を推測せず、未収録・未公表と答えること。9月の質問は通告ベースで100項目（県議会だより第85号掲載は75項目）。12月は代表質問がなく一般質問9人の通告83項目（大項目57）で、全項目が通告のみ。決算認定2件は9月提出で12月21日に認定（賛成58・反対2、日本共産党反対、票数は計算値）。報第20〜24号は結果未公表。"
);

for (const s of sessions) {
lines.push(
`\n会期 ${s.name} ${s.start}〜${s.end}／質問項目数の基準：${s.basis}`
);
if (s.source_note) lines.push(`収録範囲の注記：${s.source_note}`);
lines.push("■案件");
for (const b of bills.filter((x) => x.session === s.key)) {
const vote =
b.vote_for!= null
? `賛成${b.vote_for}・反対${b.vote_against}・投票総数${b.vote_total}（算出値）`
: (b.decision_result === "結果未公表"? "議決日・結果・賛否は未公表": "表決なし");
const unpublished = b.is_unpublished? "／本文未公表": "";
const inferred =
b.summary_source_category === "inferred_outlook"
? "／概要は提案見込からの推定"
: "";
lines.push(
`- [${b.slug}] ${b.bill_number}「${b.name}」${clip(b.plain_title, 80)}｜結果:${b.decision_result?? "未公表"}｜${vote}${b.opposing_factions? `｜${b.opposing_factions}`: ""}｜付託:${b.committee_label?? "不明"}${unpublished}${inferred}｜${clip(b.one_line_summary, 180)}｜詳しい版:${clip(b.detail_hard.summary, 160)}｜影響:${clip(b.detail_hard.impact, 90)}`
);
}
lines.push("■代表・一般質問");
for (const q of questionItems.filter((x) => x.session === s.key)) {
const label =
questionSourceLabel[q.source_category]?? q.source_category;
lines.push(
`- [${q.slug}] ${q.questioner_name}（${q.questioner_faction?? ""}・${q.questioner_constituency?? ""}）「${q.official_item_name}」答弁者:${q.answerer?? "未公表"}｜出典区分:${label}｜問:${clip(q.question_summary, 200)}｜答:${clip(q.answer_summary, 320)}`
);
}
}

lines.push("\n公式議員名簿2026年11月4日掲載、2026年12月21日最終確認、63人（定数64）");
for (const m of members) {
lines.push(
`- ${m.name}${m.name_kana? `（${m.name_kana}）`: ""}｜${m.faction_label}｜${m.constituency}${m.role_title? `｜${m.role_title}`: ""}`
);
}
lines.push("");
for (const f of factions) {
lines.push(
`- ${f.name} ${f.member_count}人${f.is_active? "": "（現在は解消）"}`
);
}
lines.push("");
for (const c of committees) {
const cms = committeeMembers.filter((cm) => cm.committee === c.name);
const chair = cms.find((cm) => cm.committee_role === "chair");
lines.push(
`- ${c.name}（${c.committee_type === "standing"? "常任委員会": c.committee_type}）構成${cms.length}人${chair? `・委員長${chair.member}`: ""}${clip(c.review_note, 160)? `｜${clip(c.review_note, 160)}`: ""}`
);
}

cached = lines.join("\n");
return cached;
}
