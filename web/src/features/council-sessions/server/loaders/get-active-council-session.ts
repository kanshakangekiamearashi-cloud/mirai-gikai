import { kureCouncilSessions } from "@/lib/data/kure-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getActiveCouncilSession(): Promise<CouncilSession | null> {
  return kureCouncilSessions.find((s) => s.is_active) ?? null;
}
