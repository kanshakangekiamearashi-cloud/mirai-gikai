/**
 * みらい議会＠呉市の表示データ。
 *
 * このJSONが表示データの正本（令和8年3月・6月・9月・12月定例会、
 * 2027-01-02最終確認）。サイトはビルド時にこれを読んで静的生成する。
 * 出典は呉市議会公式資料のみ。未公表・推定・算出値は区分を保持したまま表示する。
 */
import seed from "./kure-seed.json";

export type Session = (typeof seed.sessions)[number];
export type Bill = (typeof seed.bills)[number];
type RawQuestionItem = (typeof seed.question_items)[number];
export type QuestionItem = Omit<
  RawQuestionItem,
  "answer_summary" | "questioner_kana" | "answerer"
> & {
  answer_summary: string;
  questioner_kana: string;
  answerer: string | null;
};
export type Member = (typeof seed.members)[number];
export type Committee = (typeof seed.committees)[number];
export type Source = (typeof seed.sources)[number];

export const generatedAt = seed.generated_at;
export const sessions: Session[] = seed.sessions;
export const bills: Bill[] = seed.bills;
export const questionItems: QuestionItem[] = seed.question_items.map((q) => ({
  ...q,
  answer_summary: q.answer_summary ?? "",
  questioner_kana: q.questioner_kana ?? "",
}));
export const members: Member[] = seed.members;
export const committees: Committee[] = seed.committees;
export const committeeMembers = seed.committee_members;
export const factions = seed.factions;
export const sources: Source[] = seed.sources;

const sourceByKey = new Map(sources.map((s) => [s.source_key, s]));
export function resolveSources(keys: string[]): Source[] {
  // 同じ出典キーが重複していてもリンクは1回だけ出す
  return [...new Set(keys)]
    .map((k) => sourceByKey.get(k))
    .filter((s): s is Source => Boolean(s));
}

export function sessionBySlug(slug: string): Session | undefined {
  return sessions.find((s) => s.slug === slug);
}
export function sessionByKey(key: string): Session | undefined {
  return sessions.find((s) => s.key === key);
}
export function billsOfSession(key: string): Bill[] {
  return bills
    .filter((b) => b.session === key)
    .sort((a, b) => a.sort_order - b.sort_order);
}
export function questionsOfSession(key: string): QuestionItem[] {
  return questionItems
    .filter((q) => q.session === key)
    .sort((a, b) => a.question_order - b.question_order);
}
export function billBySlug(slug: string): Bill | undefined {
  return bills.find((b) => b.slug === slug);
}
export function questionBySlug(slug: string): QuestionItem | undefined {
  return questionItems.find((q) => q.slug === slug);
}

/** 答弁要旨の出典区分表示。録画字幕由来を正式会議録と混同しない。 */
export const questionSourceLabel: Record<string, string> = {
  council_newsletter: "確定記録（議会だより掲載の要旨）",
  plenary_recording:
    "録画字幕由来（公式記録ではありません・誤変換の可能性あり）",
  formal_minutes: "確定記録（正式会議録）",
  unpublished: "答弁未公表（通告項目のみ）",
};

/** 案件概要の出典区分表示（未公表・推定のみ値を持つ）。 */
export const billSummaryLabel: Record<string, string> = {
  unpublished: "未公表（公式資料に本文の掲載がありません）",
  inferred_outlook: "推定（提案見込事項からの推定で、本文は未公表です）",
};

export function formatDate(iso: string | null): string {
  if (!iso) return "未公表";
  const [y, m, d] = iso.split("-");
  return `${y}年${Number(m)}月${Number(d)}日`;
}

/**
 * 分野タグ（13分野）。
 * 付け方は案件の正式件名とやさしい見出しの語に基づく機械的な規則で、
 * 全171件に1つ以上付く。複数分野にまたがる案件は複数付ける。
 * どの分野にも当たらない案件は「行政・議会」に入れる。
 * 分野は表示上の整理であり、公式の分類ではない。
 */
