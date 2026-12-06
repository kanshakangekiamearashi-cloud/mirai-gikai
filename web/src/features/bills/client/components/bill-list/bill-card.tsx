import Image from "next/image";
import { RubySafeLineClamp } from "@/components/ruby-safe-line-clamp";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateWithDots } from "@/lib/utils/date";
import type { BillWithContent } from "../../../shared/types";
import { getArticleReviewState } from "../../../shared/utils/article-review-state";
import {
  getBillHeading,
  getBillSubTitleWithNumber,
} from "../../../shared/utils/bill-display";
import { ReviewCompleteBadge } from "../bill-detail/review-status-banner";
import { BillProposalTypeBadge } from "./bill-proposal-type-badge";
import { BillStatusBadge } from "./bill-status-badge";
import { BillTag } from "./bill-tag";

interface BillCardProps {
  bill: BillWithContent;
}

export function BillCard({ bill }: BillCardProps) {
  const heading = getBillHeading(bill);
  const subTitle = getBillSubTitleWithNumber(bill);
  const summary = bill.bill_content?.summary;

  return (
    <Card className="border border-black shadow-none hover:bg-muted/50 transition-colors relative overflow-hidden max-w-[634px]">
      <div className="flex flex-col">
        {/* 注目バッジエリア */}
        {bill.is_featured && (
          <div
            className={`${bill.thumbnail_url != null ? "absolute" : "relative"} top-3 left-3 z-1`}
          >
            <span className="inline-flex items-center justify-center px-3 py-0.5 text-xs font-medium text-mirai-text bg-mirai-highlight rounded-[20px]">
              注目🔥
            </span>
          </div>
        )}

        {/* サムネイル画像 */}
        {bill.thumbnail_url && (
          <div className="relative w-full h-52 md:h-65">
            <Image
              src={bill.thumbnail_url}
              alt={bill.name}
              fill
              className="object-cover"
              sizes="100vw"
            />
          </div>
        )}

        {/* コンテンツエリア */}
        <div className="flex-1">
          <CardHeader>
            <div className="flex flex-col gap-3">
              <CardTitle className="text-2xl/8 tracking-normal">
                {heading}
                {getArticleReviewState(bill) === "reviewed" && (
                  <>
                    {" "}
                    <ReviewCompleteBadge />
                  </>
                )}
              </CardTitle>
              {subTitle && (
                <p className="text-sm text-muted-foreground font-medium">
                  {subTitle}
                </p>
              )}
              <div className="flex flex-row gap-4">
                <div className="flex gap-1.5">
                  <BillStatusBadge
                    status={bill.status}
                    billName={bill.name}
                    className="w-fit"
                  />
                  <BillProposalTypeBadge proposalType={bill.proposal_type} />
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  {bill.submitted_date && (
                    <time>{formatDateWithDots(bill.submitted_date)} 提出</time>
                  )}
                </div>
              </div>
              {/* 注目の議案に選ばれた理由（データから導けた場合のみ） */}
              {bill.notable_reason && (
                <p className="text-xs font-medium text-mirai-text-secondary">
                  注目の理由：{bill.notable_reason}
                </p>
              )}
              {summary && summary !== heading && (
                <RubySafeLineClamp
                  text={summary}
                  maxLength={132}
                  lineClamp={4}
                  className="text-sm leading-relaxed"
                />
              )}
              {/* 概要（詳細ページの要約文の冒頭を切り取ったもの） */}
              {bill.plain_excerpt && (
                <RubySafeLineClamp
                  text={bill.plain_excerpt}
                  lineClamp={3}
                  className="text-sm leading-relaxed"
                />
              )}
              {/* タグ表示 */}
              {(bill.tags.length > 0 || bill.hasPublicInterview) && (
                <div className="flex flex-wrap gap-3">
                  {bill.tags.map((tag) => (
                    <BillTag key={tag.id} tag={tag} />
                  ))}
                  {bill.hasPublicInterview && (
                    <span className="inline-flex items-center justify-center px-3 py-1 text-xs font-medium text-black bg-mirai-light-gradient rounded-full">
                      AIインタビュー受付中
                    </span>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
        </div>
      </div>
    </Card>
  );
}
