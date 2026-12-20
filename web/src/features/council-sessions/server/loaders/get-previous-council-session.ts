import { kenCouncilSessions } from "@/lib/data/hiroshima-ken-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getPreviousCouncilSession(): Promise<CouncilSession | null> {
  return kenCouncilSessions.find((s) => s.slug === "reiwa8-6") ?? null;
}
