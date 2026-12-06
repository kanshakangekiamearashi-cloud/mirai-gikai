import "server-only";

import type { Database } from "@mirai-gikai/supabase";
import { createAdminClient } from "@mirai-gikai/supabase";

export type BillDocument =
  Database["public"]["Tables"]["bill_documents"]["Row"];

/**
 * 議案に紐づく公式資料（bill_documents）を取得する。
 *
 * - bill_id が一致する行: その議案の該当ページまで特定できた資料
 * - bill_id が null の行: 会期単位の合冊資料（議案書・説明書など）
 *
 * 取得に失敗した場合は空配列を返し、詳細ページ自体は落とさない。
 * 呼び出し側で「該当資料なし」の明示に使う。
 */
export async function getBillDocuments(
  billId: string,
  dietSessionId: string | null
): Promise<{ perBill: BillDocument[]; sessionDocs: BillDocument[] }> {
  const supabase = createAdminClient();

  const perBillQuery = supabase
    .from("bill_documents")
    .select("*")
    .eq("bill_id", billId)
    .order("document_type", { ascending: true });

  const sessionQuery = dietSessionId
    ? supabase
        .from("bill_documents")
        .select("*")
        .eq("diet_session_id", dietSessionId)
        .is("bill_id", null)
        .order("document_type", { ascending: true })
    : Promise.resolve({ data: [], error: null });

  const [perBill, session] = await Promise.all([perBillQuery, sessionQuery]);
  if (perBill.error) {
    console.error("Failed to fetch bill documents:", perBill.error);
    return { perBill: [], sessionDocs: [] };
  }
  if (session.error) {
    console.error("Failed to fetch session documents:", session.error);
    return { perBill: perBill.data ?? [], sessionDocs: [] };
  }
  return { perBill: perBill.data ?? [], sessionDocs: session.data ?? [] };
}

/**
 * 議案単位の資料（該当ページまで特定できたもの）がある議案 id の集合。
 * 一覧の「資料あり」絞り込みに使う。失敗時は空集合（絞ると0件になるため、
 * 呼び出し側は失敗を区別できない。表示側の注記で担保する）。
 */
export async function getBillIdsWithDocuments(): Promise<Set<string>> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("bill_documents")
    .select("bill_id")
    .not("bill_id", "is", null);
  if (error) {
    console.error("Failed to fetch bill document ids:", error);
    return new Set();
  }
  return new Set(
    (data ?? []).map((row) => row.bill_id).filter((id): id is string => !!id)
  );
}
