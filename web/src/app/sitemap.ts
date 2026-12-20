import type { MetadataRoute } from "next";
import { prototypeBill, prototypeSession } from "@/lib/data/prototype-sample";
import { env } from "@/lib/env";
import { routes } from "@/lib/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = env.webUrl.replace(/\/$/, "");
  return [
    { url: baseUrl, priority: 1 },
    { url: `${baseUrl}${routes.sessionBills(prototypeSession.slug)}`, priority: 0.9 },
    { url: `${baseUrl}${routes.billDetail(prototypeBill.id)}`, priority: 0.8 },
    { url: `${baseUrl}${routes.questions()}`, priority: 0.8 },
    { url: `${baseUrl}/faq`, priority: 0.5 },
    { url: `${baseUrl}/terms`, priority: 0.5 },
    { url: `${baseUrl}/privacy`, priority: 0.5 },
  ];
}
