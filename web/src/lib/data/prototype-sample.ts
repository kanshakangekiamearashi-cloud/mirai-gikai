/**
 * Cloudflare試作フェーズ1の見本データ。
 * 出典は広島県公式サイトのみ（2026-12-20確認）。実データ移行はフェーズ2。
 */
export const prototypeSession = {
  slug: "reiwa8-9",
  name: "令和8年9月定例会",
  periodStart: "2026-09-18",
  periodEnd: "2026-10-06",
  checkedAt: "2026-12-20",
} as const;

export const prototypeBill = {
  id: "ken-62",
  billNumber: "県第62号議案",
  officialTitle: "令和８年度広島県一般会計補正予算（第２号）",
  plainTitle: "県の予算に約142億円を追加する補正予算",
  submittedDate: "2026-09-18",
  submittedBy: "知事",
  committees: [
    "総務委員会（所管事項）",
    "農林水産委員会（所管事項）",
    "建設委員会（所管事項）",
    "警察・商工労働委員会（所管事項）",
  ],
  committeeNote:
    "補正予算は所管事項ごとに各常任委員会へ付託され、10月1日の審査はいずれも原案可決でした（県議会だより第85号）。",
  decisionDate: "2026-10-06",
  decisionResult: "可決",
  decisionResultOfficialWording: "原案のとおり可決",
  vote: { for: 60, against: 2, totalVoting: 62 },
  voteNote:
    "賛否は会派単位で公表されています。賛成60・反対2・投票総数62は会派別人数と表決記号からの算出で、議長は表決に参加していません。",
  summary:
    "6月補正予算編成後の状況変化等を踏まえ、中東情勢・物価高などへの対応や「県政運営の基本方針2026」に掲げる重要施策の推進など、必要性が認められる取組を時機を逃さず実施するための一般会計補正予算です。歳入歳出それぞれ14,208,787千円（約142億900万円）を追加し、補正後の総額は1,178,363,381千円となります。",
  sources: [
    { label: "令和8年9月定例会提出議案等", url: "https://www.pref.hiroshima.lg.jp/site/gikai/honkaigi-teisyutugiann0809tei.html" },
    { label: "議案等審議結果", url: "https://www.pref.hiroshima.lg.jp/site/gikai/shingikekka.html" },
    { label: "ひろしま県議会だより第85号", url: "https://www.pref.hiroshima.lg.jp/site/gikai/85.html" },
  ],
} as const;

export const prototypeQuestion = {
  questioner: "窪田 泰久",
  faction: "自民議連",
  constituency: "広島市南区",
  category: "代表質問",
  questionDate: "2026-09-25",
  officialItemName: "安定的な財政運営について",
  questionSummary:
    "物価高騰等による歳出圧力の高まりと消費税減税による歳入確保が課題となる中、今後の安定的な財政運営に向けてどう取り組んでいくのか。",
  answerSummary:
    "今後、義務的経費等の増大が見込まれ、人口減少への対応や激甚化・頻発化する自然災害を踏まえた防災・減災対策など、本県の財政運営を取り巻く環境は一層厳しさを増す中、次期中期財政運営方針の素案に掲げる様々な取組を通じて、財政運営上のリスクに備えつつ、県勢発展に必要な施策を着実に推進できる安定的な財政基盤の構築を目指し、責任ある財政運営のかじ取りを行っていく。",
  answerer: "知事",
  sourceCategory: "県議会だより第85号",
  sources: [
    { label: "ひろしま県議会だより第85号", url: "https://www.pref.hiroshima.lg.jp/site/gikai/85.html" },
    { label: "質問者別質問事項（窪田 泰久）", url: "https://www.pref.hiroshima.lg.jp/site/gikai/honkaigi-q-jikou-kubota-y-q.html" },
  ],
} as const;
