import {
  KenNav,
  PrototypeBadge,
  SourceList,
  kenMetadata,
} from "@/components/hiroshima-ken";
import { KenMembers, type MemberCard } from "@/components/ken-members";
import { Container } from "@/components/layouts/container";
import {
  committeeMembers,
  factions,
  members,
  questionItems,
  resolveSources,
  sessions,
} from "@/lib/data/hiroshima-ken";
import { routes } from "@/lib/routes";

const committeeRoleLabel: Record<string, string> = {
  chair: "委員長",
  vice_chair: "副委員長",
  member: "委員",
};

const sessionLabel: Record<string, string> = {
  feb: "2月定例会",
  jun: "6月定例会",
  sep: "9月定例会",
};

export const metadata = kenMetadata(
  "議員名簿",
  "広島県議会議員63人の会派・選挙区・常任委員会・特別委員会・期数・質問実績と、公式プロフィールへのリンクです。",
  "/members",
);

export default function MembersPage() {
  const sorted = [...members].sort((a, b) => a.sort_order - b.sort_order);
  const sessionOrder = sessions.map((s) => s.key);

  const cards: MemberCard[] = sorted.map((m) => {
    const standing = committeeMembers.find(
      (c) => c.member === m.name && c.committee !== "決算特別委員会",
    );
    const settlement = committeeMembers.find(
      (c) => c.member === m.name && c.committee === "決算特別委員会",
    );
    const own = questionItems.filter((q) => q.member_name === m.name);
    return {
      name: m.name,
      nameKana: m.name_kana,
      factionLabel: m.faction_label,
      factionFull: m.faction_full,
      constituency: m.constituency,
      roleTitle: m.role_title,
      terms: m.terms,
      officialProfileUrl: m.official_profile_url,
      specialCommittees: m.special_committees,
      standingCommittee: standing?.committee ?? null,
      standingCommitteeHref: standing
        ? `${routes.committees()}#committee-${standing.committee}`
        : null,
      settlementCommitteeHref: settlement
        ? `${routes.committees()}#committee-決算特別委員会`
        : null,
      standingRole: standing
        ? (committeeRoleLabel[standing.committee_role] ??
          standing.committee_role)
        : null,
      settlementCommittee: settlement
        ? `決算特別委員会（${committeeRoleLabel[settlement.committee_role] ?? settlement.committee_role}）`
        : null,
      questions: {
        total: own.length,
        representative: own.filter((q) => q.question_type === "representative")
          .length,
        general: own.filter((q) => q.question_type === "general").length,
        bySession: sessionOrder
          .map((key) => {
            const list = own
              .filter((q) => q.session === key)
              .sort((a, b) => a.question_order - b.question_order);
            return {
              key,
              label: sessionLabel[key] ?? key,
              count: list.length,
              href:
                list.length > 0
                  ? `${routes.questions()}?session=${key}#${list[0].slug}`
                  : routes.questions(),
            };
          })
          .filter((s) => s.count > 0),
      },
    };
  });

  const activeFactions = factions
    .filter((f) => f.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <Container className="pb-16 pt-28 md:pt-16">
      <PrototypeBadge />
      <h1 className="mt-6 text-3xl font-bold leading-snug">議員名簿</h1>
      <p className="mt-3 max-w-2xl text-base leading-[1.75]">
        広島県議会議員{members.length}
        人（定数64・欠員1）です。選挙区・会派は公式議員名簿（2026年11月4日掲載、2026年12月21日最終確認）、会派代表者は2026年7月1日時点、常任委員会は2026年7月2日就任の公式名簿によります。ふりがな・期数・特別委員会・公式プロフィールは、63人全員分を公式プロフィールで確認して載せています。質問実績は収録した令和8年2月・6月・9月定例会の分です。顔写真は転載せず、公式プロフィールへのリンクで案内します。
      </p>
      <KenNav current="members" />

      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <span
            aria-hidden="true"
            className="h-6 w-1.5 rounded-full bg-primary-accent"
          />
          会派
        </h2>
        <ul className="mt-4 grid gap-2 text-base leading-[1.7]">
          {activeFactions.map((f) => {
            const representative = sorted.find(
              (m) =>
                m.faction_label === f.name &&
                m.role_title !== null &&
                m.role_title !== "議長" &&
                m.role_title !== "副議長",
            );
            const full = sorted.find(
              (m) => m.faction_label === f.name,
            )?.faction_full;
            return (
              <li
                key={f.name}
                className="rounded-2xl border border-primary/15 bg-white px-4 py-3 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
              >
                <span className="font-bold">{f.name}</span>
                {full &&
                full.replace(/[、。]/g, "") !== f.name.replace(/[、。]/g, "")
                  ? `（${full}）`
                  : ""}
                ：{f.member_count}
                人
                {representative?.role_title
                  ? `／${representative.role_title}：${representative.name}`
                  : ""}
              </li>
            );
          })}
        </ul>
      </section>


      <section className="mt-12">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <span
            aria-hidden="true"
            className="h-6 w-1.5 rounded-full bg-primary-accent"
          />
          政務活動費・議長交際費
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-[1.75]">
          政務活動費の収支報告と使途基準、議長交際費の支出状況は、県議会公式サイトで公開されています。
        </p>
        <div className="mt-4">
          <SourceList
            sources={resolveSources([
              "seimu_r7_page",
              "seimu_r7_pdf",
              "seimu_r6_pdf",
              "seimu_r5_pdf",
              "seimu_r4_pdf",
              "seimu_r3_pdf",
              "seimu_youryou",
              "gicho_kousai_r8",
              "gicho_kousai_r7",
              "kyokucho_kousai_r8",
            ])}
          />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <span
            aria-hidden="true"
            className="h-6 w-1.5 rounded-full bg-primary-accent"
          />
          議員一覧（{members.length}人）
        </h2>
        <KenMembers members={cards} />
      </section>
    </Container>
  );
}
