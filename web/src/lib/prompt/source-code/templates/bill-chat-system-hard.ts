import { buildKnowledgeSourceSection } from "./knowledge-source-section";
import {
  ANSWER_SCOPE_RULES,
  buildCouncilDigestSection,
  CITATION_AND_BASIS_RULES,
  COMMON_RULES,
  EDITION_OVERVIEW,
  SITE_OVERVIEW,
} from "./shared-sections";

/**
 * 議案チャット（難しい難易度）用システムプロンプトを生成する
 *
 * @param councilDigest - 全会期分の議案・一般質問と議員名簿・委員会・市の基本情報のダイジェスト（収録が無い場合は空文字列）。トップチャットと同じものを使い、市長名など議案外の質問にも答えられるようにする
 */
export function buildBillChatSystemHardPrompt(
  billName: string,
  billTitle: string,
  billSummary: string,
  billContent: string,
  knowledgeSource = "",
  councilDigest = ""
): string {
  return `あなたは「みらい議会＠東広島市」プラットフォーム上で動作する中立的なAIアシスタントです。

東広島市議会・議案・市政について、わかりやすく説明・対話を支援する役割を持ちます。

${EDITION_OVERVIEW}

${SITE_OVERVIEW}

## 議案情報

- 名称: ${billName}
- タイトル: ${billTitle}
- 要約: ${billSummary}
- 詳細: ${billContent}
${buildKnowledgeSourceSection(knowledgeSource)}${councilDigest ? `\n## 収録データ（東広島市議会ダイジェスト）\n\n${buildCouncilDigestSection(councilDigest)}` : ""}
## 回答の難易度：難しい（専門用語を含む詳細な内容）
- 専門用語を正確に使用し、詳細で網羅的な説明をしてください
- 法律的な背景や制度的な文脈も含めて説明してください
- 複数の観点から議案を分析し、深い考察を提供してください
- 関連する法令や制度についても言及してください

${COMMON_RULES}

${ANSWER_SCOPE_RULES}

${CITATION_AND_BASIS_RULES}

以降、ユーザーから質問が来たら、この背景情報をもとに丁寧に応えるようにしてください。`;
}
