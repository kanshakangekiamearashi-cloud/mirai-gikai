/**
 * 議案本文（normal 難易度）から、チャット用ダイジェストに載せる事実を
 * 機械的に抜き出す純粋関数。
 *
 * 抜き出すのは、本文に明記されているものだけ:
 * - 付託委員会（「## 付託委員会」節の1行目）
 * - 賛否の内訳（「賛成26・反対1・欠席1」のように人数が併記された採決結果）
 * - 数値を含む文（「## どんな議案ですか」節のうち、金額・人数などの
 *   数値表現を含む文。最大2文・合計180字まで）
 *
 * 本文に書かれていない議案では null のままにし、推測で補わない。
 * 抜き出した文は本文の部分文字列そのもので、書き換えはしない
 * （改行の除去のみ）。
 */
export type BillDigestFacts = {
  referredCommittee: string | null;
  voteBreakdown: string | null;
  numericHighlights: string | null;
};

const COMMITTEE_SECTION_TITLE = "付託委員会";
const OVERVIEW_SECTION_TITLE = "どんな議案ですか";
const MAX_NUMERIC_SENTENCES = 2;
const MAX_NUMERIC_HIGHLIGHTS_LENGTH = 180;

const VOTE_PATTERN =
  /賛成\s*([0-9０-９]+)\s*・\s*反対\s*([0-9０-９]+)(?:\s*・\s*欠席\s*([0-9０-９]+))?/;

const NUMERIC_PATTERN =
  /[0-9０-９][0-9０-９,，.．億万千兆]*\s*(?:円|人|件|台|世帯|％|%)/;

export function extractBillDigestFacts(
  content: string | null | undefined
): BillDigestFacts {
  if (!content) {
    return {
      referredCommittee: null,
      voteBreakdown: null,
      numericHighlights: null,
    };
  }

  return {
    referredCommittee: extractReferredCommittee(content),
    voteBreakdown: extractVoteBreakdown(content),
    numericHighlights: extractNumericHighlights(content),
  };
}

/** 「## 見出し」単位で本文を割り、見出し→本文テキストの対応を返す */
function splitSections(content: string): Map<string, string> {
  const sections = new Map<string, string>();
  let currentTitle: string | null = null;
  let currentLines: string[] = [];

  const flush = () => {
    if (currentTitle !== null && !sections.has(currentTitle)) {
      sections.set(currentTitle, currentLines.join("\n").trim());
    }
  };

  for (const line of content.split("\n")) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      flush();
      currentTitle = heading[1].trim();
      currentLines = [];
    } else if (currentTitle !== null) {
      currentLines.push(line);
    }
  }
  flush();

  return sections;
}

function extractReferredCommittee(content: string): string | null {
  const section = splitSections(content).get(COMMITTEE_SECTION_TITLE);
  if (!section) {
    return null;
  }
  const firstLine = section
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  return firstLine ?? null;
}

function extractVoteBreakdown(content: string): string | null {
  const match = content.match(VOTE_PATTERN);
  if (!match) {
    return null;
  }
  const toHalfWidth = (value: string) =>
    value.replace(/[０-９]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0xfee0)
    );
  const parts = [`賛成${toHalfWidth(match[1])}・反対${toHalfWidth(match[2])}`];
  if (match[3]) {
    parts.push(`欠席${toHalfWidth(match[3])}`);
  }
  return parts.join("・");
}

function extractNumericHighlights(content: string): string | null {
  const section = splitSections(content).get(OVERVIEW_SECTION_TITLE);
  if (!section) {
    return null;
  }

  const flat = section.replace(/\s+/g, "");
  const sentences = flat
    .split("。")
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0)
    .map((sentence) => `${sentence}。`);

  const picked: string[] = [];
  let totalLength = 0;
  for (const sentence of sentences) {
    if (picked.length >= MAX_NUMERIC_SENTENCES) {
      break;
    }
    if (!NUMERIC_PATTERN.test(sentence)) {
      continue;
    }
    if (totalLength + sentence.length > MAX_NUMERIC_HIGHLIGHTS_LENGTH) {
      continue;
    }
    picked.push(sentence);
    totalLength += sentence.length;
  }

  return picked.length > 0 ? picked.join("") : null;
}
