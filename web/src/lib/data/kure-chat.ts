/**
 * AIチャットの根拠付け・次質問候補・未回答分類（呉市版）。
 *
 * 公式資料リンクはモデルにURLを生成させず、サーバー側で
 * 「回答・質問で言及された案件／質問項目」と「議案詳細から開いた場合の
 * 対象議案」に対応する出典（seedのsource_keys → sources 355件）を
 * 特定して付ける。URL捏造を防ぐため、ここで解決できたものだけを出す。
 */
import {
  type Bill,
  bills,
  questionItems,
  questionSourceLabel,
  resolveSources,
  sessionByKey,
} from "./kure";

export type ChatSource = { label: string; url: string };

const MAX_SOURCES = 6;

/** metadataの議案ID（seedのslug）または議案名から対象議案を特定する */
export function findBillByContext(
  id: unknown,
  name: unknown
): Bill | undefined {
  if (typeof id === "string" && id) {
    const byId = bills.find((b) => b.slug === id);
    if (byId) return byId;
  }
  if (typeof name === "string" && name) {
    return bills.find(
      (b) => b.name === name || b.plain_title === name || b.bill_number === name
    );
  }
  return undefined;
}

/**
 * テキスト中で言及されている案件を、出現順に返す。
 * 議案番号（議第141号／会議第6号／請議第1号など）は年間で一意。
 * 正式件名・やさしい見出しの部分一致も拾う。
 */
export function findMentionedBills(text: string): Bill[] {
  if (!text) return [];
  const found: Array<{ bill: Bill; index: number; byNumber: boolean }> = [];
  for (const bill of bills) {
    let index = -1;
    let byNumber = false;
    const numberCore = bill.bill_number.replace(/議案$/, "");
    for (const [needle, isNumber] of [
      [bill.bill_number, true],
      [numberCore, true],
      [bill.name, false],
    ] as const) {
      if (needle.length >= 4) {
        // 「議第14号」が「議第141号」に前方一致しないよう直後に数字が続く場合は除き、
        // 「会議第6号」「請議第1号」「諮議第1号」「委員会提出議案第2号」の内側にある
        // 「議第6号」等へ誤一致しないよう、番号の直前に漢字が続く場合も除く。
        const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const m = new RegExp(
          isNumber
            ? `(?<![\u4e00-\u9fff])${escaped}(?!\\d)`
            : `${escaped}(?!\\d)`
        ).exec(text);
        const i = m ? m.index : -1;
        if (i >= 0) {
          if (isNumber) byNumber = true;
          if (index < 0 || i < index) index = i;
        }
      }
    }
    if (index < 0 && bill.plain_title && bill.plain_title.length >= 8) {
      const i = text.indexOf(bill.plain_title);
      if (i >= 0) index = i;
    }
    if (index >= 0) found.push({ bill, index, byNumber });
  }
  // 同じ正式件名の議案が複数会期にある場合、
  // 議案番号で特定できた議案と同名の別議案を件名一致だけで拾わない。
  // 拾うと別会期の出典が混入するため。
  const numberMatched = found.filter((f) => f.byNumber);
  const filtered =
    numberMatched.length === 0
      ? found
      : found.filter(
          (f) =>
            f.byNumber ||
            !numberMatched.some(
              (n) =>
                n.bill.name === f.bill.name ||
                (n.bill.plain_title &&
                  n.bill.plain_title === f.bill.plain_title)
            )
        );
  return filtered.sort((a, b) => a.index - b.index).map((f) => f.bill);
}

/** テキスト中で言及されている質問項目（公式項目名の部分一致） */
function findMentionedQuestions(text: string) {
  if (!text) return [];
  return questionItems
    .map((q) => ({ q, index: text.indexOf(q.official_item_name) }))
    .filter((f) => f.q.official_item_name.length >= 6 && f.index >= 0)
    .sort((a, b) => a.index - b.index)
    .map((f) => f.q);
}

export function isNotFoundReply(reply: string): boolean {
  // モデルが言い換えた場合（「収録データには〜載っていません」等）も
  // 収録外として扱い、出典付与・次質問・未回答記録の判定を一致させる
  return /収録データに(は[^。]{0,40})?(ありません|載っていません|含まれていません|ない)/.test(
    reply
  );
}

/** 出典の優先順位（議決結果・だよりを先に、提出議案一覧は後ろに） */
function sourceRank(label: string): number {
  if (label.includes("審議結果")) return 0;
  if (label.includes("議会だより")) return 1;
  if (label.includes("議案その") || label.includes("議案書")) return 2;
  if (label.includes("説明要旨")) return 3;
  if (label.includes("概要")) return 4;
  if (label.includes("提出議案")) return 6;
  return 5;
}

