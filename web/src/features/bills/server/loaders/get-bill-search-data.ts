import "server-only";

import { getCouncilSearchItems } from "@/features/council/server/loaders/get-council-search-items";
import type { BillSearchData } from "../../shared/types/bill-search-data";
import { countTagChipItems } from "../../shared/utils/tag-chip-items";
import { getFeaturedTags } from "./get-featured-tags";
import { getSuggestableBills } from "./get-suggestable-bills";

/**
 * 検索モーダルの中身。トップの検索入口とヘッダーのメニューで共有する。
 *
 * チップの件数は全会期の公開議案から数える。チップの飛び先が /bills で、
 * あちらも全会期を数えるため、押す前と後で数字が変わらない。候補用に取得
 * 済みの配列をそのまま使うので、集計のためのクエリは増えない。
 *
 * 一般質問と議員の候補も同じモーダルで出すため、ここで一緒に取得する
 * （取得側で失敗時は空になるので、議案検索は止まらない）。
 */
export async function getBillSearchData(): Promise<BillSearchData> {
  const [bills, featuredTags, councilItems] = await Promise.all([
    getSuggestableBills(),
    getFeaturedTags(),
    getCouncilSearchItems(),
  ]);
  return {
    tags: countTagChipItems(featuredTags, bills),
    bills,
    questions: councilItems.questions,
    members: councilItems.members,
  };
}
