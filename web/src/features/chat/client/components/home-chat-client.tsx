"use client";

import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { ChatButton } from "./chat-button";

interface HomeChatClientProps {
  currentDifficulty: DifficultyLevelEnum;
}

/**
 * トップページ用のチャット機能を提供するコンポーネント。
 * 議案の文脈はサーバー側の収録データ要約で補うため、議案一覧を
 * ページHTMLに埋め込まない（KenChatBar と同じ方式）。
 */
export function HomeChatClient({ currentDifficulty }: HomeChatClientProps) {
  return (
    <ChatButton
      difficultyLevel={currentDifficulty}
      pageContext={{ type: "home", bills: [] }}
    />
  );
}
