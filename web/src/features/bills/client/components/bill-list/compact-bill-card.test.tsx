// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  createMockBill,
  createMockBillContent,
} from "@/app/dev/_lib/mock-data";
import { CompactBillCard } from "./compact-bill-card";

/** 日付の行だけを狙う。行全体に一致させて、ステータスバッジの文言と混ざらないようにする。 */
const DATE_LINE = /^\d{4}\.\d+\.\d+ (提出|可決|認定|同意|承認|議決済み)$/;

describe("CompactBillCard", () => {
  it("やさしい一文を見出しにし、正式な件名を添えに出す", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          plain_summary: "給食を無償にします。",
          bill_content: createMockBillContent({
            title: "給食を無償にする法案",
            summary: "給食を無償にします。",
          }),
        })}
      />
    );

    expect(
      screen.getByRole("heading", { name: /給食を無償にします/ })
    ).toBeInTheDocument();
    expect(screen.getByText("給食を無償にする法案")).toBeInTheDocument();
    // ふつうの要約は見出しと同じ文なので、要約として二重に出さない。
    expect(screen.getAllByText("給食を無償にします。")).toHaveLength(1);
  });

  it("難しい難易度でも見出しはやさしい一文のまま、審議結果の行も出す", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          plain_summary: "給食を無償にします。",
          bill_content: createMockBillContent({
            title: "給食を無償にする法案",
            summary: "審議結果：可決しました。",
            difficulty_level: "hard",
          }),
        })}
      />
    );

    expect(
      screen.getByRole("heading", { name: /給食を無償にします/ })
    ).toBeInTheDocument();
    expect(screen.getByText("給食を無償にする法案")).toBeInTheDocument();
    expect(screen.getByText("審議結果：可決しました。")).toBeInTheDocument();
  });

  it("やさしい一文が無ければふつうの要約を見出しにする", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          bill_content: createMockBillContent({
            title: "給食を無償にする法案",
            summary: "給食を無償にします。",
            difficulty_level: "normal",
          }),
        })}
      />
    );

    expect(
      screen.getByRole("heading", { name: /給食を無償にします/ })
    ).toBeInTheDocument();
    expect(screen.getByText("給食を無償にする法案")).toBeInTheDocument();
  });

  /*
    カードの取得は bill_contents!inner なので、この経路は通常は通らない。
    フォールバックが消えたときに見出しが空になるのを防ぐための保険。
  */
  it("タイトルが無ければ正式名称を見出しにする", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          name: "学校給食法の一部を改正する法律案",
          bill_content: undefined,
          is_review_completed: false,
        })}
      />
    );

    expect(
      screen.getByRole("heading", { name: "学校給食法の一部を改正する法律案" })
    ).toBeInTheDocument();
  });

  it("要約が見出しと違えば見出しの下に出す", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          plain_summary: "やさしい見出しです。",
          bill_content: createMockBillContent({
            summary: "福富みらいベースを作るかどうかを決める議案です。",
            difficulty_level: "hard",
          }),
        })}
      />
    );

    expect(
      screen.getByText("福富みらいベースを作るかどうかを決める議案です。")
    ).toBeInTheDocument();
  });

  it("要約が空なら要約の行を出さない", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          bill_content: createMockBillContent({ summary: "" }),
        })}
      />
    );

    // 既定モックの要約文が漏れて出ていないこと
    expect(
      screen.queryByText(/この法案は開発プレビュー用のサンプルデータです/)
    ).not.toBeInTheDocument();
  });

  it("レビュー完了のときだけ完了バッジを添える", () => {
    const { rerender } = render(
      <CompactBillCard bill={createMockBill({ is_review_completed: false })} />
    );
    expect(
      screen.queryByRole("img", { name: "レビュー完了" })
    ).not.toBeInTheDocument();

    rerender(
      <CompactBillCard bill={createMockBill({ is_review_completed: true })} />
    );
    expect(
      screen.getByRole("img", { name: "レビュー完了" })
    ).toBeInTheDocument();
  });

  it("議決済みの日付には結果ラベル（通常の議案は「可決」）を添える", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          status: "enacted",
          submitted_date: "2026-02-03",
        })}
      />
    );

    expect(screen.getByText(DATE_LINE)).toHaveTextContent("2026.2.3 可決");
  });

  it("議決済みでなければ「提出」を添える", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          status: "introduced",
          submitted_date: "2026-02-03",
        })}
      />
    );

    expect(screen.getByText(DATE_LINE)).toHaveTextContent("2026.2.3 提出");
  });

  // 議決済みでも日付が無いことはある。バッジの結果ラベルと取り違えない。
  it("日付が無ければ日付の行を出さない", () => {
    render(
      <CompactBillCard
        bill={createMockBill({ status: "enacted", submitted_date: null })}
      />
    );

    expect(screen.queryByText(DATE_LINE)).not.toBeInTheDocument();
  });

  // staging で多くの議案がサムネイル未設定だった。無い側も崩れずに出る必要がある。
  it("サムネイルが未設定なら画像を出さない", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          name: "揮発油税等の暫定税率の廃止等に関する法律案",
          thumbnail_url: null,
        })}
      />
    );

    // レビュー完了バッジも img なので、サムネイルの代替テキストで狙う。
    expect(
      screen.queryByRole("img", {
        name: "揮発油税等の暫定税率の廃止等に関する法律案",
      })
    ).not.toBeInTheDocument();
  });

  it("サムネイルがあれば正式名称を代替テキストにして出す", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          name: "揮発油税等の暫定税率の廃止等に関する法律案",
          thumbnail_url: "https://example.com/thumb.png",
        })}
      />
    );

    expect(
      screen.getByRole("img", {
        name: "揮発油税等の暫定税率の廃止等に関する法律案",
      })
    ).toBeInTheDocument();
  });

  it("既定では説明文の抜粋を出さない", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          plain_excerpt: "工事は、下黒瀬小学校の校舎を改修する工事です。",
        })}
      />
    );

    expect(
      screen.queryByText(/下黒瀬小学校の校舎を改修する工事です/)
    ).not.toBeInTheDocument();
  });

  it("showExcerpt のときだけ説明文の抜粋を出す", () => {
    render(
      <CompactBillCard
        bill={createMockBill({
          plain_excerpt: "工事は、下黒瀬小学校の校舎を改修する工事です。",
        })}
        showExcerpt
      />
    );

    expect(
      screen.getByText(/下黒瀬小学校の校舎を改修する工事です/)
    ).toBeInTheDocument();
  });
});
