import { getBillShareData } from "@/features/bills/client/utils/share";
import type { BillWithContent } from "@/features/bills/shared/types";
import { BillShareButtonsClient } from "../../../client/components/share/bill-share-buttons-client";

interface BillShareButtonsProps {
  bill: BillWithContent;
  className?: string;
  difficultyLevel?: "normal" | "hard";
}

export async function BillShareButtons({
  bill,
  className,
  difficultyLevel,
}: BillShareButtonsProps) {
  const { shareUrl, shareMessage, thumbnailUrl } = await getBillShareData(
    bill,
    difficultyLevel
  );

  return (
    <div className={`flex flex-col gap-3 ${className || ""}`}>
      <BillShareButtonsClient
        shareMessage={shareMessage}
        shareUrl={shareUrl}
        thumbnailUrl={thumbnailUrl}
      />
    </div>
  );
}
