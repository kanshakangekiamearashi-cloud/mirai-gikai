/**
 * 代表質問・一般質問ページの分野タグと絞り込み。
 *
 * 分野は公式項目名の語に基づく機械的な規則で付ける表示上の整理であり、
 * 公式の分類ではない。複数分野にまたがる項目は複数付ける。
 * どの分野にも当たらない項目は「行政・議会」に入れる。
 * データ・件数・出典区分そのものは変えない。
 */
import type { QuestionItem } from "./hiroshima-ken";

export type QuestionField = {
  key: string;
  label: string;
  pattern: RegExp;
};

export const questionFields: QuestionField[] = [
  {
    key: "budget",
    label: "予算・財政",
    pattern:
      /予算|財政|県税|宿泊税|物価高|金利|財源|家計|入札|公契約|調達|中東情勢/,
  },
  {
    key: "education",
    label: "子育て・教育",
    pattern:
      /教育|学校|高校|児童|子供|保育|学生|学力|不登校|いじめ|部活動|校長|理工系|子育て|結婚|出産|少子化|授乳|放課後|キャンパス|進学|帰省|ネウボラ/,
  },
  {
    key: "health",
    label: "医療・健康",
    pattern:
      /医療|病院|健康|認知症|がん|歯科|たばこ|ヒートショック|ポリファーマシー|予防|処方箋/,
  },
  {
    key: "welfare",
    label: "福祉・介護",
    pattern: /福祉|介護|障害者|高齢者|シニア|団塊/,
  },
  {
    key: "peace",
    label: "平和",
    pattern: /核|平和|被爆|非核|軍備|憲法|自衛隊|防衛|米軍|弾薬庫/,
  },
  {
    key: "disaster",
    label: "防災・安全",
    pattern:
      /災害|防災|避難|浸水|砂防|ため池|渇水|詐欺|クマ|グマ|鳥獣|運転|ドライバー|交通事故|安全|地震|ＰＦＡＳ|処分場|浄化槽|警察|津波|治水|備蓄/,
  },
  {
    key: "town",
    label: "まちづくり・住宅",
    pattern:
      /住宅|住環境|団地|アリーナ|スタジアム|集客施設|跡地|商工会館|県庁舎|施設|公園|三景園|被服支廠/,
  },
  {
    key: "infra",
    label: "交通・インフラ",
    pattern:
      /交通|道路|高速|港|空港|橋|線|環状線|渋滞|物流|トラック|インフラ|河川|高架|立体交差|軌道|アクセス|社会資本|建設|中間工程|モビリティ/,
  },
  {
    key: "environment",
    label: "環境・森林・海",
    pattern: /環境|気候|森|林業|県産材|広葉樹|海|瀬戸内|漁場|循環|ＥＳＧ|資源|栄養塩|水域|底質|三段峡/,
  },
  {
    key: "industry",
    label: "産業・観光・農林水産",
    pattern:
      /産業|観光|農業|農地|カキ|かき|水産|造船|中小|事業者|企業|ものづくり|半導体|量子|製鉄|労働|賃上げ|就職|人材|経済|クラスター|シェアリング|協同労働|アグリ|食品|海外展開|国際戦略|ブランド|稼ぐ|所得|経営指導員|自動車|農家/,
  },
  {
    key: "community",
    label: "地域・人口・文化・スポーツ",
    pattern:
      /地域|人口|中山間|過疎|関係人口|交流人口|若者|女性|男性|定着|転出|社会減|一極集中|スポーツ|マラソン|文化|ビジョン|魅力|選ばれる|戻りたい|持続可能|合意形成|住民|地方分権|副首都|広島市との連携|中国地方|広域自治体/,
  },
  {
    key: "digital",
    label: "デジタル・AI",
    pattern: /ＡＩ|AI|デジタル|データ|テクノロジー|ワット・ビット|システム/,
  },
  {
    key: "admin",
    label: "行政・議会",
    pattern:
      /行政|県政|知事|公益通報|公文書|内部統制|組織|リーダーシップ|ミッション|プロジェクト|施策形成|訴訟|免許|公的需要|アクションプラン/,
  },
];

const adminField = questionFields[questionFields.length - 1];

