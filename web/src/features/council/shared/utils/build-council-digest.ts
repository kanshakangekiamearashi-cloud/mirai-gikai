import { routes } from "@/lib/routes";
import { SITE_ORIGIN } from "@/lib/site-origin";
import { CITY_BASIC_INFO } from "../data/city-basic-info";
import type {
  CouncilCommitteeDigestEntry,
  CouncilCommitteeQaDigestEntry,
  CouncilMember,
  CouncilSessionDigestData,
  GeneralQuestion,
} from "../types";
import { countDistinctSpeakers } from "./count-distinct-speakers";
import { excerptAnswerDetail } from "./excerpt-answer-detail";
import { formatAnswerSourceLabel } from "./format-answer-source-label";
import { groupMembersByFaction } from "./group-members-by-faction";
import { groupQuestionsBySpeaker } from "./group-questions-by-speaker";

/**
 * 一般質問と議員名簿を、トップページ用チャットのプロンプトに渡すための
 * コンパクトなテキストダイジェストに変換する純粋関数。
 *
 * 入力は登壇順・掲載順にソート済みである前提で、並び順は変更しない。
 * 一般質問は質問者ごとに項目を並べ、公表済みの答弁要旨は全文を含める。
 * 未公表の項目にはその旨のマーカーを付ける。
 * 議員名簿は議長・副議長を先頭に示し、残りは会派ごとに1行で列挙する。
 * 委員会は議員名簿の後に、委員会ごとに1行で委員長・副委員長・委員を列挙する。
 * すべて空の場合は空文字列を返す（プロンプト側でセクションごと省略する）。
 * 委員会引数は省略可能で、空の場合は委員会セクションごと省略する。
 */
export function buildCouncilDigest(
  questions: GeneralQuestion[],
  members: CouncilMember[],
  committees: CouncilCommitteeDigestEntry[] = []
): string {
  const sections: string[] = [];

  if (questions.length > 0) {
    sections.push(buildQuestionsSection(questions));
  }
  if (members.length > 0) {
    sections.push(buildMembersSection(members));
  }
  if (committees.length > 0) {
    sections.push(buildCommitteesSection(committees));
  }

  return sections.join("\n\n");
}

/**
 * 複数会期分の一般質問・議案見出しと、議員名簿・委員会を、チャット用
 * ダイジェストに変換する純粋関数。
 *
 * 冒頭には常に「市の基本情報」（市長・副市長・教育長、人口、議員定数、
 * 予算、政務活動費など。市の公式資料に基づく定数で、会期データとは
 * 独立）を含める。市長は議員ではないため名簿には載らず、このセクション
 * が無いとチャットが市長名などに答えられない。
 * 会期は渡された順（新しい順を想定）に「### 会期名」の見出しで区切り、
 * 各会期の中に一般質問と議案（見出しレベル）を持つ。一般質問も議案も
 * 無い会期は丸ごと省略する。議員名簿と委員会は1会期分しか収録がない
 * ため、対象会期名（membersSessionName）を併記して会期を取り違えない
 * ようにする。会期・名簿・委員会がすべて空の場合は、市の基本情報の
 * セクションのみを返す。
 */
export function buildMultiSessionCouncilDigest(
  sessions: CouncilSessionDigestData[],
  members: CouncilMember[],
  committees: CouncilCommitteeDigestEntry[] = [],
  membersSessionName?: string
): string {
  const sections: string[] = [buildCityBasicInfoSection()];

  const nonEmptySessions = sessions.filter(
    (session) =>
      session.questions.length > 0 ||
      session.bills.length > 0 ||
      session.committeeQa.length > 0
  );
  if (nonEmptySessions.length > 0) {
    const sessionNames = nonEmptySessions
      .map((session) => session.sessionName)
      .join("、");
    sections.push(`収録会期：${sessionNames}（新しい順）`);
    for (const session of nonEmptySessions) {
      sections.push(buildSessionSection(session));
    }
  }
  if (members.length > 0) {
    sections.push(buildMembersSection(members, "###", membersSessionName));
  }
  if (committees.length > 0) {
    sections.push(
      buildCommitteesSection(committees, "###", membersSessionName)
    );
  }

  return sections.join("\n\n");
}

