import {
  type SearchableBill,
  searchBills,
} from "@/features/bills/shared/utils/search-bills";
import type { CouncilMember } from "../types";

/**
 * 検索候補に出すために最小限まで削った議員。
 *
 * 候補行に出るのは氏名と会派・会期だけなので、それ以外の項目は持たせない。
 * 読み（ふりがな）も検索の対象にする（漢字が分からなくても探せるように）。
 */
export type SuggestableMember = {
  id: string;
  name: string;
  /** 読み（ふりがな）。記録が無い場合は null */
  reading: string | null;
  faction: string;
  /** 名簿を収録している会期名（行の副情報として出す） */
  sessionName: string;
  /** 会期スラッグ（議員名簿ページへのリンクに使う） */
  sessionSlug: string;
};

/** DBの議員行と会期情報から候補用の形に変換する */
export function toSuggestableMember(
  member: CouncilMember,
  session: { name: string; slug: string }
): SuggestableMember {
  return {
    id: member.id,
    name: member.name,
    reading: member.reading,
    faction: member.faction,
    sessionName: session.name,
    sessionSlug: session.slug,
  };
}

/** 候補として出す上限。議案候補と同じ値にそろえる。 */
const SUGGEST_LIMIT = 6;

/**
 * 入力に対する議員の候補を返す。
 *
 * 絞り込みは議案と同じ `searchBills` に任せ、正規化（全角半角・大小・
 * 空白の吸収）や部分一致の仕様をそろえる。対象は氏名・読み・会派名・会期名。
 *
 * 候補の上限は表示上の絞りであり、検索結果全体の上限ではない。
 */
export function suggestMembers(
  members: readonly SuggestableMember[],
  query: string
): SuggestableMember[] {
  if (!query.trim()) return [];

  const searchable: (SearchableBill & { item: SuggestableMember })[] =
    members.map((member) => ({
      item: member,
      name: member.name,
      bill_content: { title: member.reading ?? undefined },
      tags: [{ label: member.faction }, { label: member.sessionName }],
    }));

  return searchBills(searchable, query)
    .slice(0, SUGGEST_LIMIT)
    .map((hit) => hit.item);
}
