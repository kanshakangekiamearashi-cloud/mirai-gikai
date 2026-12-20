import type { MetadataRoute } from "next";
import { billFields, bills, sessions } from "@/lib/data/hiroshima-ken";
import { env } from "@/lib/env";
import { routes } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = env.webUrl.replace(/\/$/, "");
  return [
    { url: baseUrl, priority: 1 },
    ...sessions.map((s) => ({
      url: `${baseUrl}${routes.sessionBills(s.slug)}`,
      priority: 0.9,
    })),
    ...bills.map((b) => ({
      url: `${baseUrl}${routes.billDetail(b.slug)}`,
      priority: 0.8,
    })),
    // 詳しい版（専門用語を含む説明）も版ごとに載せる
    ...bills.map((b) => ({
      url: `${baseUrl}${routes.billDetailDetailed(b.slug)}`,
      priority: 0.7,
    })),
    { url: `${baseUrl}${routes.billsList()}`, priority: 0.8 },
    { url: `${baseUrl}${routes.questions()}`, priority: 0.8 },
    { url: `${baseUrl}${routes.members()}`, priority: 0.7 },
    { url: `${baseUrl}${routes.committees()}`, priority: 0.7 },
    { url: `${baseUrl}${routes.sources()}`, priority: 0.6 },
    { url: `${baseUrl}${routes.search()}`, priority: 0.6 },
    ...billFields.map((f) => ({
      url: `${baseUrl}${routes.fieldBills(f.key)}`,
      priority: 0.6,
    })),
    { url: `${baseUrl}${routes.corrections()}`, priority: 0.5 },
    { url: `${baseUrl}/faq`, priority: 0.5 },
    { url: `${baseUrl}/terms`, priority: 0.5 },
    { url: `${baseUrl}/privacy`, priority: 0.5 },
  ];
}
