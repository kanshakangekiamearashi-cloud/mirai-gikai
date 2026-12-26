import type { Metadata } from "next";
import Link from "next/link";
import { PrototypeBadge } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: `ページが見つかりません | ${siteConfig.siteName}`,
};

export default function NotFound() {
  return (
    <Container className="pb-16 pt-16">
      <PrototypeBadge />
      <div className="mt-6 rounded-3xl border border-primary/15 bg-white p-6 shadow-[0_2px_10px_rgba(11,60,93,0.08)]">
        <h1 className="text-3xl font-bold leading-snug">
          ページが見つかりません
        </h1>
        <p className="mt-3 text-base leading-[1.75]">
          お探しのページは、移動したか、削除された可能性があります。アドレスが正しいか確認するか、トップページから探してみてください。
        </p>
        <p className="mt-6">
          <Link
            href={routes.home()}
            className="inline-flex min-h-12 items-center rounded-full border border-primary bg-primary px-5 text-base font-bold text-primary-foreground shadow-[0_2px_10px_rgba(11,60,93,0.18)]"
          >
            トップページへ戻る
          </Link>
        </p>
      </div>
    </Container>
  );
}
