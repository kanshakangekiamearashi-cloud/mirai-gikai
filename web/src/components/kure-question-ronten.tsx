/**
 * 質問項目の論点。収録されている質問・答弁要旨の範囲で、
 * 何が問われ、どこが焦点か、市の答えの要点を編集で整理したもの。
 * 公式の見解ではなく、要旨にないことは書かない。
 * 表示は5カード導入前の質問ページの元の形（答弁要旨の後に「論点：」の段落）。
 */
export function KureQuestionRonten({
  issuePoint,
}: {
  issuePoint: string | null | undefined;
}) {
  if (!issuePoint) return null;
  return (
    <>
      <p className="mt-3 break-words text-base leading-[1.75]">
        <span className="font-bold">論点：</span>
        {issuePoint}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-mirai-text-muted">
        ※論点は質問・答弁要旨をもとにした編集による整理です。
      </p>
    </>
  );
}
