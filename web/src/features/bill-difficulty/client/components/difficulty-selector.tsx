"use client";

import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { useEffect, useId, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { setDifficultyLevel } from "../../server/actions/set-difficulty-level";
import type { DifficultyLevelEnum } from "../../shared/types";
import {
  saveScrollDistanceFromBottom,
  useRestoreScrollFromBottom,
} from "../hooks/use-scroll-from-bottom";

interface DifficultySelectorProps {
  currentLevel: DifficultyLevelEnum;
  label?: string;
  labelStyle?: CSSProperties;
  scrollToTop?: boolean;
  maintainScrollFromBottom?: boolean;
}

export function DifficultySelector({
  currentLevel,
  label,
  labelStyle,
  scrollToTop,
  maintainScrollFromBottom,
}: DifficultySelectorProps) {
  const pathname = usePathname();
  // 議案詳細は版ごとにURLが分かれている（やさしい /bills/[id]、
  // 詳しい /bills/[id]/detailed）。そのページではURLが表示中の版を決めるため、
  // トグルの状態もURLに合わせる（Cookieの値と食い違わせない）。
  const billDetailMatch = pathname?.match(/^\/bills\/([^/]+)(\/detailed)?$/);
  const urlLevel: DifficultyLevelEnum | null = billDetailMatch
    ? billDetailMatch[2]
      ? "hard"
      : "normal"
    : null;
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevelEnum>(
    urlLevel ?? currentLevel
  );
  useEffect(() => {
    if (urlLevel) setSelectedLevel(urlLevel);
  }, [urlLevel]);
  const uniqueId = useId();
  const [isChanging, setIsChanging] = useState(false);

  // ページロード時にスクロール位置を復元
  useRestoreScrollFromBottom(maintainScrollFromBottom ?? false);

  const handleToggle = async (checked: boolean) => {
    const newLevel = checked ? "hard" : "normal";
    setIsChanging(true);
    setSelectedLevel(newLevel);

    try {
      await setDifficultyLevel(newLevel);

      if (scrollToTop) {
        // スクロール位置をトップに戻す
        window.scrollTo(0, 0);
      } else if (maintainScrollFromBottom) {
        // 画面下端からの距離を保存
        saveScrollDistanceFromBottom();
      }

      // 議案詳細では版のURLへ遷移する（本文・URL・titleを一致させる）。
      // Cookieは上で更新済みなので、トップ・一覧の表示にも効く。
      if (billDetailMatch) {
        const billId = billDetailMatch[1];
        window.location.assign(
          newLevel === "hard" ? `/bills/${billId}/detailed` : `/bills/${billId}`
        );
        return;
      }

      // URLから ?difficulty パラメータを削除
      const url = new URL(window.location.href);
      if (url.searchParams.get("difficulty") !== null) {
        url.searchParams.delete("difficulty");
        // パラメータを削除したURLでリロード
        // ただし、スクロール位置は維持されない
        window.location.replace(url.toString());
      } else {
        // パラメータがない場合は通常のリロード
        // この場合はスクロール位置は維持される
        window.location.reload();
      }
    } catch (error) {
      console.error("Failed to update difficulty level:", error);
      // エラーの場合は元に戻す
      setSelectedLevel(currentLevel);
    } finally {
      setIsChanging(false);
    }
  };

  return (
    <div
      className="flex items-center gap-2"
      title="「詳しく」をオンにすると、正式な内容（議案の正式な文章）で読めます"
    >
      <span className="flex flex-col leading-tight" style={labelStyle}>
        <span className="text-sm font-bold">
          {label != null ? (
            label
          ) : (
            <span>
              <span className="hidden md:inline-block">説明をもっと</span>
              詳しく
            </span>
          )}
        </span>
        {label == null ? (
          <span className="text-[11px] font-normal text-slate-600">
            <span className="sm:hidden">正式な内容</span>
            <span className="hidden sm:inline">正式な内容で読む</span>
          </span>
        ) : null}
      </span>
      <Switch
        id={`${uniqueId}-difficulty-toggle`}
        checked={selectedLevel === "hard"}
        onCheckedChange={handleToggle}
        disabled={isChanging}
        aria-label="詳しく表示（正式な内容で読む）の切り替え"
      />
    </div>
  );
}
