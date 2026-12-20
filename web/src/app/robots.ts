import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

// 試作表示は残すが、Claude等のクローラが読めるよう索引拒否の札だけ外す
// （ユーザー指示「札だけ外す」。本公開ではない）。
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${env.webUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
