import { describe, expect, it } from "vitest";
import {
  getEnactedOutcomeLabel,
  getSenketsuShobunNote,
  getSettledStatusLabel,
} from "./bill-status-label";

describe("getEnactedOutcomeLabel", () => {
  it("通常の議案（条例・予算など）は「可決」", () => {
    expect(
      getEnactedOutcomeLabel(
        "議案第85号 令和8年度東広島市一般会計補正予算（第1号）"
      )
    ).toBe("可決");
    expect(
      getEnactedOutcomeLabel("委員会提出議案第2号 意見書の提出について")
    ).toBe("可決");
    expect(getEnactedOutcomeLabel("議長発議 議員派遣について")).toBe("可決");
  });

  it("同意案は「同意」", () => {
    expect(
      getEnactedOutcomeLabel("同意案第109号 公平委員会委員の選任の同意について")
    ).toBe("同意");
  });

  it("承認案（専決処分の承認）は「承認」", () => {
    expect(getEnactedOutcomeLabel("承認案第133号 専決処分の承認について")).toBe(
      "承認"
    );
  });

  it("決算の認定は「認定」", () => {
    expect(
      getEnactedOutcomeLabel(
        "議案第155号 令和7年度東広島市歳入歳出決算の認定について"
      )
    ).toBe("認定");
    expect(
      getEnactedOutcomeLabel(
        "議案第156号 令和7年度東広島市下水道事業会計決算の認定について"
      )
    ).toBe("認定");
  });

  it("決算でない「認定」（市道の路線の認定）は「可決」", () => {
    expect(getEnactedOutcomeLabel("議案第60号 市道の路線の認定について")).toBe(
      "可決"
    );
  });

  it("諮問（意見を求める人事案件）は、答申内容がデータに無いため「議決済み」", () => {
    expect(
      getEnactedOutcomeLabel(
        "諮問第3号 人権擁護委員の候補者の推薦につき意見を求めることについて"
      )
    ).toBe("議決済み");
  });

  it("名称が無い場合は「可決」に倒す（「成立」にはしない）", () => {
    expect(getEnactedOutcomeLabel(null)).toBe("可決");
    expect(getEnactedOutcomeLabel(undefined)).toBe("可決");
    expect(getEnactedOutcomeLabel("")).toBe("可決");
  });
});

describe("getSettledStatusLabel", () => {
  it("否決・報告・撤回承認を返す", () => {
    expect(getSettledStatusLabel("rejected")).toBe("否決");
    expect(getSettledStatusLabel("reported")).toBe("報告");
    expect(getSettledStatusLabel("withdrawn")).toBe("撤回承認");
  });

  it("結果未確定のステータスは null", () => {
    expect(getSettledStatusLabel("enacted")).toBeNull();
    expect(getSettledStatusLabel("introduced")).toBeNull();
    expect(getSettledStatusLabel("preparing")).toBeNull();
  });
});

describe("getSenketsuShobunNote", () => {
  it("承認案の専決処分は第179条の注記を返す", () => {
    expect(getSenketsuShobunNote("承認案第105号 専決処分の承認について")).toBe(
      "専決処分（地方自治法第179条）：市長が議会の議決に先立って決めた事項について、議会の承認を求める案件です。"
    );
  });

  it("報告の専決処分は第180条の注記を返す", () => {
    expect(getSenketsuShobunNote("報告第14号 専決処分の報告について")).toBe(
      "専決処分（地方自治法第180条）：市長が議会の議決に先立って決めた事項を議会へ報告する案件で、議決は行われません。"
    );
  });

  it("専決処分でない議案は null", () => {
    expect(getSenketsuShobunNote("議案第139号 計画の改定について")).toBeNull();
    expect(getSenketsuShobunNote("同意案第38号 人事の同意について")).toBeNull();
  });
});
