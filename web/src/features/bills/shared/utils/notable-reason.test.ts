import { describe, expect, it } from "vitest";
import { buildNotableReason } from "./notable-reason";

describe("buildNotableReason", () => {
  it("賛否が分かれた場合は票数と会派別記録なしを併記する", () => {
    expect(
      buildNotableReason({
        hasCommitteeQa: false,
        normalContent: "採決の結果、賛成26・反対1で原案可決しました。",
      })
    ).toBe("賛否が分かれた議案（賛成26人・反対1人）／会派別の賛否は記録なし");
  });

  it("委員会質疑のみの場合はその旨だけを返す", () => {
    expect(
      buildNotableReason({
        hasCommitteeQa: true,
        normalContent: "全会一致で原案可決しました。",
      })
    ).toBe("委員会で質疑があった議案");
  });

  it("両方に当てはまる場合は両方を並べる", () => {
    expect(
      buildNotableReason({
        hasCommitteeQa: true,
        normalContent: "賛成26・反対1",
      })
    ).toBe(
      "賛否が分かれた議案（賛成26人・反対1人）・委員会で質疑があった議案／会派別の賛否は記録なし"
    );
  });

  it("どちらにも当てはまらなければ null（理由を作らない）", () => {
    expect(
      buildNotableReason({
        hasCommitteeQa: false,
        normalContent: "賛成多数で原案可決しました。",
      })
    ).toBeNull();
    expect(
      buildNotableReason({ hasCommitteeQa: false, normalContent: null })
    ).toBeNull();
  });
});
