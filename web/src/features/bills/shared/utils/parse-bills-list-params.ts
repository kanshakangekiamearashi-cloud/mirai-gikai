import type { Route } from "next";
import { routes } from "@/lib/routes";
import { type BillStatusGroup, isBillStatusGroup } from "./bill-status-group";
import {
  type BillSortKey,
  DEFAULT_BILL_SORT,
  isBillSortKey,
} from "./sort-bills";

/** 一覧の絞り込み状態。すべて URL に載せる。 */
export type BillsListParams = {
  query: string;
  status: BillStatusGroup;
  /** タグ id。null は「すべて」。 */
  tagId: string | null;
  sort: BillSortKey;
  /** AIインタビュー受付中のみに絞るか。 */
  interviewOnly: boolean;
  /** 会期 id。null は「すべて」。 */
  sessionId: string | null;
  /** 議案種別（原文表記）。null は「すべて」。 */
  typeLabel: string | null;
  /** 付託委員会（正式名称）。null は「すべて」。 */
  committee: string | null;
  /** 議決結果（原文表記）。null は「すべて」。 */
  result: string | null;
  /** 金額が構造化されている議案のみに絞るか。 */
  amountOnly: boolean;
  /** 議案単位の一次資料がある議案のみに絞るか。 */
  docsOnly: boolean;
};

/** ページ・コンポーネント間で共有する searchParams の形。 */
export type BillsListSearchParams = {
  q?: string | string[];
  status?: string | string[];
  tag?: string | string[];
  sort?: string | string[];
  interview?: string | string[];
  session?: string | string[];
  type?: string | string[];
  committee?: string | string[];
  result?: string | string[];
  amount?: string | string[];
  docs?: string | string[];
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** 絞り込みなしの一覧。ここから1つだけ差し替えてリンクを作る。 */
export const DEFAULT_BILLS_LIST_PARAMS: Readonly<BillsListParams> = {
  query: "",
  status: "all",
  tagId: null,
  sort: DEFAULT_BILL_SORT,
  interviewOnly: false,
  sessionId: null,
  typeLabel: null,
  committee: null,
  result: null,
  amountOnly: false,
  docsOnly: false,
};

/**
 * URL パラメータを一覧の状態に正規化する純粋関数。
 * 不正値は既定に倒す。URL 直打ちでページを壊せないようにする。
 */
export function parseBillsListParams(
  searchParams: BillsListSearchParams
): BillsListParams {
  const status = firstValue(searchParams.status);
  const sort = firstValue(searchParams.sort);
  const tag = firstValue(searchParams.tag)?.trim();

  return {
    query: firstValue(searchParams.q)?.trim() ?? "",
    status: isBillStatusGroup(status) ? status : "all",
    tagId: tag || null,
    sort: isBillSortKey(sort) ? sort : DEFAULT_BILL_SORT,
    interviewOnly: firstValue(searchParams.interview) === "1",
    sessionId: firstValue(searchParams.session)?.trim() || null,
    typeLabel: firstValue(searchParams.type)?.trim() || null,
    committee: firstValue(searchParams.committee)?.trim() || null,
    result: firstValue(searchParams.result)?.trim() || null,
    amountOnly: firstValue(searchParams.amount) === "1",
    docsOnly: firstValue(searchParams.docs) === "1",
  };
}

/**
 * 現在の状態から1つだけ差し替えたクエリ文字列を作る純粋関数。
 * 既定値はURLに出さない。共有されたURLが読みやすくなる。
 */
export function buildBillsListQuery(
  current: BillsListParams,
  patch: Partial<BillsListParams> = {}
): string {
  const next = { ...current, ...patch };
  const params = new URLSearchParams();

  if (next.query) params.set("q", next.query);
  if (next.status !== "all") params.set("status", next.status);
  if (next.tagId) params.set("tag", next.tagId);
  if (next.sort !== DEFAULT_BILL_SORT) params.set("sort", next.sort);
  if (next.interviewOnly) params.set("interview", "1");
  if (next.sessionId) params.set("session", next.sessionId);
  if (next.typeLabel) params.set("type", next.typeLabel);
  if (next.committee) params.set("committee", next.committee);
  if (next.result) params.set("result", next.result);
  if (next.amountOnly) params.set("amount", "1");
  if (next.docsOnly) params.set("docs", "1");

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

/**
 * 一覧ページへのリンク。typedRoutes はクエリ付きのテンプレート文字列を
 * 推論できないため、キャストをこの関数だけに閉じる。
 */
export function billsListHref(
  current: BillsListParams,
  patch: Partial<BillsListParams> = {}
): Route {
  return `${routes.billsList()}${buildBillsListQuery(current, patch)}` as Route;
}
