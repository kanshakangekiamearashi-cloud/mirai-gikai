import { kenCouncilSessions } from "@/lib/data/hiroshima-ken-adapter";
import type { CouncilSession } from "../../shared/types";
export async function getAllCouncilSessions(): Promise<CouncilSession[]> {
  return kenCouncilSessions;
}
