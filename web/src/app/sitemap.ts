import type { MetadataRoute } from "next";
import { getBills } from "@/features/bills/server/loaders/get-bills";
import { findAllCouncilSessions } from "@/features/council-sessions/server/repositories/council-session-repository";
import { env } from "@/lib/env";
import { routes } from "@/lib/routes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 公開ドメイン（NEXT_PUBLIC_WEB_URL）を正とする。
  // VERCEL_URL はデプロイ固有のホスト名になるため使わない。
  const baseUrl = env.webUrl.replace(/\/$/, "");

  const [bills, sessions] = await Promise.all([
    getBills(),
    findAllCouncilSessions().catch(() => []),
  ]);

  const billUrls = bills.map((bill) => ({
    url: `${baseUrl}${routes.billDetail(bill.id)}`,
    lastModified: new Date(bill.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const sessionUrls = sessions
    .filter((session) => session.slug != null)
    .map((session) => ({
      url: `${baseUrl}${routes.sessionBills(session.slug as string)}`,
      ...(session.end_date ? { lastModified: new Date(session.end_date) } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));

  const staticUrls = ["/faq", "/terms", "/privacy"].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    ...sessionUrls,
    ...billUrls,
    ...staticUrls,
  ];
}
