import { describe, expect, it } from "vitest";
import { validateChatAnswer } from "@/features/chat/server/utils/validate-chat-answer";
import type {
  CouncilBillDigestEntry,
  CouncilCommitteeDigestEntry,
  CouncilMember,
  CouncilSessionDigestData,
  GeneralQuestion,
} from "../types";
import {
  buildCouncilDigest,
  buildMultiSessionCouncilDigest,
} from "./build-council-digest";

function makeQuestion(
  overrides: Partial<GeneralQuestion> = {}
): GeneralQuestion {
  return {
    id: "q1",
    diet_session_id: "s1",
    speaker_name: "山田 太郎",
    speaker_faction: "会派A",
    asked_on: "2026-09-08",
    seq: 1,
    topic: "項目1",
    answer_summary: "要旨",
    answer_detail: null,
    answer_detail_source: null,
    issue_point: null,
    answer_source: "議会だよりvol.213",
    answer_status: "summary_published",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function makeMember(overrides: Partial<CouncilMember> = {}): CouncilMember {
  return {
    id: "m1",
    diet_session_id: "s1",
    name: "山田 太郎",
    reading: "やまだ たろう",
    faction: "会派A",
    role: "member",
    seq: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

/**
 * 実データと同じ規模の一般質問フィクスチャを作る。
 * 質問者21名・全40項目（先頭19名が2項目、残り2名が1項目）、
 * うち30項目が答弁要旨公表済み、10項目が未公表。
 */
function makeSessionQuestions(): GeneralQuestion[] {
  const questions: GeneralQuestion[] = [];
  let seq = 0;
  for (let speaker = 1; speaker <= 21; speaker++) {
    const itemCount = speaker <= 19 ? 2 : 1;
    for (let item = 0; item < itemCount; item++) {
      seq += 1;
      const published = seq <= 30;
      questions.push(
        makeQuestion({
          id: `q${seq}`,
          seq,
          speaker_name: `質問者${speaker}`,
          speaker_faction: `会派${((speaker - 1) % 3) + 1}`,
          topic: `質問項目${seq}`,
          answer_summary: published ? `答弁要旨${seq}` : null,
          answer_source: published ? "議会だよりvol.213" : null,
          answer_status: published ? "summary_published" : "not_published",
        })
      );
    }
  }
  return questions;
}

/**
 * 実データと同じ規模の議員名簿フィクスチャを作る。
 * 全29名・8会派（7,6,5,3,3,2,2,1名）、議長と副議長を含む。
 */
function makeSessionMembers(): CouncilMember[] {
  const factionSizes = [7, 6, 5, 3, 3, 2, 2, 1];
  const members: CouncilMember[] = [];
  let seq = 0;
  factionSizes.forEach((size, factionIndex) => {
    for (let i = 0; i < size; i++) {
      seq += 1;
      members.push(
        makeMember({
          id: `m${seq}`,
          seq,
          name: `議員${seq}`,
          faction: `会派${factionIndex + 1}`,
          role: seq === 1 ? "chair" : seq === 8 ? "vice_chair" : "member",
        })
      );
    }
  });
  return members;
}

function makeCommittee(
  overrides: Partial<CouncilCommitteeDigestEntry> = {}
): CouncilCommitteeDigestEntry {
  return {
    name: "総務委員会",
    seq: 1,
    chairName: "佐藤 太郎",
    viceChairName: "鈴木 花子",
    memberNames: ["田中 一郎", "高橋 二郎"],
    ...overrides,
  };
}

describe("buildCouncilDigest", () => {
  it("一般質問の総数（質問者数・項目数）を見出しに含める", () => {
    const digest = buildCouncilDigest(makeSessionQuestions(), []);

    expect(digest).toContain("一般質問（質問者21名・全40項目、登壇順）");
  });

  it("質問者を登壇順に並べ、全項目のタイトルを含む", () => {
    const digest = buildCouncilDigest(makeSessionQuestions(), []);

    const first = digest.indexOf("1. 質問者1（");
    const second = digest.indexOf("2. 質問者2（");
    const last = digest.indexOf("21. 質問者21（");
    expect(first).toBeGreaterThanOrEqual(0);
    expect(second).toBeGreaterThan(first);
    expect(last).toBeGreaterThan(second);

    const topicLines = digest
      .split("\n")
      .filter((line) => line.startsWith("- 質問項目"));
    expect(topicLines).toHaveLength(40);
  });

  it("公表済みの答弁要旨は全文含め、未公表の項目にはマーカーを付ける", () => {
    const digest = buildCouncilDigest(makeSessionQuestions(), []);

    const summaryLines = digest
      .split("\n")
      .filter((line) => line.startsWith("  答弁要旨"));
    expect(summaryLines).toHaveLength(30);
    expect(digest).toContain("答弁要旨1");
    expect(digest).toContain("答弁要旨30");

    const unpublishedCount = digest.split("（答弁要旨は未公表）").length - 1;
    expect(unpublishedCount).toBe(10);
    expect(digest).toContain("- 質問項目40（答弁要旨は未公表）");
  });

  it("議員名簿は総数・議長副議長・会派別（合計29名）を含む", () => {
    const digest = buildCouncilDigest([], makeSessionMembers());

    expect(digest).toContain("議員名簿（全29名）");
    expect(digest).toContain("議長：議員1／副議長：議員8");

    const factionLines = digest
      .split("\n")
      .filter((line) => line.startsWith("- 会派"));
    expect(factionLines).toHaveLength(8);

    const totalByFaction = factionLines.reduce((sum, line) => {
      const match = line.match(/（(\d+)名）：/);
      return sum + (match ? Number(match[1]) : 0);
    }, 0);
    expect(totalByFaction).toBe(29);

    const listedNames = factionLines.flatMap((line) =>
      line
        .split("：")[1]
        .split("、")
        .map((name) => name.trim())
    );
    expect(listedNames).toHaveLength(29);
    expect(listedNames).toContain("議員29");
  });

  it("一般質問と議員名簿の両方を含むダイジェストを返す", () => {
    const digest = buildCouncilDigest(
      makeSessionQuestions(),
      makeSessionMembers()
    );

    expect(digest).toContain("一般質問（質問者21名・全40項目、登壇順）");
    expect(digest).toContain("議員名簿（全29名）");
  });

  it("両方とも空の場合は空文字列を返す", () => {
    expect(buildCouncilDigest([], [])).toBe("");
  });

  it("委員会セクションは議員名簿の後に、委員長・副委員長・委員を1行で含める", () => {
    const digest = buildCouncilDigest([], makeSessionMembers(), [
      makeCommittee(),
      makeCommittee({
        name: "文教委員会",
        seq: 2,
        chairName: "佐藤 次郎",
        viceChairName: "鈴木 三郎",
        memberNames: ["田中 四郎"],
      }),
    ]);

    expect(digest).toContain("委員会（全2委員会）");
    expect(digest).toContain(
      "- 総務委員会：委員長 佐藤 太郎、副委員長 鈴木 花子、委員 田中 一郎、高橋 二郎"
    );
    expect(digest).toContain(
      "- 文教委員会：委員長 佐藤 次郎、副委員長 鈴木 三郎、委員 田中 四郎"
    );
    // 委員会セクションは議員名簿セクションより後に出る
    expect(digest.indexOf("委員会（全2委員会）")).toBeGreaterThan(
      digest.indexOf("議員名簿（全29名）")
    );
  });

  it("委員会は seq 順に並べる", () => {
    const digest = buildCouncilDigest(
      [],
      [],
      [
        makeCommittee({ name: "文教委員会", seq: 2 }),
        makeCommittee({ name: "総務委員会", seq: 1 }),
      ]
    );

    expect(digest.indexOf("- 総務委員会")).toBeLessThan(
      digest.indexOf("- 文教委員会")
    );
  });

  it("委員長が記録されていない委員会では委員長の断片を省略する", () => {
    const digest = buildCouncilDigest(
      [],
      [],
      [makeCommittee({ chairName: null })]
    );

    const line = digest.split("\n").find((l) => l.startsWith("- 総務委員会"));
    expect(line).toBe(
      "- 総務委員会：副委員長 鈴木 花子、委員 田中 一郎、高橋 二郎"
    );
    // 副委員長にも「委員長」の文字列が含まれるため、委員会名の直後に
    // 委員長の役職として出ていないことだけを見る
    expect(line?.startsWith("- 総務委員会：委員長")).toBe(false);
  });

  it("副委員長も委員もいない委員会では名前だけの行になる", () => {
    const digest = buildCouncilDigest(
      [],
      [],
      [makeCommittee({ viceChairName: null, memberNames: [] })]
    );

    expect(digest).toContain("- 総務委員会：委員長 佐藤 太郎");
  });

  it("委員会が空の場合は委員会セクションを省略する", () => {
    const digest = buildCouncilDigest(
      makeSessionQuestions(),
      makeSessionMembers(),
      []
    );

    expect(digest).not.toContain("委員会（");
    // 引数自体を省略した場合も同じ
    expect(buildCouncilDigest([], makeSessionMembers())).not.toContain(
      "委員会（"
    );
  });

  it("片方だけの場合はそのセクションだけを返す", () => {
    const questionsOnly = buildCouncilDigest(makeSessionQuestions(), []);
    expect(questionsOnly).toContain("一般質問");
    expect(questionsOnly).not.toContain("議員名簿");

    const membersOnly = buildCouncilDigest([], makeSessionMembers());
    expect(membersOnly).toContain("議員名簿");
    expect(membersOnly).not.toContain("一般質問");
  });
});

function makeBill(
  overrides: Partial<CouncilBillDigestEntry> = {}
): CouncilBillDigestEntry {
  return {
    id: "b1",
    name: "議案第1号 テスト条例の一部改正について",
    plainHeading: "テスト条例の一部を変える議案",
    statusLabel: "原案可決",
    submittedDate: null,
    decisionDate: null,
    referredCommittee: null,
    voteBreakdown: null,
    numericHighlights: null,
    url: "https://mirai-gikai-higashihiroshima-shi.vercel.app/bills/b1",
    ...overrides,
  };
}

function makeSessionData(
  overrides: Partial<CouncilSessionDigestData> = {}
): CouncilSessionDigestData {
  return {
    sessionName: "令和8年第3回定例会",
    sessionSlug: "higashihiroshima-r8-3",
    questions: [],
    bills: [],
    committeeQa: [],
    ...overrides,
  };
}

describe("buildMultiSessionCouncilDigest", () => {
  it("収録会期を冒頭に示し、会期ごとに見出しで区切って新しい順に並べる", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          sessionName: "令和8年第3回定例会",
          questions: [makeQuestion()],
        }),
        makeSessionData({
          sessionName: "令和8年第2回定例会",
          questions: [makeQuestion({ id: "q2", topic: "第2回の項目" })],
        }),
        makeSessionData({
          sessionName: "令和8年第1回定例会",
          questions: [makeQuestion({ id: "q3", topic: "第1回の項目" })],
        }),
      ],
      []
    );

    expect(digest).toContain(
      "収録会期：令和8年第3回定例会、令和8年第2回定例会、令和8年第1回定例会（新しい順）"
    );
    const third = digest.indexOf("### 令和8年第3回定例会");
    const second = digest.indexOf("### 令和8年第2回定例会");
    const first = digest.indexOf("### 令和8年第1回定例会");
    expect(third).toBeGreaterThanOrEqual(0);
    expect(second).toBeGreaterThan(third);
    expect(first).toBeGreaterThan(second);
    // 会期内の一般質問は小見出しになる
    expect(digest).toContain("#### 一般質問（質問者1名・全1項目、登壇順）");
    expect(digest).toContain("第2回の項目");
    expect(digest).toContain("第1回の項目");
  });

  it("議案は正式名称・平易な見出し・審議結果を1行で含める", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          bills: [
            makeBill(),
            makeBill({
              name: "報告第2号 専決処分の報告について",
              plainHeading: null,
              statusLabel: "報告（議決対象外）",
            }),
          ],
        }),
      ],
      []
    );

    expect(digest).toContain("#### 議案（全2件）");
    expect(digest).toContain(
      "- 議案第1号 テスト条例の一部改正について｜テスト条例の一部を変える議案｜原案可決｜詳細：https://mirai-gikai-higashihiroshima-shi.vercel.app/bills/b1"
    );
    // 平易な見出しが無い議案は正式名称と審議結果だけの行になる
    expect(digest).toContain(
      "- 報告第2号 専決処分の報告について｜報告（議決対象外）｜詳細：https://mirai-gikai-higashihiroshima-shi.vercel.app/bills/b1"
    );
  });

  it("議案の付託委員会・賛否・数値は記録がある場合だけ断片を足す", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          bills: [
            makeBill({
              referredCommittee: "総務委員会",
              voteBreakdown: "賛成26・反対1・欠席1",
              numericHighlights: "一般会計に3億円を追加します。",
            }),
            makeBill({ name: "議案第2号 記録のない議案" }),
          ],
        }),
      ],
      []
    );

    expect(digest).toContain(
      "｜付託：総務委員会｜賛否：賛成26・反対1・欠席1｜数値：一般会計に3億円を追加します。｜詳細："
    );
    const plainLine = digest
      .split("\n")
      .find((line) => line.startsWith("- 議案第2号"));
    expect(plainLine).not.toContain("付託：");
    expect(plainLine).not.toContain("賛否：");
    expect(plainLine).not.toContain("数値：");
  });

  it("議案の提出日・議決日は記録がある場合だけ断片を足す", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          bills: [
            makeBill({
              submittedDate: "2026-06-08",
              decisionDate: "2026-06-25",
            }),
            makeBill({
              name: "報告第2号 専決処分の報告について",
              plainHeading: null,
              statusLabel: "報告（議決対象外）",
              submittedDate: "2026-06-08",
              decisionDate: null,
            }),
          ],
        }),
      ],
      []
    );

    expect(digest).toContain("｜提出：2026-06-08｜議決：2026-06-25｜詳細：");
    const reportLine = digest
      .split("\n")
      .find((line) => line.startsWith("- 報告第2号"));
    expect(reportLine).toContain("提出：2026-06-08");
    expect(reportLine).not.toContain("議決：");
  });

  it("ダイジェストの日付はバリデータの事実集合と整合する", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          bills: [
            makeBill({
              submittedDate: "2026-06-08",
              decisionDate: "2026-06-25",
            }),
          ],
        }),
      ],
      []
    );

    expect(digest).toContain("提出：2026-06-08");
    expect(digest).toContain("議決：2026-06-25");
    // モデルがその日付を日本語表記で答えた場合、extractDates で拾え、
    // DB 由来の事実集合に含まれる（= バリデータに止められない）。
    // getChatValidationFacts は同じ +9 時間シフトで DB の日付を事実集合に入れる。
    const facts = {
      amountsYen: new Set<number>(),
      dates: new Set(["2026-06-08", "2026-06-25"]),
      billResults: new Map<string, ReadonlySet<string>>(),
    };
    expect(validateChatAnswer("議決日は2026年6月25日です。", facts).ok).toBe(
      true
    );
    expect(validateChatAnswer("議決日は2026年6月26日です。", facts).ok).toBe(
      false
    );
  });

  it("一般質問には質問日・出典つき要旨・詳細答弁・一覧ページURLを含める", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          questions: [
            makeQuestion({
              asked_on: "2026-09-08",
              answer_summary: "要旨の文",
              answer_source: "会議録",
              answer_detail: "詳細な答弁の文",
              answer_detail_source: "会議録",
            }),
          ],
        }),
      ],
      []
    );

    expect(digest).toContain(
      "一覧ページ：https://mirai-gikai-higashihiroshima-shi.vercel.app/sessions/higashihiroshima-r8-3/questions"
    );
    expect(digest).toContain("（質問日：9月8日）");
    expect(digest).toContain("  答弁要旨（会議録）：要旨の文");
    expect(digest).toContain("  詳細答弁（会議録）：詳細な答弁の文");
  });

  it("長い詳細答弁は抜粋として切り取り、その旨をラベルに明示する", () => {
    const longDetail = `${"あ".repeat(350)}です。${"い".repeat(350)}です。`;
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          questions: [
            makeQuestion({
              answer_detail: longDetail,
              answer_detail_source: "会議録",
            }),
          ],
        }),
      ],
      []
    );

    expect(digest).toContain("  詳細答弁（会議録・抜粋）：");
    expect(digest).not.toContain("い".repeat(350));
  });

  it("委員会質疑は議案ごとにQ/Aと出典つきで含める", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          committeeQa: [
            {
              billName: "議案第1号 テスト条例の一部改正について",
              url: "https://mirai-gikai-higashihiroshima-shi.vercel.app/bills/b1",
              items: [
                {
                  question: "休館日の理由は",
                  answer: "利用実績によるものです",
                  source: "議会だよりvol.213",
                },
              ],
            },
          ],
        }),
      ],
      []
    );

    expect(digest).toContain("#### 委員会での質疑");
    expect(digest).toContain(
      "- 議案第1号 テスト条例の一部改正について（詳細：https://mirai-gikai-higashihiroshima-shi.vercel.app/bills/b1）"
    );
    expect(digest).toContain("  Q：休館日の理由は");
    expect(digest).toContain(
      "  A：利用実績によるものです（出典：議会だよりvol.213）"
    );
  });

  it("人口の答え方として住民基本台帳の数字を優先する注記を含める", () => {
    const digest = buildMultiSessionCouncilDigest([], []);

    expect(digest).toContain("人口の答え方：");
    expect(digest).toContain("住民基本台帳の数字を基準日つきで答えること");
    expect(digest).toContain("令和7年国勢調査の速報値では19万8,496人");
    expect(digest).toContain("人口の質問には使わない");
  });

  it("一般質問も議案も無い会期は丸ごと省略する", () => {
    const digest = buildMultiSessionCouncilDigest(
      [
        makeSessionData({
          sessionName: "令和8年第3回定例会",
          bills: [makeBill()],
        }),
        makeSessionData({ sessionName: "令和8年第2回定例会" }),
        makeSessionData({
          sessionName: "令和8年第1回定例会",
          questions: [makeQuestion()],
        }),
      ],
      []
    );

    expect(digest).not.toContain("令和8年第2回定例会");
    expect(digest).toContain(
      "収録会期：令和8年第3回定例会、令和8年第1回定例会（新しい順）"
    );
  });

  it("議員名簿と委員会には対象会期名を併記する", () => {
    const digest = buildMultiSessionCouncilDigest(
      [makeSessionData({ questions: [makeQuestion()] })],
      makeSessionMembers(),
      [makeCommittee()],
      "令和8年第3回定例会"
    );

    expect(digest).toContain("議員名簿（令和8年第3回定例会・全29名）");
    expect(digest).toContain("委員会（令和8年第3回定例会・全1委員会）");
    expect(digest).toContain("議長：議員1／副議長：議員8");
    expect(digest).toContain("- 総務委員会：委員長 佐藤 太郎");
  });

  it("会期名を渡さなければ議員名簿・委員会は従来の見出しになる", () => {
    const digest = buildMultiSessionCouncilDigest([], makeSessionMembers(), [
      makeCommittee(),
    ]);

    expect(digest).toContain("議員名簿（全29名）");
    expect(digest).toContain("委員会（全1委員会）");
  });

  it("すべて空の場合は市の基本情報のセクションのみを返す", () => {
    const expected = [
      "### 市の基本情報",
      "- 東広島市長：髙垣 廣德（たかがき ひろのり）。市の文書では髙垣廣徳・高垣 広徳とも表記される。現在3期目。",
      "- 副市長：川口 一成／教育長：市場 一也（いちば かずや、2期目（任期は令和9年3月31日まで））",
      "- 人口：190,361人、世帯数：93,187世帯（住民基本台帳、令和8年3月31日現在）",
      "- 人口の答え方：人口を聞かれたら、原則として上の住民基本台帳の数字を基準日つきで答えること。答弁要旨の中にある「令和7年国勢調査の速報値では19万8,496人」という数字は国勢調査という別の数え方のもので、人口の質問には使わない。国勢調査について聞かれたときにだけ、数え方が違うことを説明してから出すこと。",
      "- 面積：635.15 km²／市制施行：昭和49年（1974年）4月20日",
      "- 市の木：松／市の花：つつじ",
      "- 市役所本庁所在地：東広島市西条栄町8番29号",
      "- 提携都市：姉妹都市 北広島市（北海道）、親善都市 マリリア市（ブラジル）、友好都市 徳陽市（中国）",
      "- 議員定数：30人（現員29人・欠員1人（令和8年1月23日現在の議員名簿による））／議員の任期：令和5年4月27日〜令和9年4月26日",
      "- 令和8年度一般会計当初予算額：1,089億2千万円（108,920,000千円）",
      "- 政務活動費（令和7年度、会派へ議員1人当たり月額25,000円を交付）：交付総額 9,000,000円、支出 8,723,264円、返還 73,458円、自己負担 96,722円",
    ].join("\n");
    expect(buildMultiSessionCouncilDigest([], [])).toBe(expected);
    expect(buildMultiSessionCouncilDigest([makeSessionData()], [])).toBe(
      expected
    );
  });

  it("市の基本情報に執行部・人口・議会・予算・政務活動費を基準日・年度つきで含める", () => {
    const digest = buildMultiSessionCouncilDigest([], []);

    expect(digest).toContain("副市長：川口 一成");
    expect(digest).toContain("教育長：市場 一也（いちば かずや");
    // 人口は基準日つきでなければ、古い数字を現在の数字と誤認させる
    expect(digest).toContain(
      "人口：190,361人、世帯数：93,187世帯（住民基本台帳、令和8年3月31日現在）"
    );
    expect(digest).toContain("市の花：つつじ");
    expect(digest).toContain("姉妹都市 北広島市（北海道）");
    expect(digest).toContain("議員定数：30人（現員29人・欠員1人");
    expect(digest).toContain(
      "令和8年度一般会計当初予算額：1,089億2千万円（108,920,000千円）"
    );
    // 政務活動費は年度つきで、交付・支出・返還・自己負担の全額を含める
    expect(digest).toContain("政務活動費（令和7年度");
    expect(digest).toContain("交付総額 9,000,000円");
    expect(digest).toContain("支出 8,723,264円");
    expect(digest).toContain("返還 73,458円");
    expect(digest).toContain("自己負担 96,722円");
  });

  it("市の基本情報として市長名とふりがなを冒頭に含める", () => {
    const digest = buildMultiSessionCouncilDigest(
      [makeSessionData({ questions: [makeQuestion()] })],
      makeSessionMembers(),
      [makeCommittee()],
      "令和8年第3回定例会"
    );

    expect(digest).toContain("### 市の基本情報");
    expect(digest).toContain("髙垣 廣德（たかがき ひろのり）");
    // 市の基本情報は収録会期の案内・会期セクション・名簿より前に出る
    expect(digest.indexOf("### 市の基本情報")).toBe(0);
    expect(digest.indexOf("### 市の基本情報")).toBeLessThan(
      digest.indexOf("収録会期：")
    );
    expect(digest.indexOf("### 市の基本情報")).toBeLessThan(
      digest.indexOf("議員名簿（令和8年第3回定例会・全29名）")
    );
  });
});
