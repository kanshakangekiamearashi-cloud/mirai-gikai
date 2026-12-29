/**
 * 議案のキーワード検索（クライアント側の絞り込み）。
 * キーワードは空白区切りで AND 検索し、正式名称・タイトル・要約を対象にする。
 */

type SearchableBill = {
  name: string;
  bill_content?: { title?: string | null; summary?: string | null } | null;
  title?: string | null;
};

function normalizeText(value: string): string {
  // カタカナ→ひらがなに寄せて「カキ」「かき」の表記ゆれを吸収する（検索・質問・名簿ページと同じ）
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, " ")
    .trim();
}

export function splitKeywords(keyword: string): string[] {
  return normalizeText(keyword).split(" ").filter(Boolean);
}

export function billMatchesKeyword(
  bill: SearchableBill,
  keyword: string
): boolean {
  const keywords = splitKeywords(keyword);
  if (keywords.length === 0) {
    return true;
  }
  const haystack = normalizeText(
    [
      bill.name,
      bill.bill_content?.title ?? "",
      bill.bill_content?.summary ?? "",
      bill.title ?? "",
    ].join(" ")
  );
  return keywords.every((kw) => haystack.includes(kw));
}

export function filterBillsByKeyword<T extends SearchableBill>(
  bills: T[],
  keyword: string
): T[] {
  if (splitKeywords(keyword).length === 0) {
    return bills;
  }
  return bills.filter((bill) => billMatchesKeyword(bill, keyword));
}
