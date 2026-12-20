import type { MetadataRoute } from "next";

// 試作版のため全クローラを拒否する。公開時に allow と sitemap を戻すこと。
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
