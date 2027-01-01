import { kureCouncilSessions } from "@/lib/data/kure-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getPreviousCouncilSession(): Promise<CouncilSession | null> {
  return kureCouncilSessions.find((s) => s.slug === "reiwa8-9") ?? null;
}
