import type { MetadataRoute } from "next";

// 試作版のため索引拒否（札を外すのはユーザー指示待ち）。
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
