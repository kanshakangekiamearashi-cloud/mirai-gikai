import { ExternalLink } from "lucide-react";
import type { BillSources } from "../../../shared/utils/extract-bill-sources";

type BillSourcesSectionProps = {
  sources: BillSources;
};

/**
 * 議案本文の末尾に埋め込まれていた「出典・関連リンク」節を、資料名と
 * 公式URLのリストとして構造化して表示するセクション。
 *
 * BillContent のMarkdown表示（## 節ごとに白いカードになる）と同じ見た目に
 * なるよう、ルート要素は <section> とし、カード様式は親側のスタイルに任せる。
 *
 * 本文が公式資料の要約・再構成であり原文ではないことも、出典の近くで
 * 明示する（離れた場所の注記だけでは市民が原資料と混同しやすいため）。
 */
export function BillSourcesSection({ sources }: BillSourcesSectionProps) {
  return (
    <section aria-label="出典・関連リンク">
      <h2>出典・関連リンク</h2>
      <p className="text-mirai-text-secondary">
        このページの説明は、東広島市議会が公式に公表した資料をもとに、内容を要約・再構成したものです。資料の原文そのものではありません。正確な内容は、次の公式資料で確認してください。
      </p>
      {sources.note ? (
        <p className="text-mirai-text-note">※{sources.note}</p>
      ) : null}
      {sources.links.length > 0 ? (
        <ul>
          {sources.links.map((link) => (
            <li key={link.url}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 font-medium"
              >
                <ExternalLink className="mt-1 size-4 shrink-0" aria-hidden />
                <span>{link.label}</span>
              </a>
              <span className="mt-0.5 block text-xs text-mirai-text-muted">
                {link.url}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
