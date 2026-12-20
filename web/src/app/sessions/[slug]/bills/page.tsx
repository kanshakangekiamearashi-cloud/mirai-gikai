import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { prototypeBill, prototypeSession } from "@/lib/data/prototype-sample";
import { routes } from "@/lib/routes";

export function generateStaticParams() {
  return [{ slug: prototypeSession.slug }];
}

export const dynamicParams = false;

export default async function SessionBillsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug !== prototypeSession.slug) notFound();
  return (
    <Container className="py-24">
      <p className="text-sm font-bold text-primary-accent">試作版</p>
      <h1 className="mt-3 text-3xl font-bold">{prototypeSession.name}の議案一覧</h1>
      <p className="mt-3 leading-relaxed">
        試作のため議案1件だけを収録しています。
      </p>
      <Link
        href={routes.billDetail(prototypeBill.id)}
        className="mt-6 block rounded-2xl border bg-white p-6 shadow-sm"
      >
        <p className="text-sm font-bold text-primary-accent">
          {prototypeBill.billNumber}・{prototypeBill.decisionResult}
        </p>
        <p className="mt-2 text-xl font-bold">{prototypeBill.plainTitle}</p>
      </Link>
    </Container>
  );
}
