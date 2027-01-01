import { kureCouncilSessions } from "@/lib/data/kure-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getCouncilSessionBySlug(
  slug: string
): Promise<CouncilSession | null> {
  return kureCouncilSessions.find((s) => s.slug === slug) ?? null;
}