function sourcesOf(keys: string[]): ChatSource[] {
  return resolveSources(keys)
    .map((s) => ({ label: s.label, url: s.url }))
    .sort((a, b) => sourceRank(a.label) - sourceRank(b.label));
}

/**
 * 回答の根拠になった公式資料を特定する。
 * - 議案詳細から開いた場合は対象議案の出典を先頭に置く
 *   （ただし「収録データにありません」だけの回答には付けない）。
 * - 回答・質問で言及された案件／質問項目の出典を続ける。
 * - URLで重複排除し、上限件数まで。
 */
export function collectGroundingSources(args: {
  reply: string;
  question: string;
  billContext?: Bill;
}): ChatSource[] {
  const { reply, question, billContext } = args;
  const notFound = isNotFoundReply(reply);
  const ordered: ChatSource[] = [];
  const seen = new Set<string>();
  const push = (list: ChatSource[]) => {
    for (const s of list) {
      if (!seen.has(s.url) && ordered.length < MAX_SOURCES) {
        seen.add(s.url);
        ordered.push(s);
      }
    }
  };

  const mentioned = findMentionedBills(reply);
  if (billContext && !notFound) {
    push(sourcesOf(billContext.source_keys ?? []));
  }
  for (const bill of mentioned) {
    if (bill.slug !== billContext?.slug) {
      push(sourcesOf(bill.source_keys ?? []));
    }
  }
  // 質問側でだけ言及された案件も、回答が収録内なら根拠として扱う
  if (!notFound) {
    for (const bill of findMentionedBills(question)) {
      if (
        bill.slug !== billContext?.slug &&
        !mentioned.some((m) => m.slug === bill.slug)
      ) {
        push(sourcesOf(bill.source_keys ?? []));
      }
    }
    for (const q of [
      ...findMentionedQuestions(reply),
      ...findMentionedQuestions(question),
    ]) {
      push(sourcesOf(q.source_keys ?? []));
    }
  }
  return ordered;
}

/** 回答末尾に付ける公式資料リンク（Markdown）。出典が無ければ空文字 */
export function formatSourcesMarkdown(sources: ChatSource[]): string {
  if (sources.length === 0) return "";
  const lines = sources.map(
    (s) => `- [${s.label.replace(/[[\]]/g, "")}](${s.url})`
  );
  return `\n\n**公式資料**\n${lines.join("\n")}`;
}

/**
 * 議案詳細から開いた場合に、その議案を前提として答えるための材料。
 * 詳しい版（detail_hard）の全文・賛否・出典区分を優先材料として渡す。
 * URLは渡さない（リンクはサーバー側で付ける）。
 */
export function buildBillFocus(bill: Bill): string {
  const session = sessionByKey(bill.session);
  const hard = bill.detail_hard;
  const vote =
    bill.vote_for != null
      ? `賛成${bill.vote_for}・反対${bill.vote_against}・投票総数${bill.vote_total}（公式「議案等審議結果」PDFの会派別賛否記号と会派人数からの算出値。公式に印字された票数ではない）`
      : "表決なし";
  const lines = [
    `対象の議案は ${bill.bill_number}「${bill.name}」（${session?.name ?? bill.session}）。利用者はこの議案の詳細ページから質問している。質問がこの議案に関する限り、この議案を前提に答えること。別の案件・質問について聞かれた場合はそちらを優先すること。`,
    `やさしい見出し: ${bill.plain_title}`,
    `結果: ${bill.decision_result ?? "未公表"}／賛否: ${vote}${
      bill.opposing_factions ? `／反対: ${bill.opposing_factions}` : ""
    }／付託: ${bill.committee_label ?? "不明"}`,
  ];
  if (bill.is_unpublished) {
    lines.push("注意: この案件は本文未公表。未公表であることを明記すること。");
  }
  if (bill.summary_source_category === "inferred_outlook") {
    lines.push(
      "注意: 概要は提案見込からの推定。推定であることを明記すること。"
    );
  }
  lines.push(
    `詳しい版の要約: ${hard.summary}`,
    `ポイント: ${hard.points.join(" ")}`,
    `理由・背景: ${hard.reason}`,
    `論点・質疑: ${hard.issues}`,
    `影響: ${hard.impact}`,
    `委員会: ${hard.committee}`
  );
  for (const [q, a] of hard.faq) {
    lines.push(`よくある質問「${q}」への答え: ${a}`);
  }
  const labels = resolveSources(bill.source_keys ?? []).map((s) => s.label);
  if (labels.length > 0) {
    lines.push(
      `この議案の公式資料: ${labels.join("、")}（リンクはサーバーが回答末尾に付けるので、URLは書かないこと）`
    );
  }
  return lines.join("\n");
}

