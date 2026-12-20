import type { Metadata } from "next";
import {
  BillDetailPageView,
  billDetailMetadata,
} from "@/features/bills/server/components/bill-detail/bill-detail-page";
import { bills } from "@/lib/data/hiroshima-ken";

interface BillDetailDetailedPageProps {
  params: Promise<{ id: string }>;
}

/** 詳しい版（専門用語を含む説明）。やさしい版は /bills/[id] */
export async function generateMetadata({
  params,
}: BillDetailDetailedPageProps): Promise<Metadata> {
  const { id } = await params;
  return billDetailMetadata(id, "hard");
}

export default async function BillDetailDetailedPage({
  params,
}: BillDetailDetailedPageProps) {
  const { id } = await params;
  return <BillDetailPageView id={id} difficulty="hard" />;
}

export function generateStaticParams() {
  return bills.map((b) => ({ id: b.slug }));
}
export const dynamicParams = false;
