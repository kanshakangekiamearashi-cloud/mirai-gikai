"use client";

import { useEffect, useState } from "react";
import {
  applyTextSize,
  getTextSizeFromStorage,
  type TextSize,
} from "./storage";

const OPTIONS: { value: TextSize; label: string }[] = [
  { value: "standard", label: "標準" },
  { value: "large", label: "大きめ" },
  { value: "x-large", label: "特大" },
];

/**
 * 文字サイズ切替（ハンバーガーメニュー内、ふりがな設定の下）。
 * 選んだ大きさはこのブラウザに保存され、全ページに効く。
 */
export function TextSizeToggle() {
  const [size, setSize] = useState<TextSize>("standard");

  useEffect(() => {
    setSize(getTextSizeFromStorage());
  }, []);

  const handleSelect = (next: TextSize) => {
    setSize(next);
    applyTextSize(next);
  };

  return (
    <div>
      <div className="text-sm font-medium">文字サイズ</div>
      <div
        className="mt-1.5 flex gap-1"
        role="group"
        aria-label="文字サイズの切り替え"
      >
        {OPTIONS.map((option) => {
          const active = size === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelect(option.value)}
              className={
                active
                  ? "min-h-11 flex-1 rounded-full border border-primary bg-primary px-2 text-sm font-bold text-primary-foreground"
                  : "min-h-11 flex-1 rounded-full border border-primary/30 bg-white px-2 text-sm font-bold text-primary"
              }
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
