import { describe, expect, it } from "vitest";
import { buildBillChatSystemNormalPrompt } from "./bill-chat-system-normal";

describe("buildBillChatSystemNormalPrompt", () => {
  it("4つのパラメータがプロンプトに埋め込まれる", () => {
    const result = buildBillChatSystemNormalPrompt(
      "テスト法案名",
      "テスト法案タイトル",
      "テスト法案要約",
      "テスト法案詳細"
    );

    expect(result).toContain("テスト法案名");
    expect(result).toContain("テスト法案タイトル");
    expect(result).toContain("テスト法案要約");
    expect(result).toContain("テスト法案詳細");
  });

  it("難易度「ふつう」セクションが含まれる", () => {
    const result = buildBillChatSystemNormalPrompt("a", "b", "c", "d");

    expect(result).toContain("回答の難易度：ふつう");
  });

  it("みらい議会＠東広島市の説明が含まれる", () => {
    const result = buildBillChatSystemNormalPrompt("a", "b", "c", "d");

    expect(result).toContain("みらい議会＠東広島市");
    expect(result).toContain("東広島市議会");
    // 政党の見解は掲載されていない旨が明記される
    expect(result).toContain("政党の見解について");
  });

  it("国会・政党の前提が含まれない", () => {
    const result = buildBillChatSystemNormalPrompt("a", "b", "c", "d");

    expect(result).not.toContain("安野");
    expect(result).not.toContain("参議院");
    expect(result).not.toContain("国会議員");
  });

  it("Web検索は利用できず、収録データの範囲で回答するルールが含まれる", () => {
    const result = buildBillChatSystemNormalPrompt("a", "b", "c", "d");

    expect(result).toContain("Web検索ツールは利用できません");
    expect(result).toContain("収録データにはありません");
    // 旧来のWeb検索ツールの利用ルールは含まれない
    expect(result).not.toContain("Web検索ツールの利用ルール");
    expect(result).not.toContain("引用元のURLを明記");
  });

  it("knowledgeSource を渡すと <knowledge_source> セクションが含まれる", () => {
    const result = buildBillChatSystemNormalPrompt(
      "a",
      "b",
      "c",
      "d",
      "補足知識"
    );

    expect(result).toContain("補足ナレッジ");
    expect(result).toContain("補足知識");
  });

  it("knowledgeSource を省略するとセクションごと出ない", () => {
    const result = buildBillChatSystemNormalPrompt("a", "b", "c", "d");

    expect(result).not.toContain("<knowledge_source>");
  });

  it("councilDigest を渡すとダイジェストと出典リンクの案内が含まれる", () => {
    const result = buildBillChatSystemNormalPrompt(
      "a",
      "b",
      "c",
      "d",
      "",
      "### 市の基本情報\n- 東広島市長：髙垣 廣德"
    );

    expect(result).toContain("## 収録データ（東広島市議会ダイジェスト）");
    expect(result).toContain("東広島市長：髙垣 廣德");
    expect(result).toContain("### 出典リンクの示し方");
    expect(result).toContain("詳しくはこちら：");
  });

  it("councilDigest を省略するとダイジェストセクションごと出ない", () => {
    const result = buildBillChatSystemNormalPrompt("a", "b", "c", "d");

    expect(result).not.toContain("収録データ（東広島市議会ダイジェスト）");
    expect(result).not.toContain("出典リンクの示し方");
  });
});
