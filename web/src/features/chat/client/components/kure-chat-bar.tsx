"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { TextSelectionPortal } from "@/features/bills/client/components/text-selection-tooltip/text-selection-tooltip-portal";
import { isKureChatPage } from "@/lib/page-layout-utils";
import { ChatButton, type ChatButtonRef } from "./chat-button";

/**
 * 呉市独自ページ（検索・質問・名簿・委員会・出典・分野・会期一覧）用の
 * チャットバー。トップ/議案詳細と同じ ChatButton を共通レイアウトから出す。
 * トップと議案詳細は文脈付きの自前チャットを持つため、ここでは出さない
 * （二重表示防止）。議案の文脈はサーバー側の収録データ要約で補うため、
 * ページ側から議案一覧を埋め込まない（HTMLを重くしない）。
 *
 * 議案詳細と同じく、本文を長押し／ドラッグで選択すると
 * 「AIに質問」ツールチップが出て、選択文を引用してチャットを開ける。
 * 選択の対象範囲はページ本文（main要素）全体。
 */
export function KureChatBar({
  currentDifficulty,
}: {
  currentDifficulty: DifficultyLevelEnum;
}) {
  const pathname = usePathname();
  const chatButtonRef = useRef<ChatButtonRef>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: ページ遷移ごとにmainを取り直す
  useEffect(() => {
    mainRef.current = document.querySelector("main");
  }, [pathname]);

  if (!isKureChatPage(pathname)) return null;

  const handleAskQuestion = (selectedText: string) => {
    chatButtonRef.current?.openWithText(selectedText);
    window.getSelection()?.removeAllRanges();
  };

  return (
    <>
      <ChatButton
        ref={chatButtonRef}
        difficultyLevel={currentDifficulty}
        pageContext={{ type: "home", bills: [] }}
      />
      <TextSelectionPortal
        containerRef={mainRef}
        onAskQuestion={handleAskQuestion}
      />
    </>
  );
}
