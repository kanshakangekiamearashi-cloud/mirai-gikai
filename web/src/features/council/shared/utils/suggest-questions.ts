import {
  type SearchableBill,
  searchBills,
} from "@/features/bills/shared/utils/search-bills";
import type { GeneralQuestion } from "../types";

/**
 * 検索候補に出すために最小限まで削った一般質問。
 *
 * 候補行に出るのは質問項目と質問者・会期だけなので、それ以外の項目は
 * 持たせない。答弁要旨は検索の対象にはするが、行には出さない（要旨に
 * 当たって出てきた行は、副情報の質問者名で理由が伝わるようにする）。
 */
export type SuggestableQuestion = {
  id: string;
  /** 質問項目 */
  topic: string;
  speakerName: string;
  speakerFaction: string;
  /** 会期名（同名の項目が複数会期にあるため、行の副情報として出す） */
  sessionName: string;
  /** 会期スラッグ（一般質問ページへのリンクに使う） */
  sessionSlug: string;
  /** 答弁要旨（検索対象のみ。未公表の項目は null） */
  answerSummary: string | null;
};

/** DBの一般質問行と会期情報から候補用の形に変換する */
export function toSuggestableQuestion(
  question: GeneralQuestion,
  session: { name: string; slug: string }
): SuggestableQuestion {
  return {
    id: question.id,
    topic: question.topic,
    speakerName: question.speaker_name,
    speakerFaction: question.speaker_faction,
    sessionName: session.name,
    sessionSlug: session.slug,
    answerSummary:
      question.answer_status === "summary_published"
        ? question.answer_summary
        : null,
  };
}

/** 候補として出す上限。議案候補と同じ値にそろえる。 */
const SUGGEST_LIMIT = 6;

/**
 * 入力に対する一般質問の候補を返す。
 *
 * 絞り込みは議案と同じ `searchBills` に任せ、正規化（全角半角・大小・
 * 空白の吸収）や部分一致の仕様をそろえる。対象は質問項目・質問者名・
 * 答弁要旨・会派名・会期名。
 *
 * 候補の上限は表示上の絞りであり、検索結果全体の上限ではない
 * （一般質問の一覧ページ側の表示はこの上限に影響されない）。
 */
export function suggestQuestions(
  questions: readonly SuggestableQuestion[],
  query: string
): SuggestableQuestion[] {
  if (!query.trim()) return [];

  const searchable: (SearchableBill & { item: SuggestableQuestion })[] =
    questions.map((question) => ({
      item: question,
      name: question.topic,
      bill_content: {
        title: question.speakerName,
        summary: question.answerSummary,
      },
      tags: [
        { label: question.speakerFaction },
        { label: question.sessionName },
      ],
    }));

  return searchBills(searchable, query)
    .slice(0, SUGGEST_LIMIT)
    .map((hit) => hit.item);
}
