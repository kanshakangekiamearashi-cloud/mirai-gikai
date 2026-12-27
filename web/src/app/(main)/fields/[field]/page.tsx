import { notFound } from "next/navigation";
import {
  BillCard,
  KenNav,
  PrototypeBadge,
  kenMetadata,
} from "@/components/hiroshima-ken";
import { getDifficultyLevel } from "@/features/bill-difficulty/server/loaders/get-difficulty-level";
import { Container } from "@/components/layouts/container";
import {
  billFields,
  billsOfField,
  fieldByKey,
  sessionByKey,
} from "@/lib/data/hiroshima-ken";

export function generateStaticParams() {
  return billFields.map((f) => ({ field: f.key }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ field: string }>;
}) {
  const { field: key } = await params;
  const field = fieldByKey(key);
  if (!field) return {};
  const label = field.label.replace(/[^\p{L}\p{N}・]/gu, "");
  return kenMetadata(
    `${label}の議案`,
    `${field.description}。令和8年2月・6月・9月・12月定例会あわせて${billsOfField(key).length}件です。`,
    `/fields/${key}`,
  );
}

export default async function FieldBillsPage({
  params,
}: {
  params: Promise<{ field: string }>;
}) {
  const { field: key } = await params;
  const field = fieldByKey(key);
  if (!field) notFound();
  const difficultyLevel = await getDifficultyLevel();
  const list = billsOfField(key);
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">
        {field.label}の議案
      </h1>
      <p className="mt-3 text-base leading-[1.75]">
        {field.description}。令和8年2月・6月・9月・12月の4定例会あわせて{list.length}
        件です。分野は案件名と見出しの語による表示上の整理で、公式の分類ではありません。複数分野にまたがる案件は、それぞれの分野に載ります。
      </p>
      <KenNav />
      <div className="mt-8 grid gap-4">
        {list.map((b) => (
          <div key={b.slug}>
            <p className="mb-1 text-sm font-bold">
              {sessionByKey(b.session)?.name}
            </p>
            <BillCard bill={b} difficulty={difficultyLevel} />
          </div>
        ))}
      </div>
    </Container>
  );
}
