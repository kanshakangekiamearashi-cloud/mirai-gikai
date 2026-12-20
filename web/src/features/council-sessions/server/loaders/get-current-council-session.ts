import { kenCouncilSessions } from "@/lib/data/hiroshima-ken-adapter";
import type { CouncilSession } from "../../shared/types";
/** 収録会期（2・6・9月）はいずれも閉会済みのため、開催中は無い */
export async function getCurrentCouncilSession(
  date: Date
): Promise<CouncilSession | null> {
  const d = date.toISOString().slice(0, 10);
  return (
    kenCouncilSessions.find(
      (s) => s.start_date <= d && (s.end_date ?? s.start_date) >= d
    ) ?? null
  );
}