function buildCityBasicInfoSection(): string {
  const info = CITY_BASIC_INFO;
  const aliases = info.mayorNameAliases.join("・");
  const formatYen = (value: number) => `${value.toLocaleString("ja-JP")}円`;
  return [
    "### 市の基本情報",
    `- 東広島市長：${info.mayorName}（${info.mayorReading}）。市の文書では${aliases}とも表記される。${info.mayorTermLabel}。`,
    `- 副市長：${info.deputyMayorName}／教育長：${info.superintendentName}（${info.superintendentReading}、${info.superintendentTermLabel}）`,
    `- 人口：${info.population.toLocaleString("ja-JP")}人、世帯数：${info.households.toLocaleString("ja-JP")}世帯（${info.populationAsOfLabel}）`,
    // 人口には住民基本台帳と国勢調査という別の数え方の数字が併存する。
    // 答弁要旨の中にも国勢調査の数字（令和7年国勢調査速報値19万8,496人、
    // 第3回・田坂武文議員の総合計画に関する答弁）が出てくるため、短い質問で
    // そちらを現在の人口として答えないよう、使い分けを明記する。
    `- 人口の答え方：人口を聞かれたら、原則として上の住民基本台帳の数字を基準日つきで答えること。答弁要旨の中にある「令和7年国勢調査の速報値では19万8,496人」という数字は国勢調査という別の数え方のもので、人口の質問には使わない。国勢調査について聞かれたときにだけ、数え方が違うことを説明してから出すこと。`,
    `- 面積：${info.areaKm2} km²／市制施行：${info.establishedLabel}`,
    `- 市の木：${info.cityTree}／市の花：${info.cityFlower}`,
    `- 市役所本庁所在地：${info.cityHallAddress}`,
    `- 提携都市：姉妹都市 ${info.sisterCityLabel}、親善都市 ${info.goodwillCityLabel}、友好都市 ${info.friendshipCityLabel}`,
    `- 議員定数：${info.councilSeats}人（${info.councilCurrentMembersNoteLabel}）／議員の任期：${info.councilTermLabel}`,
    `- ${info.generalAccountBudgetFiscalYearLabel}一般会計当初予算額：${info.generalAccountBudgetLabel}`,
    `- 政務活動費（${info.seimuFiscalYearLabel}、会派へ${info.seimuMonthlyPerMemberLabel}を交付）：交付総額 ${formatYen(info.seimuTotal.granted)}、支出 ${formatYen(info.seimuTotal.spent)}、返還 ${formatYen(info.seimuTotal.returned)}、自己負担 ${formatYen(info.seimuTotal.selfPaid)}`,
  ].join("\n");
}

function buildSessionSection(session: CouncilSessionDigestData): string {
  const subSections: string[] = [`### ${session.sessionName}`];

  if (session.questions.length > 0) {
    const questionsPageUrl = session.sessionSlug
      ? `${SITE_ORIGIN}${routes.sessionQuestions(session.sessionSlug)}`
      : undefined;
    subSections.push(
      buildQuestionsSection(session.questions, "####", questionsPageUrl)
    );
  }
  if (session.bills.length > 0) {
    subSections.push(buildBillsSection(session.bills));
  }
  if (session.committeeQa.length > 0) {
    subSections.push(buildCommitteeQaSection(session.committeeQa));
  }

  return subSections.join("\n\n");
}

function buildBillsSection(bills: CouncilSessionDigestData["bills"]): string {
  const lines: string[] = [`#### 議案（全${bills.length}件）`];

  for (const bill of bills) {
    const fragments = [bill.name];
    if (bill.plainHeading) {
      fragments.push(bill.plainHeading);
    }
    fragments.push(bill.statusLabel);
    if (bill.submittedDate) {
      fragments.push(`提出：${bill.submittedDate}`);
    }
    if (bill.decisionDate) {
      fragments.push(`議決：${bill.decisionDate}`);
    }
    if (bill.referredCommittee) {
      fragments.push(`付託：${bill.referredCommittee}`);
    }
    if (bill.voteBreakdown) {
      fragments.push(`賛否：${bill.voteBreakdown}`);
    }
    if (bill.numericHighlights) {
      fragments.push(`数値：${bill.numericHighlights}`);
    }
    fragments.push(`詳細：${bill.url}`);
    lines.push(`- ${fragments.join("｜")}`);
  }

  return lines.join("\n");
}

