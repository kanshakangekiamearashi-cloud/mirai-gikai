import { KenNav, PrototypeBadge } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import { factions, members } from "@/lib/data/hiroshima-ken";
import { ManualRuby } from "@/lib/rubyful/manual-ruby";

export default function MembersPage() {
  const sorted = [...members].sort((a, b) => a.sort_order - b.sort_order);
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">議員名簿</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        広島県議会議員{members.length}
        人（定数64・欠員1）です。名簿は2026年6月30日時点の公式名簿によります。ふりがなと役職は、公式資料で確認できた分だけを載せています。
      </p>
      <KenNav />

      <section className="mt-10">
        <h2 className="text-2xl font-bold">会派</h2>
        <ul className="mt-4 grid gap-2 text-base leading-[1.7]">
          {factions
            .filter((f) => f.is_active)
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((f) => (
              <li
                key={f.name}
                className="rounded-xl border bg-white px-4 py-3"
              >
                {f.name}：{f.member_count}人
              </li>
            ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">議員一覧（{members.length}人）</h2>
        <ul className="mt-4 grid gap-3">
          {sorted.map((m) => (
            <li key={m.name} className="rounded-2xl border bg-white p-4">
              <p className="text-lg font-bold leading-[1.6]">
                {m.name_kana ? (
                  <ManualRuby ruby={m.name_kana.replaceAll(" ", "")}>
                    {m.name}
                  </ManualRuby>
                ) : (
                  m.name
                )}
                {m.role_title ? (
                  <span className="ml-2 text-sm font-bold text-primary-accent">
                    {m.role_title}
                  </span>
                ) : null}
              </p>
              <p className="mt-1 text-base leading-[1.7]">
                {m.faction_label}・{m.constituency}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
