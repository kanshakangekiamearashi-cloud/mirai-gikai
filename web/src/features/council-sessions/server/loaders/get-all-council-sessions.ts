import { sessions } from "@/lib/data/hiroshima-ken";
import type { CouncilSession } from "../../shared/types";

/**
 * 県版ではseed JSONの定例会を返す（DBを読まず静的生成するため）。
 */
export async function getAllCouncilSessions(): Promise<CouncilSession[]> {
  return sessions.map((s) => ({
    id: s.slug,
    name: s.name,
    slug: s.slug,
    council_url: "https://www.pref.hiroshima.lg.jp/site/gikai/",
    start_date: s.start,
    end_date: s.end,
    is_active: false,
    created_at: s.checked,
    updated_at: s.checked,
  }));
}
