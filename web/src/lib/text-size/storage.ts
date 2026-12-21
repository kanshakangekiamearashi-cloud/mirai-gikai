/**
 * 文字サイズ設定の保存（localStorage）。
 * ふりがな設定と同じくブラウザ内にだけ保存し、サーバーへ送らない。
 * 反映は <html data-text-size="large|x-large"> と globals.css の
 * font-size 指定で行い、rem 基準の文字が全ページでまとめて大きくなる。
 */

export const TEXT_SIZE_STORAGE_KEY = "text-size";

export type TextSize = "standard" | "large" | "x-large";

export function parseTextSize(value: string | null): TextSize {
  return value === "large" || value === "x-large" ? value : "standard";
}

export function getTextSizeFromStorage(): TextSize {
  if (typeof window === "undefined") return "standard";
  try {
    return parseTextSize(localStorage.getItem(TEXT_SIZE_STORAGE_KEY));
  } catch {
    return "standard";
  }
}

/** 設定を保存し、その場で全ページ共通の表示に反映する（リロード不要）。 */
export function applyTextSize(size: TextSize): void {
  if (typeof window === "undefined") return;
  try {
    if (size === "standard") {
      localStorage.removeItem(TEXT_SIZE_STORAGE_KEY);
    } else {
      localStorage.setItem(TEXT_SIZE_STORAGE_KEY, size);
    }
  } catch {
    // 保存できなくても今回の表示には反映する
  }
  if (size === "standard") {
    document.documentElement.removeAttribute("data-text-size");
  } else {
    document.documentElement.dataset.textSize = size;
  }
}

/**
 * 描画前に保存済み設定を反映する初期化スクリプト（layout.tsx で埋め込む）。
 * 文字が一瞬小さいまま表示されるちらつきを防ぐ。
 */
export const TEXT_SIZE_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("${TEXT_SIZE_STORAGE_KEY}");if(s==="large"||s==="x-large"){document.documentElement.dataset.textSize=s;}}catch(e){}})();`;
