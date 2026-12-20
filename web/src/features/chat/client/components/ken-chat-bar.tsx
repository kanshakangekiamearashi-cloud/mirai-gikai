"use client";

import { usePathname } from "next/navigation";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { isKenChatPage } from "@/lib/page-layout-utils";
import { ChatButton } from "./chat-button";

/**
 * 県独自ページ（検索・質問・名簿・委員会・出典・分野・会期一覧）用の
 * チャットバー。トップ/議案詳細と同じ ChatButton を共通レイアウトから出す。
 * トップと議案詳細は文脈付きの自前チャットを持つため、ここでは出さない
 * （二重表示防止）。議案の文脈はサーバー側の収録データ要約で補うため、
 * ページ側から議案一覧を埋め込まない（HTMLを重くしない）。
 */
export function KenChatBar({
  currentDifficulty,
}: {
  currentDifficulty: DifficultyLevelEnum;
}) {
  const pathname = usePathname();
  if (!isKenChatPage(pathname)) return null;
  return (
    <ChatButton
      difficultyLevel={currentDifficulty}
      pageContext={{ type: "home", bills: [] }}
    />
  );
}
