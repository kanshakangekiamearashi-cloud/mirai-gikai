import { describe, expect, it } from "vitest";
import {
  compareBillsByNumber,
  compareBillsByPublishedAtDesc,
  getBillSortKey,
} from "./bill-sort";

const bill = (name: string) => ({ name });

describe("getBillSortKey", () => {
  it("市長提出議案は番号を取り出す", () => {
    expect(getBillSortKey("第85号 令和8年度広島市一般会計補正予算")).toEqual({
      groupRank: 0,
      number: 85,
    });
  });

  it("諮問・議員提出・意見書案・決議案を区別する", () => {
    expect(
      getBillSortKey("諮問第7号 人権擁護委員候補者の推薦について")
    ).toEqual({
      groupRank: 1,
      number: 7,
    });
    expect(
      getBillSortKey("議員提出第12号 広島市議会議員定数に関する条例")
    ).toEqual({ groupRank: 2, number: 12 });
    expect(getBillSortKey("意見書案第30号 核兵器禁止条約")).toEqual({
      groupRank: 3,
      number: 30,
    });
    expect(getBillSortKey("決議案第7号 中東地域における人道危機")).toEqual({
      groupRank: 4,
      number: 7,
    });
  });

  it("番号のない議案は最後のグループにする", () => {
    expect(getBillSortKey("議員派遣 議員派遣について").groupRank).toBe(6);
  });
});

describe("compareBillsByNumber", () => {
  it("番号の昇順に並ぶ（文字列順ではなく数値順）", () => {
    const names = ["第109号", "第85号", "第100号", "第9号"];
    const sorted = names.map(bill).sort(compareBillsByNumber);
    expect(sorted.map((b) => b.name)).toEqual([
      "第9号",
      "第85号",
      "第100号",
      "第109号",
    ]);
  });

  it("第81号〜第84号が番号順に並ぶ", () => {
    const names = [
      "第84号 監査委員の選任の同意について",
      "第81号 副市長の選任の同意について",
      "第82号 農業委員会委員の任命の同意について",
      "第83号 監査委員の選任の同意について",
    ];
    const sorted = names.map(bill).sort(compareBillsByNumber);
    expect(sorted.map((b) => b.name.slice(0, 4))).toEqual([
      "第81号",
      "第82号",
      "第83号",
      "第84号",
    ]);
  });

  it("種別の順序は市長提出→諮問→議員提出→意見書案の順", () => {
    const names = [
      "意見書案第30号 意見書",
      "議員提出第11号 条例改正",
      "諮問第7号 推薦について",
      "第109号 同意について",
    ];
    const sorted = names.map(bill).sort(compareBillsByNumber);
    expect(sorted.map((b) => b.name)).toEqual([
      "第109号 同意について",
      "諮問第7号 推薦について",
      "議員提出第11号 条例改正",
      "意見書案第30号 意見書",
    ]);
  });
});

describe("compareBillsByPublishedAtDesc", () => {
  it("提出日の新しい順、同日は議案番号順", () => {
    const bills = [
      { name: "第84号", published_at: "2026-06-26" },
      { name: "第58号", published_at: "2026-06-16" },
      { name: "第81号", published_at: "2026-06-26" },
    ];
    const sorted = [...bills].sort(compareBillsByPublishedAtDesc);
    expect(sorted.map((b) => b.name)).toEqual(["第81号", "第84号", "第58号"]);
  });

  it("提出日が null の議案は最後に置く", () => {
    const bills = [
      { name: "第2号", published_at: null },
      { name: "第1号", published_at: "2026-02-13" },
    ];
    const sorted = [...bills].sort(compareBillsByPublishedAtDesc);
    expect(sorted.map((b) => b.name)).toEqual(["第1号", "第2号"]);
  });
});
