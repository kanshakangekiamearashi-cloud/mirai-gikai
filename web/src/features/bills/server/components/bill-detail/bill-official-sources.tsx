import { ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { formatDate } from "@/lib/utils/date";
import type { BillWithContent } from "../../../shared/types";

type Props = {
  bill: BillWithContent;
  session?: CouncilSession | null;
};

/**
 * 議案の一次資料（広島市議会公式）への導線と、データの更新日を示す。
 * 公式に存在するリンクだけを表示し、無いものは出さない。
 */
export function BillOfficialSources({ bill, session }: Props) {
  return (
    <section
      aria-label="公式資料と更新日"
      className="rounded-2xl border border-black/10 bg-mirai-surface-grouped px-5 py-4"
    >
      <h2 className="text-sm font-bold text-black">公式サイトへの案内</h2>
      <ul className="mt-2 flex flex-col gap-1.5 text-sm">
        {session?.council_url && (
          <li>
            <a
              href={session.council_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
            >
              {session.name}の会議結果（{siteConfig.councilName}公式）
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </li>
        )}
        {bill.pdf_url && (
          <li>
            <a
              href={bill.pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
            >
              議案等審議結果（会派別賛否・PDF）
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </li>
        )}
        <li>
          <a
            href={siteConfig.councilBaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
          >
            {siteConfig.councilName} 公式サイト
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </li>
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        このページのデータ更新日: {formatDate(bill.updated_at)}
        （内容は公式資料に基づきます。正確な情報は公式サイトでご確認ください）
      </p>
    </section>
  );
}
