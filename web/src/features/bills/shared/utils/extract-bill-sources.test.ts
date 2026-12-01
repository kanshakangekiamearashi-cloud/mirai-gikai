import { describe, expect, it } from "vitest";
import { splitBillSources } from "./extract-bill-sources";

const CONTENT_WITH_SOURCES = `## どんな議案ですか

本文の説明です。

## 出典・関連リンク

※出典はすべて東広島市議会の公式公表資料です（2026年11月17日確認）。

- [議案書（東広島市議会）](https://www.city.higashihiroshima.lg.jp/material/files/group/78/gian.pdf)
- [会議結果（東広島市議会）](https://www.city.higashihiroshima.lg.jp/gikai/kekka.html)`;

describe("splitBillSources", () => {
  it("出典節を本文から分離し、注記とリンクを取り出す", () => {
    const { body, sources } = splitBillSources(CONTENT_WITH_SOURCES);

    expect(body).toBe("## どんな議案ですか\n\n本文の説明です。");
    expect(sources?.note).toBe(
      "出典はすべて東広島市議会の公式公表資料です（2026年11月17日確認）。"
    );
    expect(sources?.links).toEqual([
      {
        label: "議案書（東広島市議会）",
        url: "https://www.city.higashihiroshima.lg.jp/material/files/group/78/gian.pdf",
      },
      {
        label: "会議結果（東広島市議会）",
        url: "https://www.city.higashihiroshima.lg.jp/gikai/kekka.html",
      },
    ]);
  });

  it("出典節が無い本文はそのまま返し、sources は null", () => {
    const content = "## どんな議案ですか\n\n本文だけです。";
    const { body, sources } = splitBillSources(content);

    expect(body).toBe(content);
    expect(sources).toBeNull();
  });

  it("注記が無い出典節でもリンクだけ取り出す", () => {
    const content =
      "本文。\n\n## 出典・関連リンク\n\n- [資料](https://example.com/a.pdf)";
    const { sources } = splitBillSources(content);

    expect(sources?.note).toBeNull();
    expect(sources?.links).toEqual([
      { label: "資料", url: "https://example.com/a.pdf" },
    ]);
  });

  it("本文中のリンクは出典として取り出さない", () => {
    const content = `## どんな議案ですか

詳しくは[市ホームページ](https://example.com/top)を見てください。

## 出典・関連リンク

- [議案書](https://example.com/gian.pdf)`;
    const { body, sources } = splitBillSources(content);

    expect(body).toContain("[市ホームページ](https://example.com/top)");
    expect(sources?.links).toEqual([
      { label: "議案書", url: "https://example.com/gian.pdf" },
    ]);
  });
});
