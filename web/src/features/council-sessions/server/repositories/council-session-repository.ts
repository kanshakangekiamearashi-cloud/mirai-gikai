import { kureCouncilSessions } from "@/lib/data/kure-adapter";
import type { CouncilSession } from "../../shared/types";

export async function findAllCouncilSessions(): Promise<CouncilSession[]> {
  return kureCouncilSessions;
}
export async function findActiveCouncilSession(): Promise<CouncilSession | null> {
  return kureCouncilSessions.find((s) => s.is_active) ?? null;
}
export async function findCurrentCouncilSession(
  targetDate: string
): Promise<CouncilSession | null> {
  return (
    kureCouncilSessions.find(
      (s) =>
        s.start_date <= targetDate && (s.end_date ?? s.start_date) >= targetDate
    ) ?? null
  );
}
export async function findPreviousCouncilSession(): Promise<CouncilSession | null> {
  return kureCouncilSessions.find((s) => s.slug === "reiwa8-9") ?? null;
}
