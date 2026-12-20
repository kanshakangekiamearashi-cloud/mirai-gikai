import { KenNav, PrototypeBadge } from "@/components/hiroshima-ken";
import { Container } from "@/components/layouts/container";
import { committeeMembers, committees } from "@/lib/data/hiroshima-ken";

/** seedの役職コードを表示用に日本語化する（データ自体は変えない） */
const roleLabel: Record<string, string> = {
  chair: "委員長",
  vice_chair: "副委員長",
  member: "委員",
};

export default function CommitteesPage() {
  const sorted = [...committees].sort((a, b) => a.sort_order - b.sort_order);
  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">委員会</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        常任委員会6つと決算特別委員会の構成です。構成は公式資料で確認できた範囲を載せています。議会運営委員会と2月予算特別委員会は、公式資料の注記のみのため構成を構造化していません。
      </p>
      <KenNav current="committees" />

      <div className="mt-10 grid gap-8">
        {sorted.map((c) => {
          const list = committeeMembers
            .filter((m) => m.committee === c.name)
            .sort((a, b) => a.sort_order - b.sort_order);
          return (
            <section
              key={c.name}
              className="rounded-2xl border bg-white p-5"
            >
              <h2 className="text-2xl font-bold leading-[1.6]">
                {c.name}
                <span className="ml-2 text-base font-normal">
                  （{list.length}人）
                </span>
              </h2>
              {c.review_note ? (
                <p className="mt-3 text-base leading-[1.75]">
                  {c.review_note}
                </p>
              ) : null}
              <ul className="mt-4 grid gap-2 text-base leading-[1.7]">
                {list.map((m) => (
                  <li key={`${c.name}-${m.member}`}>
                    {m.member}
                    {m.committee_role ? (
                      <span className="ml-2 text-sm font-bold text-primary-accent">
                        {roleLabel[m.committee_role] ?? m.committee_role}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
              {c.recording_url ? (
                <p className="mt-4">
                  <a
                    className="inline-flex min-h-11 items-center font-bold text-primary underline"
                    href={c.recording_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    委員会の録画（公式）
                  </a>
                </p>
              ) : null}
            </section>
          );
        })}
      </div>
    </Container>
  );
}
