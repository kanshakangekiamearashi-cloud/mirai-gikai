import { prototypeSession } from "@/lib/data/prototype-sample";
import type { CouncilSession } from "../../shared/types";

/**
 * 県版試作では見本定例会だけを返す（DBを読まず静的生成するため）。
 */
export async function getAllCouncilSessions(): Promise<CouncilSession[]> {
  return [
    {
      id: prototypeSession.slug,
      name: prototypeSession.name,
      slug: prototypeSession.slug,
      council_url: "https://www.pref.hiroshima.lg.jp/site/gikai/",
      start_date: prototypeSession.periodStart,
      end_date: prototypeSession.periodEnd,
      is_active: false,
      created_at: prototypeSession.checkedAt,
      updated_at: prototypeSession.checkedAt,
    },
  ];
}
