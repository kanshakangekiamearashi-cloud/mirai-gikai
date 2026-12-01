"use client";

import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import type { DietSession } from "@/features/diet-sessions/shared/types";
import type { CouncilQuestionVideo, GeneralQuestion } from "../../shared/types";
import { groupQuestionsByFaction } from "../../shared/utils/group-questions-by-faction";
import {
  groupQuestionsBySpeaker,
  type SpeakerQuestionGroup,
} from "../../shared/utils/group-questions-by-speaker";
import { indexQuestionVideosBySpeakerDate } from "../../shared/utils/index-question-videos";
import {
  type SelectedAnswerText,
  selectAnswerText,
} from "../../shared/utils/select-answer-text";
import { truncateAnswerText } from "../../shared/utils/truncate-answer-text";

type Props = {
  session: DietSession;
  questions: GeneralQuestion[];
  videos?: CouncilQuestionVideo[];
  difficultyLevel: DifficultyLevelEnum;
};

/** 折りたたみの対象にする答弁の長さ。これ以下は全文をそのまま出す。 */
const ANSWER_PREVIEW_LIMIT = 400;

/** YYYY-MM-DD を「M月D日」に整形する（タイムゾーンの影響を受けない） */
function formatAskedOn(askedOn: string): string {
  const [, month, day] = askedOn.split("-");
  return `${Number(month)}月${Number(day)}日`;
}

type QuestionView = "speaker" | "faction";

export function GeneralQuestionList({
  session,
  questions,
  videos,
  difficultyLevel,
}: Props) {
  const [view, setView] = useState<QuestionView>("speaker");
  const speakerGroups = groupQuestionsBySpeaker(questions);
  const factionGroups = groupQuestionsByFaction(questions);
  const videoByKey = indexQuestionVideosBySpeakerDate(videos ?? []);
  const startYear = Number(session.start_date.split("-")[0]);

  return (
    <div className="flex flex-col gap-8">
      {/* セクションヘッダー */}
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[22px] font-bold text-black leading-[1.48]">
          {startYear}年 {session.name}の一般質問
        </h1>
        <p className="text-[13px] font-medium leading-[1.8] text-mirai-text">
          {speakerGroups.length}名・{questions.length}
          項目（登壇順＝質問した順番）。答えの要旨が載っている項目は、もとにした資料（議会だよりの要旨／本会議の会議録をもとにした要旨）を各項目に書いています（言葉を一言一句そのまま写した記録ではありません）。
          載っていない項目は「未確認」と書いています。「詳しく」表示では、詳しい記録が入っている項目について、要旨の代わりにそちらを表示します。
        </p>
      </div>

      {questions.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground">
          この会期の一般質問はまだありません
        </p>
      ) : (
        <>
          {factionGroups.length > 1 && (
            <div className="flex gap-2" role="group" aria-label="表示の並び">
              <ViewToggleButton
                active={view === "speaker"}
                onClick={() => setView("speaker")}
              >
                議員ごと
              </ViewToggleButton>
              <ViewToggleButton
                active={view === "faction"}
                onClick={() => setView("faction")}
              >
                会派ごと
              </ViewToggleButton>
            </div>
          )}

          {view === "speaker"
            ? speakerGroups.map((group) => (
                <SpeakerSection
                  key={`${group.speakerName}-${group.askedOn}`}
                  group={group}
                  video={videoByKey.get(
                    `${group.speakerName}|${group.askedOn}`
                  )}
                  difficultyLevel={difficultyLevel}
                  headingLevel={2}
                />
              ))
            : factionGroups.map((factionGroup) => {
                const itemCount = factionGroup.speakers.reduce(
                  (sum, speaker) => sum + speaker.items.length,
                  0
                );
                return (
                  <section
                    key={factionGroup.faction}
                    className="flex flex-col gap-5 rounded-2xl bg-white px-5 py-5"
                  >
                    <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-lg font-bold text-black">
                        {factionGroup.faction}
                      </span>
                      <span className="text-sm text-mirai-text">
                        {factionGroup.speakers.length}名・{itemCount}項目
                      </span>
                    </h2>
                    {factionGroup.speakers.map((group) => (
                      <SpeakerSection
                        key={`${group.speakerName}-${group.askedOn}`}
                        group={group}
                        video={videoByKey.get(
                          `${group.speakerName}|${group.askedOn}`
                        )}
                        difficultyLevel={difficultyLevel}
                        headingLevel={3}
                      />
                    ))}
                  </section>
                );
              })}
        </>
      )}
    </div>
  );
}

function ViewToggleButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-pressed={active}
      onClick={onClick}
      className={`h-11 rounded-full px-4 text-sm font-bold transition-colors ${
        active
          ? "bg-mirai-gradient text-black hover:bg-mirai-gradient"
          : "bg-mirai-surface-grouped text-mirai-text-muted hover:bg-mirai-surface-muted"
      }`}
    >
      {children}
    </Button>
  );
}

function SpeakerSection({
  group,
  video,
  difficultyLevel,
  headingLevel,
}: {
  group: SpeakerQuestionGroup;
  video?: CouncilQuestionVideo;
  difficultyLevel: DifficultyLevelEnum;
  /** 議員ごと表示では h2、会派ごと表示では h3（会派が h2 のため） */
  headingLevel: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const TopicHeading = headingLevel === 2 ? "h3" : "h4";

  const header = (
    <Heading className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="text-lg font-bold text-black">{group.speakerName}</span>
      <span className="text-sm font-bold text-primary-accent">
        {group.speakerFaction}
      </span>
      <span className="text-sm text-mirai-text">
        {formatAskedOn(group.askedOn)}
      </span>
    </Heading>
  );

  const body = (
    <>
      {video && (
        <p>
          <a
            href={video.youtube_url}
            target="_blank"
            rel="noopener noreferrer"
            title={video.video_title}
            className="inline-flex items-center gap-1 text-sm font-bold text-primary underline"
          >
            質問の動画を見る（YouTube・東広島市議会公式）
            <ExternalLink className="h-4 w-4" />
          </a>
        </p>
      )}
      <div className="flex flex-col gap-5">
        {group.items.map((item) => {
          const answer = selectAnswerText(item, difficultyLevel);
          return (
            <div key={item.id} className="flex flex-col gap-1.5">
              <TopicHeading className="text-[15px] font-bold text-black leading-[1.6]">
                {item.topic}
              </TopicHeading>
              {answer ? (
                <AnswerBody answer={answer} />
              ) : (
                <p className="text-sm font-medium text-mirai-text-muted">
                  答弁要旨は未公表（未確認）
                </p>
              )}
            </div>
          );
        })}
      </div>
    </>
  );

  // 議員ごと表示では質問者ごとに白カードにする。会派ごと表示では
  // 会派のカードの中に質問者を並べるため、カードは付けない。
  if (headingLevel === 2) {
    return (
      <section className="flex flex-col gap-4 rounded-2xl bg-white px-5 py-5">
        {header}
        {body}
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {header}
      {body}
    </div>
  );
}

/**
 * 答弁テキスト。長い答弁は冒頭だけを出し、「続きを読む」で全文に
 * 切り替える（第1回のように1項目で数千字の答弁が並ぶと、目的の項目まで
 * たどり着けないため）。短い答弁はボタンを出さず全文のままにする。
 */
function AnswerBody({ answer }: { answer: SelectedAnswerText }) {
  const [expanded, setExpanded] = useState(false);
  const { preview, isTruncated } = truncateAnswerText(
    answer.text,
    ANSWER_PREVIEW_LIMIT
  );
  const showFull = expanded || !isTruncated;
  const displayText = showFull
    ? answer.text
    : preview.endsWith("。")
      ? `${preview}…`
      : `${preview}…`;

  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-bold text-primary-accent">{answer.label}</p>
      <p className="text-sm text-mirai-text leading-[1.8] whitespace-pre-wrap">
        {displayText}
      </p>
      {isTruncated && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="h-11 self-start px-3 -ml-3 text-sm font-bold text-primary-accent"
        >
          {expanded ? (
            <>
              短くする
              <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              続きを読む
              <ChevronDown className="h-4 w-4" />
            </>
          )}
        </Button>
      )}
    </div>
  );
}
