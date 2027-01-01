import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

// 試作版の札は残すが、検索避けは外す（2027-01-02 ユーザー指示）。
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${env.webUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
