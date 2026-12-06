import "server-only";

import {
  AlignLeft,
  Check,
  Clock,
  ExternalLink,
  FileText,
  type LucideIcon,
  MessageSquare,
  Search,
  Undo2,
  X,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EXTERNAL_LINKS } from "@/config/external-links";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { HomeChatClient } from "@/features/chat/client/components/home-chat-client";
import { routes } from "@/lib/routes";
import { BillSearchCard } from "../../client/components/bill-list/bill-search-card";
import { BillsSortSelect } from "../../client/components/bill-list/bills-sort-select";
import type { BillStatusGroup } from "../../shared/utils/bill-status-group";
import {
  BILL_STATUS_GROUP_LABELS,
  BILL_STATUS_GROUPS,
  countByStatusGroup,
  filterByStatusGroup,
} from "../../shared/utils/bill-status-group";
import { chatBillName } from "../../shared/utils/chat-bill-name";
import { filterBills } from "../../shared/utils/filter-bills";
import {
  distinctFilterValues,
  filterBillsStructured,
} from "../../shared/utils/filter-bills-structured";
import {
  type BillsListParams,
  type BillsListSearchParams,
  billsListHref,
  parseBillsListParams,
} from "../../shared/utils/parse-bills-list-params";
import { sortBills } from "../../shared/utils/sort-bills";
import { splitIntoRows } from "../../shared/utils/split-into-rows";
import { countTagChipItems } from "../../shared/utils/tag-chip-items";
import { tagChipRowCount } from "../../shared/utils/tag-chip-row-count";
import { getBillIdsWithDocuments } from "../loaders/get-bill-documents";
import { getBillsWithReportCounts } from "../loaders/get-bills-with-report-counts";
import { getFeaturedTags } from "../loaders/get-featured-tags";
import { getSessionFilterOptions } from "../loaders/get-session-filter-options";

/**
 * 議案一覧（/bills）。見出しは「議案を検索する」。
 *
 * 絞り込みの状態はすべて URL に載せる。並び替え以外はリンクで完結するので、
 * ページ全体を Server Component のまま保てる。
 */
