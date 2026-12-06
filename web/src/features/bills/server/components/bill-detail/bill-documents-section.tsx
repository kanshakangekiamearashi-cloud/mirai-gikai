import { ExternalLink } from "lucide-react";
import type { BillDocument } from "../../loaders/get-bill-documents";

type BillDocumentsSectionProps = {
  perBill: BillDocument[];
  sessionDocs: BillDocument[];
};

/**
 * 一次資料（公式PDF）の構造化表示（フェーズ4 / J-10）。
 *
 * - 議案単位で該当ページまで特定できた資料は「資料名＋該当ページ＋PDFリンク」で出す
 * - 特定できていない議案は、その旨を明示したうえで会期の合冊資料へのリンクを出す
 * - 会期資料自体が無い場合は「該当資料なし」と明示する（欠落を隠さない）
 */
export function BillDocumentsSection({
  perBill,
  sessionDocs,
}: BillDocumentsSectionProps) {
  return (
    <section aria-label="一次資料（公式PDF）" className="my-8">
      <h2 className="mb-3 text-lg font-bold">一次資料（公式PDF）</h2>
      {perBill.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {perBill.map((doc) => (
            <li key={doc.id} className="text-sm leading-relaxed">
              <a
                href={doc.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 font-medium"
              >
                <ExternalLink className="mt-1 size-4 shrink-0" aria-hidden />
                <span>
                  {doc.document_type}
                  {doc.source_page ? `（${doc.source_page}ページ）` : ""}
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-relaxed text-mirai-text-secondary">
          この議案の該当ページは、まだ特定できていません。議案ごとの資料が
          公式に公表されていない場合は、会期の合冊資料から確認してください。
        </p>
      )}
      {sessionDocs.length > 0 ? (
        <div className="mt-4">
          <h3 className="mb-2 text-sm font-bold text-mirai-text-secondary">
            この会期の公式資料
          </h3>
          <ul className="flex flex-col gap-1.5">
            {sessionDocs.map((doc) => (
              <li key={doc.id} className="text-sm leading-relaxed">
                <a
                  href={doc.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1.5 font-medium"
                >
                  <ExternalLink className="mt-1 size-4 shrink-0" aria-hidden />
                  <span>
                    {doc.document_type}
                    {doc.page_count ? `（全${doc.page_count}ページ）` : ""}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : perBill.length === 0 ? (
        <p className="mt-2 text-sm leading-relaxed text-mirai-text-secondary">
          一次資料: 該当資料なし
        </p>
      ) : null}
    </section>
  );
}
