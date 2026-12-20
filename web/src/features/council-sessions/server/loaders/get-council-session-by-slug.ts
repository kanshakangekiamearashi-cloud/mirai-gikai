import { kenCouncilSessions } from "@/lib/data/hiroshima-ken-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getCouncilSessionBySlug(
  slug: string
): Promise<CouncilSession | null> {
  return kenCouncilSessions.find((s) => s.slug === slug) ?? null;
}
