import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site.config";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import { billBySlug } from "@/lib/data/hiroshima-ken";
import {
  hardSummary,
  kenBillWithContentById,
} from "@/lib/data/hiroshima-ken-adapter";
import { env } from "@/lib/env";
import { routes } from "@/lib/routes";
import { BillDetailLayout } from "./bill-detail-layout";

/**
 * 議案詳細の「やさしい版」(/bills/[id]) と「詳しい版」
 * (/bills/[id]/detailed) の共通実装。本家の URL 分けを取り入れたもの。
 *
 * 版ごとに title / description / canonical / OGP / JSON-LD を分ける。
 * - やさしい版: やさしい見出し（plain_title）と一言要約
 * - 詳しい版: 議案番号＋正式件名と詳しい版の要約（detail_hard.summary）
 *
 * 「詳しく」トグルは議案詳細では URL 遷移方式にし、本文・URL・title が
 * 常に一致するようにする（Cookie はトップ・一覧用に併せて更新する）。
 */

function versionPath(id: string, difficulty: DifficultyLevelEnum): string {
  return difficulty === "hard"
    ? routes.billDetailDetailed(id)
    : routes.billDetail(id);
}

export function billDetailMetadata(
  id: string,
  difficulty: DifficultyLevelEnum
): Metadata {
  const bill = billBySlug(id);
  if (!bill) {
    return { title: "議案が見つかりません" };
  }
  const hard = difficulty === "hard";
  const pageTitle = hard
    ? `${bill.bill_number}「${bill.name}」（詳しい説明）`
    : bill.plain_title;
  const title = `${pageTitle} | ${siteConfig.siteName}`;
  const description = hard
    ? (bill.detail_hard?.summary ?? hardSummary(bill))
    : bill.one_line_summary;
  const path = versionPath(bill.slug, difficulty);
  const ogImageUrl = new URL("/ogp.jpg", env.webUrl).toString();
  return {
    title,
    description,
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": [
          { url: "/feed.xml", title: `${siteConfig.siteName} 議案の議決結果` },
        ],
      },
    },
    openGraph: {
      title,
      description,
      type: "article",
      url: path,
      siteName: siteConfig.siteName,
      publishedTime: bill.submitted_date ?? undefined,
      images: [{ url: ogImageUrl, alt: `${pageTitle} のOGPイメージ` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export function BillDetailPageView({
  id,
  difficulty,
}: {
  id: string;
  difficulty: DifficultyLevelEnum;
}) {
  const bill = billBySlug(id);
  const billWithContent = kenBillWithContentById(id, difficulty);
  if (!bill || !billWithContent) {
    notFound();
  }
  const hard = difficulty === "hard";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    name: hard ? `${bill.bill_number}「${bill.name}」` : bill.plain_title,
    alternateName: hard
      ? bill.plain_title
      : `${bill.bill_number}「${bill.name}」`,
    description: hard
      ? (bill.detail_hard?.summary ?? hardSummary(bill))
      : bill.one_line_summary,
    inLanguage: "ja",
    datePublished: bill.submitted_date ?? undefined,
    url: new URL(versionPath(bill.slug, difficulty), env.webUrl).toString(),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BillDetailLayout bill={billWithContent} currentDifficulty={difficulty} />
    </>
  );
}