/** 回答の後にボタンで出す「次に聞けること」。文脈に応じてサーバー側で生成する */
export function buildSuggestions(args: {
  question: string;
  reply: string;
  billContext?: Bill;
}): string[] {
  const { question, reply, billContext } = args;
  const target = billContext ?? findMentionedBills(reply)[0];
  if (target && !isNotFoundReply(reply)) {
    const list = [
      target.vote_for != null && target.is_split_vote
        ? `${target.bill_number}の賛否はどう分かれましたか？`
        : `${target.bill_number}はどう決まりましたか？`,
      "この議案は私にどんな影響がありますか？",
      "この議案の公式資料はどれですか？",
    ];
    const filtered = list.filter((s) => s !== question.trim());
    if (filtered.length < 3) {
      filtered.push("令和8年12月定例会で賛否が分かれた議案は？");
    }
    return filtered.slice(0, 3);
  }
  if (isNotFoundReply(reply)) {
    return [
      "令和8年12月定例会で賛否が分かれた議案は？",
      "予算に関する議案を教えて",
      "代表・一般質問ではどんなことが聞かれましたか？",
    ];
  }
  if (/質問|答弁/.test(question)) {
    return [
      "令和8年12月定例会の質問項目を教えて",
      "答弁の出典区分（だより・録画字幕・会議録）とは？",
      "予算に関する議案を教えて",
    ];
  }
  if (/議員|会派|委員/.test(question)) {
    return [
      "会派ごとの議員数を教えて",
      "委員会にはどんなものがありますか？",
      "令和8年12月定例会で賛否が分かれた議案は？",
    ];
  }
  return [
    "令和8年12月定例会で賛否が分かれた議案は？",
    "予算に関する議案を教えて",
    "代表・一般質問ではどんなことが聞かれましたか？",
  ];
}

/**
 * 答えられなかった質問の分類。
 * 質問文そのものは記録しない。分類と、事前に決めた語彙リストに
 * 一致したキーワードだけを返す（自由文・個人情報は残らない）。
 */
const UNANSWERED_CATEGORIES: Array<{
  category: string;
  terms: string[];
}> = [
  {
    category: "天気・生活情報",
    terms: [
      "天気",
      "気温",
      "雨",
      "雪",
      "地震",
      "台風",
      "交通",
      "電車",
      "バス",
      "病院の場所",
    ],
  },
  {
    category: "未収録の会期・最新情報",
    terms: ["最新", "今日", "明日", "今週", "来月", "来年", "次回"],
  },
  {
    category: "他自治体・国政",
    terms: [
      "広島市",
      "呉市",
      "福山市",
      "東広島市",
      "市議会",
      "町議会",
      "国会",
      "政府",
      "首相",
      "他県",
    ],
  },
  {
    category: "選挙・議員個人",
    terms: [
      "選挙",
      "当選",
      "落選",
      "候補",
      "支持率",
      "年収",
      "給料",
      "報酬",
      "資産",
    ],
  },
  {
    category: "金額・予算の詳細",
    terms: [
      "いくら",
      "金額",
      "予算",
      "税金",
      "補助金",
      "給付金",
      "申請",
      "手続き",
    ],
  },
  {
    category: "議会の仕組み・日程",
    terms: [
      "傍聴",
      "日程",
      "いつから",
      "いつまで",
      "定数",
      "任期",
      "議長",
      "委員会",
    ],
  },
];

export function classifyUnanswered(question: string): {
  category: string;
  keywords: string[];
} {
  const keywords: string[] = [];
  let category = "その他収録外";
  for (const entry of UNANSWERED_CATEGORIES) {
    const matched = entry.terms.filter((t) => question.includes(t));
    if (matched.length > 0) {
      if (category === "その他収録外") category = entry.category;
      keywords.push(...matched);
    }
  }
  return { category, keywords: [...new Set(keywords)].slice(0, 5) };
}

/** 質問項目の出典区分ラベル（ダイジェスト・材料用） */
export function questionSourceText(category: string): string {
  return questionSourceLabel[category] ?? category;
}
