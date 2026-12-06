import "server-only";

import { createAdminClient } from "@mirai-gikai/supabase";

export type SessionFilterOption = {
  id: string;
  name: string;
};

/**
 * 議案一覧の「会期」絞り込みの選択肢。DB の会期をそのまま返す。
 * 失敗時は空配列（絞り込みUI自体を出さない）。
 */
export async function getSessionFilterOptions(): Promise<
  SessionFilterOption[]
> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("diet_sessions")
    .select("id, name")
    .order("start_date", { ascending: true });
  if (error || !data) {
    console.error("Failed to fetch session filter options:", error);
    return [];
  }
  return data;
}
