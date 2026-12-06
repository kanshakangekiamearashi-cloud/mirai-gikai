import type { CoverageRow } from "../loaders/get-coverage-matrix";

type CoverageMatrixSectionProps = {
  rows: CoverageRow[];
};

/**
 * 会期カバレッジマトリクス（トップページ）。
 *
 * どの会期の何が載っているかを、未掲載も含めて正直に示す表。
 * 数字は DB の実件数から生成され、手書きの数字は持たない。
 */
export function CoverageMatrixSection({ rows }: CoverageMatrixSectionProps) {
  return (
    <section aria-label="収録状況" className="my-10">
      <h2 className="mb-1 text-xl font-bold">収録状況（会期ごと）</h2>
      <p className="mb-3 text-sm leading-relaxed text-mirai-text-secondary">
        このサイトに載っている会期と内容の一覧です。載っていない会期は
        「未掲載」と明示しています。会議録の本文は収録しておらず、一般質問は
        答弁要旨の転記のみです。
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-mirai-border text-left">
              <th scope="col" className="py-2 pr-3 font-bold">
                会期
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                議案
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                一般質問
              </th>
              <th scope="col" className="py-2 pr-3 font-bold">
                議員名簿
              </th>
              <th scope="col" className="py-2 font-bold">
                会議録
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.sessionName}
                className="border-b border-mirai-border"
              >
                <th scope="row" className="py-2 pr-3 text-left font-medium">
                  {row.sessionName}
                </th>
                <td className="py-2 pr-3">
                  {row.billCount === null ? "未掲載" : `${row.billCount}件`}
                </td>
                <td className="py-2 pr-3">
                  {row.questionCount === null
                    ? "未掲載"
                    : `${row.questionCount}項目`}
                </td>
                <td className="py-2 pr-3">
                  {row.memberCount === null ? "未掲載" : `${row.memberCount}名`}
                </td>
                <td className="py-2">{row.minutesStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
