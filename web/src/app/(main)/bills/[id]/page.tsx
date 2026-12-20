import type { Metadata } from "next";
import {
  BillDetailPageView,
  billDetailMetadata,
} from "@/features/bills/server/components/bill-detail/bill-detail-page";
import { bills } from "@/lib/data/hiroshima-ken";

interface BillDetailPageProps {
  params: Promise<{ id: string }>;
}

/** やさしい版。詳しい版は /bills/[id]/detailed */
export async function generateMetadata({
  params,
}: BillDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  return billDetailMetadata(id, "normal");
}

export default async function BillDetailPage({ params }: BillDetailPageProps) {
  const { id } = await params;
  return <BillDetailPageView id={id} difficulty="normal" />;
}

export function generateStaticParams() {
  return bills.map((b) => ({ id: b.slug }));
}
export const dynamicParams = false;
