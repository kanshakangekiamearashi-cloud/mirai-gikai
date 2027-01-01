import { kureCouncilSessions } from "@/lib/data/kure-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getAllCouncilSessions(): Promise<CouncilSession[]> {
  return kureCouncilSessions;
}
