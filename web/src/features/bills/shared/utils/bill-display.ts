import type { BillWithContent } from "../types";

type BillDisplaySource = Pick<
  BillWithContent,
  "name" | "bill_content" | "plain_summary"
>;

/**
 * カードと詳細ページの見出しに使う文。
 *
 * 本家（チームみらい）の型に合わせ、見出しは正式名称ではなく、やさしい一文
 * （「ふつう」難易度の要約）にする。難易度が「難しい」でも見出しは変えない。
 * 「難しい」の要約は「審議結果：…」という結果の行で、見出しにはならないため。
 *
 * plain_summary が無い経路（プレビュー等）では、表示中コンテンツが「ふつう」
 * ならその要約を、それ以外は件名→正式名称の順に落とす。
 */
export function getBillHeading(bill: BillDisplaySource): string {
  if (bill.plain_summary) {
    return bill.plain_summary;
  }
  const content = bill.bill_content;
  if (content?.difficulty_level === "normal" && content.summary) {
    return content.summary;
  }
  return content?.title ?? bill.name;
}

/**
 * 見出しの下に小さく出す正式な件名。
 *
 * 見出し（やさしい一文）と同一になる場合は null を返し、重複を出さない。
 */
export function getBillSubTitle(bill: BillDisplaySource): string | null {
  const official = bill.bill_content?.title ?? bill.name;
  return official !== getBillHeading(bill) ? official : null;
}

/** 正式名称の先頭にある議案番号（「議案第139号」など）の対象種別 */
const BILL_NUMBER_PATTERN =
  /^((?:委員会提出議案|議員提出議案|同意案|承認案|議案|報告|諮問|発議)第\d+号)/;

/**
 * 正式名称から議案番号を取り出す。
 *
 * 同じ件名の議案（専決処分の報告など）をカード上で区別するための表示用。
 * 番号の無い議案（議長発議など）では null を返し、推測で補わない。
 */
export function getBillNumberLabel(name: string): string | null {
  const match = BILL_NUMBER_PATTERN.exec(name);
  return match ? match[1] : null;
}

/**
 * 議案番号を付けた件名行。
 *
 * 件名（getBillSubTitle）の前に議案番号を付ける。件名が正式名称そのまま
 * （番号を含む）場合は二重に付けない。件名が無い場合でも番号だけは返し、
 * 同名議案を区別できるようにする。
 */
export function getBillSubTitleWithNumber(
  bill: BillDisplaySource
): string | null {
  const subTitle = getBillSubTitle(bill);
  const numberLabel = getBillNumberLabel(bill.name);
  if (!numberLabel) {
    return subTitle;
  }
  if (!subTitle) {
    return numberLabel;
  }
  if (subTitle.startsWith(numberLabel)) {
    return subTitle;
  }
  return `${numberLabel} ${subTitle}`;
}
