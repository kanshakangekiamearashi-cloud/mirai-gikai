/**
 * チャット回答のバリデータ（フェーズ5・段階1）。
 *
 * 回答文に含まれる「金額・日付・議案ごとの議決結果」を、DBの構造化データ
 * （公式6列の転記とダイジェスト）から作った事実集合と照合する。
 * LLM の自己判定ではなく、決定的な正規表現抽出＋集合照合で行う。
 *
 * 不一致があれば呼び出し側が回答を差し止め、定型文に切り替える。
 * 事実集合に無い金額・日付は「出典データに存在しない数値」として不一致
 * 扱いにする（モデルが根拠なく数値を作ることを防ぐため）。ただし
 * 議案と結びつかない一般的な数値（年号だけ、人数の概数など）は対象外とし、
 * 金額は「円」を含む金額表現、日付は「YYYY年M月D日／令和X年M月D日」の
 * 完全な日付表現だけを抽出する。
 */

export type ChatValidationFacts = {
  /** 許容する金額（円換算）の集合 */
  amountsYen: ReadonlySet<number>;
  /** 許容する日付（YYYY-MM-DD）の集合 */
  dates: ReadonlySet<string>;
  /**
   * 議案ラベル（例: 議案第85号）→ 許容する結果表現の集合。
   * 報告など議決対象外の議案は空集合（結果表現が付いたら不一致）。
   */
  billResults: ReadonlyMap<string, ReadonlySet<string>>;
};

export type ChatAnswerViolation = {
  kind: "amount" | "date" | "result";
  detail: string;
};

export type ChatAnswerValidation = {
  ok: boolean;
  violations: ChatAnswerViolation[];
};

/**
 * 金額表現を円換算する。
 * "1,089億2,000万円" / "3億9,971万5千円" / "500万円" / "24億1,917万2,435円"
 * （万未満の端数まで書かれた形）/ "500円" 等に対応する。
 */
export function parseJapaneseAmountToYen(text: string): number | null {
  const normalized = text.replace(/[,、\s]/g, "");
  const match = normalized.match(
    /^(?:(\d+(?:\.\d+)?)億)?(?:(\d+(?:\.\d+)?)万)?(?:(\d+(?:\.\d+)?)千)?(?:(\d+))?円$/
  );
  if (!match) {
    return null;
  }
  const [, oku, man, sen, plain] = match;
  if (
    oku === undefined &&
    man === undefined &&
    sen === undefined &&
    plain === undefined
  ) {
    return null;
  }
  let yen = 0;
  if (oku !== undefined) yen += Number(oku) * 100_000_000;
  if (man !== undefined) yen += Number(man) * 10_000;
  if (sen !== undefined) yen += Number(sen) * 1_000;
  if (plain !== undefined) yen += Number(plain);
  return Math.round(yen);
}

const AMOUNT_PATTERN =
  /(?:\d[\d,、]*(?:\.\d+)?億)?(?:\d[\d,、]*万)?(?:\d[\d,、]*千)?(?:\d[\d,、]*)?円/g;

export function extractAmountsYen(text: string): number[] {
  const results: number[] = [];
  for (const match of text.matchAll(AMOUNT_PATTERN)) {
    const yen = parseJapaneseAmountToYen(match[0]);
    if (yen !== null) {
      results.push(yen);
    }
  }
  return results;
}

const REIWA_OFFSET = 2018; // 令和1年 = 2019年

function toIsoDate(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function extractDates(text: string): string[] {
  const results: string[] = [];
  for (const match of text.matchAll(/(\d{4})年(\d{1,2})月(\d{1,2})日/g)) {
    const iso = toIsoDate(Number(match[1]), Number(match[2]), Number(match[3]));
    if (iso) results.push(iso);
  }
  for (const match of text.matchAll(/令和(\d{1,2})年(\d{1,2})月(\d{1,2})日/g)) {
    const iso = toIsoDate(
      REIWA_OFFSET + Number(match[1]),
      Number(match[2]),
      Number(match[3])
    );
    if (iso) results.push(iso);
  }
  return results;
}

const RESULT_WORDS = [
  "原案可決",
  "修正可決",
  "同意可決",
  "認定可決",
  "可決",
  "否決",
  "同意",
  "認定",
  "承認",
  "継続審査",
  "撤回",
] as const;

const BILL_LABEL_PATTERN =
  /(委員会提出議案|議員提出議案|議案|報告|諮問|同意案|承認案|議長発議)第(\d+)号/g;

/**
 * 文単位で「議案ラベル＋結果表現」の組を抽出する。
 * ラベルは種別を正規化する（同意案第3号 → 議案第3号とは別扱いにせず、
 * 事実集合側のキー生成と同じ規則でそろえる）。
 */
export function extractBillResults(
  text: string
): { label: string; resultWord: string }[] {
  const results: { label: string; resultWord: string }[] = [];
  const sentences = text.split(/(?<=[。！？\n])/);
  for (const sentence of sentences) {
    const labels = [...sentence.matchAll(BILL_LABEL_PATTERN)].map(
      (m) => `${m[1]}第${m[2]}号`
    );
    if (labels.length === 0) {
      continue;
    }
    const words = RESULT_WORDS.filter((word) => sentence.includes(word));
    for (const label of labels) {
      for (const word of words) {
        results.push({ label, resultWord: word });
      }
    }
  }
  return results;
}

export function validateChatAnswer(
  answerText: string,
  facts: ChatValidationFacts
): ChatAnswerValidation {
  const violations: ChatAnswerViolation[] = [];

  for (const yen of extractAmountsYen(answerText)) {
    if (!facts.amountsYen.has(yen)) {
      violations.push({
        kind: "amount",
        detail: `出典データに無い金額: ${yen}円`,
      });
    }
  }

  for (const iso of extractDates(answerText)) {
    if (!facts.dates.has(iso)) {
      violations.push({ kind: "date", detail: `出典データに無い日付: ${iso}` });
    }
  }

  for (const { label, resultWord } of extractBillResults(answerText)) {
    const allowed = facts.billResults.get(label);
    if (!allowed) {
      continue; // 事実集合に無い議案ラベルは、この検査の対象外（拒否ルール側の担当）
    }
    const ok = [...allowed].some(
      (allowedWord) =>
        allowedWord.includes(resultWord) || resultWord.includes(allowedWord)
    );
    if (!ok) {
      violations.push({
        kind: "result",
        detail: `${label} の結果表現「${resultWord}」が公式記録と不一致`,
      });
    }
  }

  return { ok: violations.length === 0, violations };
}

/** バリデータ不一致時に回答全体を差し替える定型文 */
export const CHAT_VALIDATION_FALLBACK_MESSAGE = `申し訳ありません。回答の内容を公式資料で確認できなかったため、この回答は表示できません。

お手数ですが、質問の言い方を変えてもう一度お試しください。各議案の公式な記録は、議案の詳細ページと、出典の東広島市議会公式サイトで確認できます。`;
