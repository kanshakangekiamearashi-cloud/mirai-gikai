import { splitIssuePoints } from "@/lib/data/hiroshima-ken-questions";

/**
 * 質問項目の論点。収録されている質問・答弁要旨の範囲で、
 * 何が問われ、どこが焦点か、県の答えの要点を編集で整理したもの。
 * 公式の見解ではなく、要旨にないことは書かない。
 */
export function KenQuestionRonten({
  issuePoint,
}: {
  issuePoint: string | null | undefined;
}) {
  if (!issuePoint) return null;
  const points = splitIssuePoints(issuePoint);
  if (points.length === 0) return null;
  return (
    <div className="mt-4 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3">
      <p className="text-sm font-bold leading-relaxed text-primary">
        論点（編集による整理）
      </p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-base leading-[1.75]">
        {points.map((point) => (
          <li key={point} className="break-words">
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
