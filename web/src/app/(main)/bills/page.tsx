import type { Metadata } from "next";
import { BillsListPage } from "@/features/bills/server/components/bills-list-page";
import type { BillsListSearchParams } from "@/features/bills/shared/utils/parse-bills-list-params";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "議案を検索する | みらい議会",
  description: "東広島市議会の議案を、審議状況やカテゴリから探せます。",
  alternates: {
    canonical: routes.billsList(),
  },
  openGraph: {
    title: "議案を検索する | みらい議会",
    description: "東広島市議会の議案を、審議状況やカテゴリから探せます。",
    url: routes.billsList(),
  },
};

type Props = {
  searchParams: Promise<BillsListSearchParams>;
};

export default async function BillsPage({ searchParams }: Props) {
  return <BillsListPage searchParams={await searchParams} />;
}