export async function BillsListPage({
  searchParams,
}: {
  searchParams: BillsListSearchParams;
}) {
  const params = parseBillsListParams(searchParams);
  const [
    allBillsRaw,
    featuredTags,
    currentDifficulty,
    sessionOptions,
    billIdsWithDocuments,
  ] = await Promise.all([
    getBillsWithReportCounts(),
    getFeaturedTags(),
    getDifficultyLevel(),
    getSessionFilterOptions(),
    getBillIdsWithDocuments(),
  ]);

  // 構造化列（会期・種別・委員会・結果・金額有無・資料有無）の絞り込みを
  // 最初に適用する。チップの選択肢と件数は、この適用前の母集合から作る。
  const structuredOptionsBase = allBillsRaw;
  const allBills = filterBillsStructured(
    allBillsRaw,
    params,
    billIdsWithDocuments
  );
  const typeOptions = distinctFilterValues(
    structuredOptionsBase.map((bill) => bill.bill_type_label)
  );
  const committeeOptions = distinctFilterValues(
    structuredOptionsBase.map((bill) => bill.committee_name)
  );
  const resultOptions = distinctFilterValues(
    structuredOptionsBase.map(
      (bill) => bill.decision_result_raw ?? bill.status_note
    )
  );
  const amountCount = structuredOptionsBase.filter(
    (bill) => bill.amount_yen !== null
  ).length;
  const docsCount = structuredOptionsBase.filter((bill) =>
    billIdsWithDocuments.has(bill.id)
  ).length;

  // タグ以外の絞り込みを先に適用し、そこからタグ絞り込みを派生させる。
  // 同じキーワード検索を2度走らせずに、タブとチップの母集合を作れる。
  const withoutTag = filterBills(allBills, { ...params, tagId: null });
  const scoped = params.tagId
    ? withoutTag.filter((bill) =>
        bill.tags.some((tag) => tag.id === params.tagId)
      )
    : withoutTag;
  const statusCounts = countByStatusGroup(scoped);
  const bills = sortBills(
    filterByStatusGroup(scoped, params.status),
    params.sort
  );

  // タグの件数は、タグ以外の絞り込みを適用した母集合から数える。タグ自身を
  // 母集合に含めると、選択中のタグ以外がすべて0件になる。
  const forTagCounts = filterByStatusGroup(withoutTag, params.status);
  const tags = countTagChipItems(featuredTags, forTagCounts, params.tagId);
  const tagChips = [
    { id: "all", label: "すべて", tagId: null, count: forTagCounts.length },
    ...tags.map((tag) => ({
      id: tag.id,
      label: tag.label,
      tagId: tag.id,
      count: tag.count,
    })),
  ];
  // typedRoutes はクエリ付きのテンプレート文字列を推論できないため、
  // リンク生成をここに集約してキャストも1箇所に閉じる。
  const href = (patch: Partial<BillsListParams>) =>
    billsListHref(params, patch);

  return (
    <HomeChatClient
      currentDifficulty={currentDifficulty}
      bills={bills.map((bill) => ({
        name: chatBillName(bill),
        summary: bill.bill_content?.summary,
        tags: bill.tags?.map((tag) => tag.label) ?? [],
      }))}
    >
      <Container className="pt-24 pb-8 md:pt-8">
        <div className="mb-3">
          <Breadcrumb
            items={[
              { label: "トップ", href: routes.home() },
              { label: "議案を検索する" },
            ]}
          />
        </div>

        <h1 className="mb-4 text-3xl font-bold">議案を検索する</h1>

        <form action={routes.billsList()} className="mb-5">
          <div className="flex h-12 items-center gap-2.5 rounded-full border border-mirai-border bg-white pr-4 pl-5">
            <Search
              className="h-[18px] w-[18px] shrink-0 text-mirai-text-muted"
              aria-hidden
            />
            <input
              type="search"
              name="q"
              aria-label="議案を検索"
              defaultValue={params.query}
              placeholder="議案名やキーワードで探す"
              className="w-full bg-transparent text-base md:text-sm outline-none"
            />
          </div>
          {/*
          検索しても他の絞り込みを落とさない。既定値を出さない規則は
          buildBillsListQuery が持っているので、そこから導出する。
          q はテキスト入力が持つので取り除く。
        */}
          {[
            ...new URLSearchParams(
              billsListHref(params, { query: "" }).split("?")[1] ?? ""
            ),
          ].map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
        </form>

        <FilterGroup label="ステータス">
          {BILL_STATUS_GROUPS.map((group) => (
            <Chip
              key={group}
              href={href({ status: group })}
              active={params.status === group}
              icon={STATUS_GROUP_ICONS[group]}
              label={BILL_STATUS_GROUP_LABELS[group]}
              count={statusCounts[group]}
            />
          ))}
        </FilterGroup>

        <section className="mb-4">
          <h2 className="mb-2 text-[13px] font-bold text-mirai-text-secondary">
            カテゴリ
          </h2>
          {/*
          タグは本番で18件あり、折り返すと縦に伸びて一覧が押し下がる。
          多いときは2行に詰めて横スクロールさせる。grid で流すと列幅が最長の
          チップに揃って短いチップの右に空白が残るので、行ごとに独立した
          flex にする。

          少ないときは1行にする。絞り込みでチップが数個に減ったときに2行へ
          割ると、横に余白があるのに縦に並んでしまう。
        */}
          <div className="scrollbar-hide overflow-x-auto">
            <div className="flex w-max flex-col gap-1.5">
              {splitIntoRows(tagChips, tagChipRowCount(tagChips.length)).map(
                (row, rowIndex) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: 行は固定順で再並びしない
                    key={rowIndex}
                    className="flex items-center gap-1.5"
                  >
                    {row.map((chip) => (
                      <Chip
                        key={chip.id}
                        href={href({ tagId: chip.tagId })}
                        active={params.tagId === chip.tagId}
                        label={chip.label}
                        count={chip.count}
                      />
                    ))}
                  </div>
                )
              )}
            </div>
          </div>
        </section>

        {/* 構造化データによる絞り込み（公式6列の転記がある範囲） */}
        {sessionOptions.length > 0 && (
          <FilterGroup label="会期">
            <Chip
              href={href({ sessionId: null })}
              active={params.sessionId === null}
              label="すべて"
              count={structuredOptionsBase.length}
            />
            {sessionOptions.map((session) => (
              <Chip
                key={session.id}
                href={href({ sessionId: session.id })}
                active={params.sessionId === session.id}
                label={session.name}
                count={
                  structuredOptionsBase.filter(
                    (bill) => bill.diet_session_id === session.id
                  ).length
                }
              />
            ))}
          </FilterGroup>
        )}

        {typeOptions.length > 0 && (
          <FilterGroup label="議案の種別">
            <Chip
              href={href({ typeLabel: null })}
              active={params.typeLabel === null}
              label="すべて"
              count={structuredOptionsBase.length}
            />
            {typeOptions.map((option) => (
              <Chip
                key={option.value}
                href={href({ typeLabel: option.value })}
                active={params.typeLabel === option.value}
                label={option.value}
                count={option.count}
              />
            ))}
          </FilterGroup>
        )}

        {committeeOptions.length > 0 && (
          <FilterGroup label="付託委員会">
            <Chip
              href={href({ committee: null })}
              active={params.committee === null}
              label="すべて"
              count={structuredOptionsBase.length}
            />
            {committeeOptions.map((option) => (
              <Chip
                key={option.value}
                href={href({ committee: option.value })}
                active={params.committee === option.value}
                label={option.value}
                count={option.count}
              />
            ))}
          </FilterGroup>
        )}

        {resultOptions.length > 0 && (
          <FilterGroup label="議決結果">
            <Chip
              href={href({ result: null })}
              active={params.result === null}
              label="すべて"
              count={structuredOptionsBase.length}
            />
            {resultOptions.map((option) => (
              <Chip
                key={option.value}
                href={href({ result: option.value })}
                active={params.result === option.value}
                label={option.value}
                count={option.count}
              />
            ))}
          </FilterGroup>
        )}

        <FilterGroup label="資料・金額">
          <Chip
            href={href({ amountOnly: !params.amountOnly })}
            active={params.amountOnly}
            label="金額が分かる議案のみ"
            count={amountCount}
          />
          <Chip
            href={href({ docsOnly: !params.docsOnly })}
            active={params.docsOnly}
            label="一次資料（該当ページ）がある議案のみ"
            count={docsCount}
          />
        </FilterGroup>

        {/*
        リンクで絞り込むのでフォーム部品ではないが、見た目はチェックボックスなので
        状態が支援技術にも伝わるようにする。

        inline-flex にすると行ボックスのベースライン計算に参加し、チェックの
        アイコンが入った瞬間に行の高さが変わって下の一覧が数px動く。block に
        してベースラインへの依存を切る。
      */}
        <Link
          href={href({ interviewOnly: !params.interviewOnly })}
          role="checkbox"
          aria-checked={params.interviewOnly}
          className="mb-4 flex min-h-11 w-fit items-center gap-2 text-[13px] font-bold"
        >
          {/*
          枠線の有無で寸法が変わらないよう、選択時も border を残して色だけ
          透明にする。太さが変わると行の高さが動いて一覧がずれる。
        */}
          <span
            className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border ${
              params.interviewOnly
                ? "border-transparent bg-mirai-gradient"
                : "border-mirai-border-light bg-white"
            }`}
            aria-hidden
          >
            {params.interviewOnly && (
              <Check className="h-3 w-3 text-black" strokeWidth={3.5} />
            )}
          </span>
          AIインタビュー受付中のみ表示
        </Link>

        <div className="mb-3 flex items-center gap-3">
          <p className="text-[13px] font-bold text-mirai-text-secondary">
            {bills.length}件の議案
          </p>
          <BillsSortSelect params={params} />
        </div>

        {bills.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-mirai-border bg-white px-6 py-16 text-center">
            <Search
              className="h-10 w-10 text-mirai-text-placeholder"
              aria-hidden
            />
            <div className="flex flex-col gap-1.5">
              <p className="text-base font-bold">
                該当する議案が見つかりませんでした
              </p>
              <p className="text-[13px] text-mirai-text-muted">
                キーワードを変えるか、絞り込み条件を解除してお試しください
              </p>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {bills.map((bill) => (
              <li key={bill.id}>
                <BillSearchCard bill={bill} />
              </li>
            ))}
          </ul>
        )}

        {/* 公式情報は東広島市議会公式サイトに送る */}
        <div className="mt-8 text-sm text-mirai-text-secondary">
          <Link
            href={EXTERNAL_LINKS.HIGASHIHIROSHIMA_COUNCIL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:opacity-80"
          >
            東広島市議会の公式情報は{" "}
            <span className="underline">東広島市議会公式サイトへ</span>
            <ExternalLink className="h-3 w-3" aria-hidden />
          </Link>
        </div>
      </Container>
    </HomeChatClient>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-4">
      <h2 className="mb-2 text-[13px] font-bold text-mirai-text-secondary">
        {label}
      </h2>
      <div className="flex flex-wrap items-center gap-1.5">{children}</div>
    </section>
  );
}

/** ステータスごとの目印。ラベルだけの列より状態が見分けやすくなる。 */
const STATUS_GROUP_ICONS: Record<BillStatusGroup, LucideIcon> = {
  all: AlignLeft,
  deliberating: MessageSquare,
  waiting: Clock,
  enacted: Check,
  rejected: X,
  reported: FileText,
  withdrawn: Undo2,
};

/**
 * 絞り込みのチップ。
 *
 * ステータスとカテゴリで同じ描画にする。片方だけラベルに数字を混ぜると、
 * 数字のフォントや色が並びの中で食い違う。
 */
function Chip({
  href,
  active,
  label,
  count,
  icon: Icon,
}: {
  href: Route;
  active: boolean;
  label: string;
  count: number;
  icon?: LucideIcon;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`inline-flex h-11 items-center gap-2 rounded-full border px-3.5 text-[13px] font-bold whitespace-nowrap ${
        active
          ? "border-transparent bg-mirai-gradient text-mirai-text"
          : "border-mirai-border bg-white text-mirai-text"
      }`}
    >
      {Icon && <Icon className="h-[15px] w-[15px] shrink-0" aria-hidden />}
      {label}
      {/*
        選択中だけ濃くする。全部同じ濃さだとラベルと数字の区別が付かず、
        どれが選ばれているのかも読み取りにくい。色はトップのタグチップ
        （TagChipLink）に揃えている。
      */}
      <span
        className={`font-lexend text-xs font-bold ${
          active ? "text-mirai-text" : "text-mirai-text-muted"
        }`}
      >
        {count}
      </span>
    </Link>
  );
}