export function fieldsOfQuestion(
  question: Pick<QuestionItem, "official_item_name">
): QuestionField[] {
  const matched = questionFields.filter((f) =>
    f.pattern.test(question.official_item_name)
  );
  return matched.length > 0 ? matched : [adminField];
}

/** 検索語の正規化（全角・かな・空白の差を吸収する） */
export function normalizeQuestionSearch(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

export type QuestionAnswerFilter = "" | "recorded" | "notice-only";

export type QuestionFilter = {
  query: string;
  questioner: string;
  fieldKey: string;
  questionType: string;
  answer: QuestionAnswerFilter;
};

export const emptyQuestionFilter: QuestionFilter = {
  query: "",
  questioner: "",
  fieldKey: "",
  questionType: "",
  answer: "",
};

/** 絞り込み対象の最小形（表示用カードデータにもそのまま使える） */
export type FilterableQuestion = {
  official_item_name: string;
  questioner_name: string;
  questioner_kana: string | null;
  questioner_faction: string;
  questioner_constituency: string;
  question_type: string;
  source_category: string;
  question_summary: string;
  answer_summary: string;
  fieldKeys: string[];
};

export function filterQuestions<T extends FilterableQuestion>(
  items: readonly T[],
  filter: QuestionFilter
): T[] {
  // 空白区切りの複数語はAND検索（検索ページと同じ）。かな正規化は語ごとに行う
  const needles = filter.query
    .split(/[\s　]+/)
    .map((term) => normalizeQuestionSearch(term))
    .filter(Boolean);
  return items.filter((q) => {
    if (filter.questioner && q.questioner_name !== filter.questioner) {
      return false;
    }
    if (filter.fieldKey && !q.fieldKeys.includes(filter.fieldKey)) {
      return false;
    }
    if (filter.questionType && q.question_type !== filter.questionType) {
      return false;
    }
    if (
      filter.answer === "notice-only" &&
      q.source_category !== "unpublished"
    ) {
      return false;
    }
    if (filter.answer === "recorded" && q.source_category === "unpublished") {
      return false;
    }
    if (needles.length === 0) return true;
    const hay = normalizeQuestionSearch(
      [
        q.official_item_name,
        q.questioner_name,
        q.questioner_kana ?? "",
        q.questioner_faction,
        q.questioner_constituency,
        q.question_summary,
        q.answer_summary,
      ].join(" ")
    );
    return needles.every((needle) => hay.includes(needle));
  });
}

/**
 * トップページに出す質問の選定。
 * 答弁要旨が収録されている代表質問を対象に、質問者ごとに最初の項目を
 * 優先し、足りない分は掲載順に代表質問、次に一般質問で補う。
 * 通告項目のみ（答弁要旨未収録）は選ばない。表示は掲載順に戻す。
 */
export function pickTopQuestions<
  T extends {
    question_type: string;
    source_category: string;
    questioner_name: string;
    question_order: number;
  },
>(items: readonly T[], limit: number): T[] {
  const recorded = items.filter((q) => q.source_category !== "unpublished");
  const representative = recorded.filter(
    (q) => q.question_type === "representative"
  );
  const general = recorded.filter((q) => q.question_type !== "representative");

  const picked: T[] = [];
  // 質問者ごとに順番に1件ずつ取り、特定の質問者に偏らないようにする
  const byQuestioner = new Map<string, T[]>();
  for (const q of representative) {
    const list = byQuestioner.get(q.questioner_name) ?? [];
    list.push(q);
    byQuestioner.set(q.questioner_name, list);
  }
  const queues = [...byQuestioner.values()];
  while (picked.length < limit && queues.some((list) => list.length > 0)) {
    for (const list of queues) {
      if (picked.length >= limit) break;
      const next = list.shift();
      if (next) picked.push(next);
    }
  }
  for (const q of general) {
    if (picked.length >= limit) break;
    if (!picked.includes(q)) picked.push(q);
  }
  return picked.sort((a, b) => a.question_order - b.question_order);
}

/**
 * 論点の文を箇条書き用に分ける。
 * 論点は収録されている質問・答弁要旨の範囲で編集が整理した文章で、
 * 1文が1つの論点になるよう書かれている。表示だけを分け、文は変えない。
 */
export function splitIssuePoints(issuePoint: string): string[] {
  return issuePoint
    .split("。")
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0)
    .map((sentence) => `${sentence}。`);
}
