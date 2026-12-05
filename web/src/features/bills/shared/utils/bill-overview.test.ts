import { describe, expect, it } from "vitest";
import {
  extractBillOverview,
  removeBillOverviewSection,
} from "./bill-overview";

const CONTENT = `## 概要
概要の1段落目です。

概要の2段落目です。

## この議案のポイント
ポイントの本文です。
`;

describe("extractBillOverview", () => {
  it("先頭の概要セクションを取り出す", () => {
    expect(extractBillOverview(CONTENT)).toBe(
      "概要の1段落目です。\n\n概要の2段落目です。"
    );
  });

  it("概要セクションがない場合は null を返す", () => {
    expect(extractBillOverview("## 案件\n本文です。")).toBeNull();
  });

  it("content が null・undefined の場合は null を返す", () => {
    expect(extractBillOverview(null)).toBeNull();
    expect(extractBillOverview(undefined)).toBeNull();
  });

  it("概要だけの本文でも取り出せる", () => {
    expect(extractBillOverview("## 概要\n概要だけです。")).toBe(
      "概要だけです。"
    );
  });
});

describe("removeBillOverviewSection", () => {
  it("先頭の概要セクションを取り除く", () => {
    expect(removeBillOverviewSection(CONTENT)).toBe(
      "## この議案のポイント\nポイントの本文です。\n"
    );
  });

  it("概要セクションがない場合は元の本文をそのまま返す", () => {
    const content = "## 案件\n本文です。";
    expect(removeBillOverviewSection(content)).toBe(content);
  });

  it("概要だけの本文では空文字を返す", () => {
    expect(removeBillOverviewSection("## 概要\n概要だけです。")).toBe("");
  });
});