export type BillField = {
  key: string;
  label: string;
  description: string;
  pattern: RegExp;
};

export const billFields: BillField[] = [
  {
    key: "budget",
    label: "予算・決算💴",
    description: "予算、補正予算、決算、市税に関する議案",
    pattern:
      /予算|決算|市税|消費税|基金|繰越|証紙|証票|公債|管理事務費|地方財政|地方税|財源/,
  },
  {
    key: "education",
    label: "子育て・教育🏫",
    description: "子育て支援、保育、学校教育に関する議案",
    pattern:
      /教育|学校|児童|保育|高等学校|奨学金|私学|技術専門校|技術短期大学校|母子・父子|学び|大学|授業料/,
  },
  {
    key: "health",
    label: "医療・健康🏥",
    description: "医療、保健、病院に関する議案",
    pattern: /病院|医療|国民健康保険|食品衛生/,
  },
  {
    key: "welfare",
    label: "福祉・介護🤝",
    description: "高齢者福祉、介護、障害者支援、生活支援に関する議案",
    pattern: /福祉|介護|寡婦|社会福祉/,
  },
  {
    key: "peace",
    label: "平和🕊️",
    description: "平和行政、核兵器廃絶に関する議案",
    pattern: /核兵器|非核|平和|被爆/,
  },
  {
    key: "disaster",
    label: "防災・安全☔",
    description: "防災、警察、災害対策に関する議案",
    pattern:
      /減災|防災|公安委員会|警察|消防|災害|耐震|堤体|ため池|安全対策|金属盗|除雪/,
  },
  {
    key: "town",
    label: "まちづくり・住宅🏗️",
    description: "都市計画、住宅、土地造成に関する議案",
    pattern: /市営住宅|住宅|都市計画|景観|土地造成|被服支廠/,
  },
  {
    key: "infra",
    label: "交通・水道・インフラ🚌",
    description: "道路、橋、港湾、下水道に関する議案",
    pattern: /道路|高速道路|港湾|上下水道|橋|トンネル|工事請負|国道|池地区/,
  },
  {
    key: "environment",
    label: "環境・脱炭素🌱",
    description: "環境、森林、脱炭素に関する議案",
    pattern: /環境|脱炭素|林道|緑化/,
  },
  {
    key: "industry",
    label: "産業・観光🏭",
    description: "産業振興、雇用、農林水産業に関する議案",
    pattern:
      /中小企業|水産|かき|カキ|農村|農林|商工|労働|信用保証|酒類|軽油|原油|造船|空港|養殖|金属くず|産業技術交流/,
  },
  {
    key: "community",
    label: "地域・市民生活🏘️",
    description: "地域づくり、文化、スポーツに関する議案",
    pattern: /地域再生|中山間|文化|スポーツ|文化|一極集中/,
  },
  {
    key: "digital",
    label: "デジタル🖥️",
    description: "デジタル化、情報通信の利用に関する議案",
    pattern: /情報通信|個人番号|個人情報|情報システム|SNS/,
  },
  {
    key: "admin",
    label: "行政・議会🏛️",
    description: "行政手続、人事、議会運営、その他の行政に関する議案",
    pattern:
      /議会|選挙区|議員の定数|人事委員会|職員の|手当|任命の同意|選任の同意|訴え|和解|損害賠償|監査|附属機関|公益認定|証明事務|事務を市町|副市長|会議規則|指定管理|定款|財産|上告|収用委員会/,
  },
];

const adminField = billFields[billFields.length - 1];

export function fieldsOfBill(bill: Bill): BillField[] {
  const text = `${bill.name} ${bill.plain_title}`;
  const matched = billFields.filter((f) => f.pattern.test(text));
  return matched.length > 0 ? matched : [adminField];
}

export function fieldByKey(key: string): BillField | undefined {
  return billFields.find((f) => f.key === key);
}

export function billsOfField(key: string): Bill[] {
  return bills.filter((b) => fieldsOfBill(b).some((f) => f.key === key));
}
