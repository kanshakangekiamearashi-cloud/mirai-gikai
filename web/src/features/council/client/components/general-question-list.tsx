import { ExternalLink } from "lucide-react";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import type { DietSession } from "@/features/diet-sessions/shared/types";
import type { CouncilQuestionVideo, GeneralQuestion } from "../../shared/types";
import { groupQuestionsBySpeaker } from "../../shared/utils/group-questions-by-speaker";
import { indexQuestionVideosBySpeakerDate } from "../../shared/utils/index-question-videos";
import { selectAnswerText } from "../../shared/utils/select-answer-text";

type Props = {
  session: DietSession;
  questions: GeneralQuestion[];
  videos?: CouncilQuestionVideo[];
  difficultyLevel: DifficultyLevelEnum;
};

/** YYYY-MM-DD を「M月D日」に整形する（タイムゾーンの影響を受けない） */
function formatAskedOn(askedOn: string): string {
  const [, month, day] = askedOn.split("-");
  return `${Number(month)}月${Number(day)}日`;
}

export function GeneralQuestionList({
  session,
  questions,
  videos,
  difficultyLevel,
}: Props) {
  const groups = groupQuestionsBySpeaker(questions);
  const videoByKey = indexQuestionVideosBySpeakerDate(videos ?? []);
  const startYear = Number(session.start_date.split("-")[0]);

  return (
    <div className="flex flex-col gap-8">
      {/* セクションヘッダー */}
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[22px] font-bold text-black leading-[1.48]">
          {startYear}年 {session.name}の一般質問
        </h1>
        <p className="text-xs font-medium text-mirai-text">
          {groups.length}名・{questions.length}
          項目（登壇順＝質問した順番）。答えの要旨が載っている項目は、もとにした資料（議会だよりの要旨／本会議の会議録をもとにした要旨）を各項目に書いています（言葉を一言一句そのまま写した記録ではありません）。
          載っていない項目は「未確認」と書いています。「詳しく」表示では、詳しい記録が入っている項目について、要旨の代わりにそちらを表示します。
        </p>
      </div>

      {questions.length === 0 ? (
        <p className="text-center py-12 text-muted-foreground">
          この会期の一般質問はまだありません
        </p>
      ) : (
        groups.map((group) => (
          <section
            key={`${group.speakerName}-${group.askedOn}`}
            className="flex flex-col gap-4 rounded-2xl bg-white px-5 py-5"
          >
            <h2 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-lg font-bold text-black">
                {group.speakerName}
              </span>
              <span className="text-sm font-bold text-primary-accent">
                {group.speakerFaction}
              </span>
              <span className="text-sm text-mirai-text">
                {formatAskedOn(group.askedOn)}
              </span>
            </h2>
            {(() => {
              const video = videoByKey.get(
                `${group.speakerName}|${group.askedOn}`
              );
              if (!video) return null;
              return (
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
              );
            })()}
            <div className="flex flex-col gap-5">
              {group.items.map((item) => {
                const answer = selectAnswerText(item, difficultyLevel);
                return (
                  <div key={item.id} className="flex flex-col gap-1.5">
                    <h3 className="text-[15px] font-bold text-black leading-[1.6]">
                      {item.topic}
                    </h3>
                    {answer ? (
                      <div className="flex flex-col gap-1">
                        <p className="text-xs font-bold text-primary-accent">
                          {answer.label}
                        </p>
                        <p className="text-sm text-mirai-text leading-[1.8] whitespace-pre-wrap">
                          {answer.text}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-mirai-text-muted">
                        答弁要旨は未公表（未確認）
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