function buildCommitteeQaSection(
  committeeQa: CouncilCommitteeQaDigestEntry[]
): string {
  const lines: string[] = ["#### 委員会での質疑"];

  for (const entry of committeeQa) {
    lines.push(`- ${entry.billName}（詳細：${entry.url}）`);
    for (const item of entry.items) {
      lines.push(`  Q：${item.question}`);
      lines.push(`  A：${item.answer}（出典：${item.source}）`);
    }
  }

  return lines.join("\n");
}

function buildCommitteesSection(
  committees: CouncilCommitteeDigestEntry[],
  headingPrefix = "###",
  sessionName?: string
): string {
  const title = sessionName
    ? `委員会（${sessionName}・全${committees.length}委員会）`
    : `委員会（全${committees.length}委員会）`;
  const lines: string[] = [`${headingPrefix} ${title}`];

  const sorted = [...committees].sort((a, b) => a.seq - b.seq);
  for (const committee of sorted) {
    const fragments: string[] = [];
    if (committee.chairName) {
      fragments.push(`委員長 ${committee.chairName}`);
    }
    if (committee.viceChairName) {
      fragments.push(`副委員長 ${committee.viceChairName}`);
    }
    if (committee.memberNames.length > 0) {
      fragments.push(`委員 ${committee.memberNames.join("、")}`);
    }
    lines.push(
      fragments.length > 0
        ? `- ${committee.name}：${fragments.join("、")}`
        : `- ${committee.name}`
    );
  }

  return lines.join("\n");
}

/** YYYY-MM-DD を「M月D日」に整形する（タイムゾーンの影響を受けない） */
function formatAskedOn(askedOn: string): string {
  const [, month, day] = askedOn.split("-");
  return `${Number(month)}月${Number(day)}日`;
}

function buildQuestionsSection(
  questions: GeneralQuestion[],
  headingPrefix = "###",
  questionsPageUrl?: string
): string {
  const speakerCount = countDistinctSpeakers(questions);
  const lines: string[] = [
    `${headingPrefix} 一般質問（質問者${speakerCount}名・全${questions.length}項目、登壇順）`,
  ];
  if (questionsPageUrl) {
    lines.push(`一覧ページ：${questionsPageUrl}`);
  }

  const groups = groupQuestionsBySpeaker(questions);
  groups.forEach((group, index) => {
    lines.push(
      `${index + 1}. ${group.speakerName}（${group.speakerFaction}）（質問日：${formatAskedOn(group.askedOn)}）`
    );
    for (const item of group.items) {
      if (item.answer_status === "summary_published" && item.answer_summary) {
        lines.push(`- ${item.topic}`);
        lines.push(
          `  ${formatAnswerSourceLabel(item.answer_source)}：${item.answer_summary}`
        );
        if (item.answer_detail) {
          const excerpt = excerptAnswerDetail(item.answer_detail);
          const sourceLabel = item.answer_detail_source
            ? `${item.answer_detail_source}${excerpt.truncated ? "・抜粋" : ""}`
            : excerpt.truncated
              ? "抜粋"
              : null;
          const label = sourceLabel ? `詳細答弁（${sourceLabel}）` : "詳細答弁";
          lines.push(`  ${label}：${excerpt.text}`);
        }
      } else {
        lines.push(`- ${item.topic}（答弁要旨は未公表）`);
      }
    }
  });

  return lines.join("\n");
}

function buildMembersSection(
  members: CouncilMember[],
  headingPrefix = "###",
  sessionName?: string
): string {
  const title = sessionName
    ? `議員名簿（${sessionName}・全${members.length}名）`
    : `議員名簿（全${members.length}名）`;
  const lines: string[] = [`${headingPrefix} ${title}`];

  const leaders: string[] = [];
  const chair = members.find((member) => member.role === "chair");
  const viceChair = members.find((member) => member.role === "vice_chair");
  if (chair) {
    leaders.push(`議長：${chair.name}`);
  }
  if (viceChair) {
    leaders.push(`副議長：${viceChair.name}`);
  }
  if (leaders.length > 0) {
    lines.push(leaders.join("／"));
  }

  for (const group of groupMembersByFaction(members)) {
    const names = group.members.map((member) => member.name).join("、");
    lines.push(`- ${group.faction}（${group.members.length}名）：${names}`);
  }

  return lines.join("\n");
}
