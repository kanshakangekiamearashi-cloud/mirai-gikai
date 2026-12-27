/**
 * 議案詳細の「関連する代表・一般質問」の紐付け。
 *
 * 本家（team-mirai/mirai-gikai）の質疑表示は人手キュレーション前提で、
 * 県版 seed には議案→質問の参照が無い。無理な自動紐付けで誤った関係を
 * 示さないため、次の保守的な規則だけを使う。
 *
 * - 同じ会期の質問だけを対象にする（別会期の質問は出さない）
 * - 議案の正式件名かやさしい見出し（plain_title）に含まれる「主題の語」が、
 *   質問の公式項目名にもそのまま含まれる場合だけ関連とする
 * - 主題の語は下記の特定性の高い語だけに限る。「予算」「条例」「教育」
 *   のような一般語では紐付けない（関係が薄いものを出さない）
 * - 当初予算の代表質問だけは、一般会計の当初予算案（補正・特別会計を
 *   除く）に限り「当初予算」の語で紐付ける
 *
 * これは「議案そのものへの質疑」ではなく「同じ主題を扱った質問」であり、
 * 表示側でもその旨を明記する。委員会質疑は議案本文の「委員会での質疑」
 * 見出し側で扱う。
 */
import {
  type Bill,
  bills,
  type QuestionItem,
  questionItems,
} from "./hiroshima-ken";

/**
 * 主題の語。特定の制度・施設・政策を指す語だけを入れる。
 * 新しい会期のデータを足すときは、議案名と公式項目名の両方に現れる
 * 特定性の高い語だけを追加し、一般語は入れないこと。
 */
export const RELATED_QUESTION_TERMS: readonly string[] = [
  "カキ",
  "核兵器",
  "非核",
  "ひろしまビジョン",
  "広島高速道路",
  "広島空港",
  "県立病院機構",
  "中小企業",
  "水産振興",
  "国民健康保険",
  "県営住宅",
  "高等学校等奨学金",
  "宿泊税",
  "中山間",
  "造船",
  "部活動",
  "物価高",
  "特殊詐欺",
  "生成AI",
  "生成ＡＩ",
  "農地再整備",
  "県産材",
  "児童生徒",
  "児童福祉施設",
  "私学助成",
  "消費税",
  "地方財政",
  "原油",
  "免税軽油",
  "化学物質過敏症",
  "教育無償化",
  "副首都",
  "産業クラスター",
  "瀬戸内海",
  "鳥獣被害",
  "がん対策",
  "港湾",
  "流域下水道",
  "土地造成",
  "母子・父子",
  "寡婦福祉",
  "公債管理",
  "県営林",
  "介護医療院",
  "食品衛生",
  "個人番号",
  "情報通信の技術",
  "公益認定",
  "附属機関",
  "証明事務手数料",
  "特殊勤務手当",
  "教育振興基金",
  "学校職員定数",
  "警察職員定員",
  "県民の森",
  "農村整備",
  "被服支廠",
  "ため池",
  "砂防ダム",
  "早瀬大橋",
  "蒲刈大橋",
  "冠山トンネル",
  "防災ヘリコプター",
  "減災",
  "選挙区",
  "県税",
  "保育所",
  "性暴力",
  "信用保証協会",
  "高等技術専門校",
  "技術短期大学校",
  "包括外部監査",
  "公安委員会",
  "人事委員会",
  "警察署",
];

/** 議案側で主題の語を探す範囲（正式件名＋やさしい見出し） */
function billSubjectText(bill: Pick<Bill, "name" | "plain_title">): string {
  return `${bill.name} ${bill.plain_title}`;
}

/** 一般会計の当初予算案か（補正予算・特別会計・事業会計を除く） */
export function isInitialGeneralAccountBudget(
  bill: Pick<Bill, "name">
): boolean {
  return (
    bill.name.includes("一般会計予算") &&
    !bill.name.includes("補正") &&
    !bill.name.includes("特別会計")
  );
}

/**
 * 議案と質問が関連するか。関連する場合は根拠になった主題の語を返す。
 * 同じ会期でなければ常に null。
 */
export function relatedQuestionTerm(
  bill: Pick<Bill, "session" | "name" | "plain_title">,
  question: Pick<QuestionItem, "session" | "official_item_name">
): string | null {
  if (bill.session !== question.session) return null;
  const subject = billSubjectText(bill);
  for (const term of RELATED_QUESTION_TERMS) {
    if (subject.includes(term) && question.official_item_name.includes(term)) {
      return term;
    }
  }
  if (
    isInitialGeneralAccountBudget(bill) &&
    question.official_item_name.includes("当初予算")
  ) {
    return "当初予算";
  }
  return null;
}

export interface RelatedQuestion {
  question: QuestionItem;
  /** 紐付けの根拠になった主題の語 */
  term: string;
}

/** 表示上限（関係の薄いものを並べすぎない） */
export const RELATED_QUESTION_LIMIT = 8;

/**
 * 議案に関連する代表・一般質問（同じ会期、質問順）。
 * 該当が無ければ空配列（表示側ではセクションごと出さない）。
 */
export function relatedQuestionsOfBill(
  bill: Bill,
  questions: readonly QuestionItem[] = questionItems
): RelatedQuestion[] {
  const related: RelatedQuestion[] = [];
  for (const question of questions) {
    const term = relatedQuestionTerm(bill, question);
    if (term) related.push({ question, term });
  }
  return related
    .sort((a, b) => a.question.question_order - b.question.question_order)
    .slice(0, RELATED_QUESTION_LIMIT);
}

/** slug から議案を引いて関連質問を返す（無ければ空配列） */
export function relatedQuestionsOfBillSlug(slug: string): RelatedQuestion[] {
  const bill = bills.find((b) => b.slug === slug);
  return bill ? relatedQuestionsOfBill(bill) : [];
}

export interface RelatedBill {
  bill: Bill;
  /** 紐付けの根拠になった主題の語 */
  term: string;
}

/** 質問カードに出す関連議案の上限（関係の薄いものを並べすぎない） */
export const RELATED_BILL_LIMIT = 4;

/**
 * 質問と同じ主題を扱った議案（同じ会期、議案順）。
 * 規則は relatedQuestionsOfBill と同じ保守的な主題の語の一致で、
 * 「質問がその議案への質疑」という意味ではない。表示側でも明記する。
 * 該当が無ければ空配列（表示側では出さない）。
 */
export function relatedBillsOfQuestion(
  question: QuestionItem,
  allBills: readonly Bill[] = bills
): RelatedBill[] {
  const related: RelatedBill[] = [];
  for (const bill of allBills) {
    const term = relatedQuestionTerm(bill, question);
    if (term) related.push({ bill, term });
  }
  return related
    .sort((a, b) => a.bill.sort_order - b.bill.sort_order)
    .slice(0, RELATED_BILL_LIMIT);
}
