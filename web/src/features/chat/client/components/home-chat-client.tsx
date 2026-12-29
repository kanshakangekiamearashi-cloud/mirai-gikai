"use client";

import { useEffect, useRef } from "react";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { TextSelectionPortal } from "@/features/bills/client/components/text-selection-tooltip/text-selection-tooltip-portal";
import { ChatButton, type ChatButtonRef } from "./chat-button";

interface HomeChatClientProps {
  currentDifficulty: DifficultyLevelEnum;
  bills: Array<{
    name: string;
    summary?: string;
    tags?: string[];
    isFeatured?: boolean;
  }>;
}

/**
 * トップページ用のチャット機能を提供するコンポーネント。
 * 議案詳細・質問ページと同じく、本文を長押し／ドラッグで選択すると
 * 「AIに質問」ツールチップが出て、選択文を引用してチャットを開ける。
 * 選択の対象範囲はページ本文（main要素）全体。
 */
export function HomeChatClient({
  currentDifficulty,
  bills,
}: HomeChatClientProps) {
  const chatButtonRef = useRef<ChatButtonRef>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    mainRef.current = document.querySelector("main");
  }, []);

  const handleAskQuestion = (selectedText: string) => {
    chatButtonRef.current?.openWithText(selectedText);
    window.getSelection()?.removeAllRanges();
  };

  return (
    <>
      <ChatButton
        ref={chatButtonRef}
        difficultyLevel={currentDifficulty}
        pageContext={{
          type: "home",
          bills,
        }}
      />
      <TextSelectionPortal
        containerRef={mainRef}
        onAskQuestion={handleAskQuestion}
      />
    </>
  );
}
