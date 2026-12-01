import type { SuggestableMember } from "@/features/council/shared/utils/suggest-members";
import type { SuggestableQuestion } from "@/features/council/shared/utils/suggest-questions";
import type { SuggestableBill } from "../utils/suggest-bills";
import type { TagChipItem } from "../utils/tag-chip-items";

/**
 * 検索モーダルに渡すもの。キーワード候補の元になる議案・一般質問・議員と、
 * テーマのチップ。一般質問と議員は候補表示専用で、一覧ページの検索結果には
 * 影響しない。
 */
export type BillSearchData = {
  tags: TagChipItem[];
  bills: SuggestableBill[];
  questions: SuggestableQuestion[];
  members: SuggestableMember[];
};
