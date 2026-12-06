import { describe, expect, it } from "vitest";
import {
  createMockBill,
  createMockBillContent,
} from "@/app/dev/_lib/mock-data";
import {
  getBillHeading,
  getBillNumberLabel,
  getBillSubTitle,
  getBillSubTitleWithNumber,
} from "./bill-display";

describe("getBillHeading", () => {
  it("plain_summary があれば難易度によらずそれを見出しにする", () => {
    const bill = createMockBill({
      plain_summary: "福富みらいベースを作るかどうかを決める議案です。",
      bill_content: createMockBillContent({
        difficulty_level: "hard",
        title:
          "東広島市福富みらいベースの設置及び管理に関する条例の制定について",
        summary: "審議結果：原案可決（令和8年第3回定例会）",
      }),
    });

    expect(getBillHeading(bill)).toBe(
      "福富みらいベースを作るかどうかを決める議案です。"
    );
  });

  it("plain_summary が無く表示中が「ふつう」なら、その要約を見出しにする", () => {
    const bill = createMockBill({
      plain_summary: null,
      bill_content: createMockBillContent({
        difficulty_level: "normal",
        summary: "やさしい一文です。",
      }),
    });

    expect(getBillHeading(bill)).toBe("やさしい一文です。");
  });

  it("plain_summary が無く表示中が「難しい」なら、要約ではなく件名を見出しにする", () => {
    const bill = createMockBill({
      plain_summary: null,
      bill_content: createMockBillContent({
        difficulty_level: "hard",
        title: "正式な件名",
        summary: "審議結果：原案可決（令和8年第3回定例会）",
      }),
    });

    expect(getBillHeading(bill)).toBe("正式な件名");
  });

  it("コンテンツが無ければ正式名称を見出しにする", () => {
    const bill = createMockBill({
      name: "学校給食法の一部を改正する法律案",
      bill_content: undefined,
      plain_summary: null,
    });

    expect(getBillHeading(bill)).toBe("学校給食法の一部を改正する法律案");
  });
});

describe("getBillSubTitle", () => {
  it("見出しがやさしい一文なら、正式な件名を添えにする", () => {
    const bill = createMockBill({
      plain_summary: "やさしい一文です。",
      bill_content: createMockBillContent({
        title: "正式な件名",
      }),
    });

    expect(getBillSubTitle(bill)).toBe("正式な件名");
  });

  it("見出しと件名が同じなら null を返す", () => {
    const bill = createMockBill({
      plain_summary: null,
      bill_content: createMockBillContent({
        difficulty_level: "hard",
        title: "正式な件名",
        summary: "審議結果：原案可決",
      }),
    });

    expect(getBillSubTitle(bill)).toBeNull();
  });

  it("コンテンツが無く見出しが正式名称そのものなら null を返す", () => {
    const bill = createMockBill({
      name: "正式名称",
      bill_content: undefined,
      plain_summary: null,
    });

    expect(getBillSubTitle(bill)).toBeNull();
  });
});

describe("getBillNumberLabel", () => {
  it("正式名称の先頭から議案番号を取り出す", () => {
    expect(getBillNumberLabel("議案第139号 令和8年度補正予算")).toBe(
      "議案第139号"
    );
    expect(getBillNumberLabel("同意案第38号 人事の同意について")).toBe(
      "同意案第38号"
    );
    expect(getBillNumberLabel("報告第14号 専決処分の報告について")).toBe(
      "報告第14号"
    );
    expect(getBillNumberLabel("諮問第136号 人権擁護委員の推薦")).toBe(
      "諮問第136号"
    );
    expect(getBillNumberLabel("承認案第105号 専決処分の承認について")).toBe(
      "承認案第105号"
    );
    expect(getBillNumberLabel("委員会提出議案第4号 意見書")).toBe(
      "委員会提出議案第4号"
    );
  });

  it("番号の無い議案（議長発議など）では null を返す", () => {
    expect(getBillNumberLabel("議長発議 議員派遣について")).toBeNull();
    expect(getBillNumberLabel("正式名称のみ")).toBeNull();
  });
});

describe("getBillSubTitleWithNumber", () => {
  it("件名の前に議案番号を付ける", () => {
    const bill = createMockBill({
      name: "報告第14号 専決処分の報告について",
      plain_summary: "専決処分の報告です。",
      bill_content: createMockBillContent({
        difficulty_level: "normal",
        title: "専決処分の報告について",
        summary: "専決処分の報告です。",
      }),
    });

    expect(getBillSubTitleWithNumber(bill)).toBe(
      "報告第14号 専決処分の報告について"
    );
  });

  it("件名が正式名称そのまま（番号を含む）なら二重に付けない", () => {
    const bill = createMockBill({
      name: "議案第58号 調停の成立について",
      plain_summary: null,
      bill_content: undefined,
    });

    // 見出し＝正式名称で件名は null になるが、番号だけは返す
    expect(getBillSubTitleWithNumber(bill)).toBe("議案第58号");
  });

  it("番号の無い議案では件名をそのまま返す", () => {
    const bill = createMockBill({
      name: "議長発議 議員派遣について",
      plain_summary: "議員派遣の報告です。",
      bill_content: createMockBillContent({
        difficulty_level: "normal",
        title: "議員派遣について",
        summary: "議員派遣の報告です。",
      }),
    });

    expect(getBillSubTitleWithNumber(bill)).toBe("議員派遣について");
  });
});
