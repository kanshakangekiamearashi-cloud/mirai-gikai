import { kenCouncilSessions } from "@/lib/data/hiroshima-ken-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getActiveCouncilSession(): Promise<CouncilSession | null> {
  return kenCouncilSessions.find((s) => s.is_active) ?? null;
}
