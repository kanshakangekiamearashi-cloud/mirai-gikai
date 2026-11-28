"use client";

import { type ReactNode, useRef } from "react";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { TextSelectionWrapper } from "@/features/bills/client/components/text-selection-tooltip/text-selection-wrapper";
import { ChatButton, type ChatButtonRef } from "./chat-button";

interface HomeChatClientProps {
  currentDifficulty: DifficultyLevelEnum;
  bills: Array<{
    name: string;
    summary?: string;
    tags?: string[];
    isFeatured?: boolean;
  }>;
  children: ReactNode;
}

/**
 * トップページ用のチャット機能を提供するコンポーネント
 *
 * ページ本文（children）をテキスト選択ラッパーで包み、議案詳細ページと
 * 同じく「テキストを選択 → AIに質問」からチャットを開けるようにする。
 * チャットボタン自体は選択範囲の外に置き、チャット内の選択では
 * ツールチップが出ないようにする。
 */
export function HomeChatClient({
  currentDifficulty,
  bills,
  children,
}: HomeChatClientProps) {
  const chatButtonRef = useRef<ChatButtonRef>(null);

  const handleOpenChat = (selectedText: string) => {
    chatButtonRef.current?.openWithText(selectedText);
  };

  return (
    <>
      <TextSelectionWrapper onOpenChat={handleOpenChat}>
        {children}
      </TextSelectionWrapper>

      <ChatButton
        ref={chatButtonRef}
        difficultyLevel={currentDifficulty}
        pageContext={{
          type: "home",
          bills,
        }}
      />
    </>
  );
}
