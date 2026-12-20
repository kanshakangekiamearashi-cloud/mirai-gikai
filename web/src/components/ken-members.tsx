"use client";

import type { Route } from "next";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ManualRuby } from "@/lib/rubyful/manual-ruby";

export type MemberCard = {
  name: string;
  nameKana: string | null;
  factionLabel: string;
  factionFull: string;
  constituency: string;
  roleTitle: string | null;
  terms: number | null;
  officialProfileUrl: string | null;
  specialCommittees: string[] | null;
  standingCommittee: string | null;
  standingCommitteeHref: string | null;
  settlementCommitteeHref: string | null;
  standingRole: string | null;
  settlementCommittee: string | null;
  questions: {
    total: number;
    representative: number;
    general: number;
    bySession: { key: string; label: string; count: number; href: string }[];
  };
};

function normalize(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

const selectClass =
  "min-h-12 w-full rounded-full border border-primary/25 bg-white px-4 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]";

export function KenMembers({ members }: { members: MemberCard[] }) {
  const [query, setQuery] = useState("");
  const [faction, setFaction] = useState("");
  const [constituency, setConstituency] = useState("");

  const factions = useMemo(
    () => [...new Set(members.map((m) => m.factionLabel))],
    [members],
  );
  const constituencies = useMemo(
    () => [...new Set(members.map((m) => m.constituency))],
    [members],
  );

  const filtered = useMemo(() => {
    const needle = normalize(query);
    return members.filter((m) => {
      if (faction && m.factionLabel !== faction) return false;
      if (constituency && m.constituency !== constituency) return false;
      if (!needle) return true;
      const hay = normalize(
        [
          m.name,
          m.nameKana ?? "",
          m.factionLabel,
          m.factionFull,
          m.constituency,
          m.roleTitle ?? "",
          m.standingCommittee ?? "",
          ...(m.specialCommittees ?? []),
        ].join(" "),
      );
      return hay.includes(needle);
    });
  }, [members, query, faction, constituency]);

  const clear = () => {
    setQuery("");
    setFaction("");
    setConstituency("");
  };

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="mt-6 rounded-3xl border border-primary/15 bg-white p-5 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
      >
        <label htmlFor="ken-member-query" className="text-base font-bold">
          議員を探す
        </label>
        <input
          id="ken-member-query"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="例：窪田、くぼた、呉市、総務"
          className="mt-2 min-h-12 w-full rounded-full border border-primary bg-white px-5 text-base leading-[1.7]"
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ken-member-faction" className="text-sm font-bold">
              会派で絞る
            </label>
            <select
              id="ken-member-faction"
              value={faction}
              onChange={(e) => setFaction(e.target.value)}
              className={`${selectClass} mt-1`}
            >
              <option value="">すべての会派</option>
              {factions.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="ken-member-constituency"
              className="text-sm font-bold"
            >
              選挙区で絞る
            </label>
            <select
              id="ken-member-constituency"
              value={constituency}
              onChange={(e) => setConstituency(e.target.value)}
              className={`${selectClass} mt-1`}
            >
              <option value="">すべての選挙区</option>
              {constituencies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-3 text-base leading-[1.7]">
          <span role="status">
            {filtered.length}人を表示しています（全{members.length}人）
          </span>
          {query || faction || constituency ? (
            <button
              type="button"
              onClick={clear}
              className="min-h-11 rounded-full border border-primary px-4 text-base font-bold text-primary"
            >
              絞り込みを消す
            </button>
          ) : null}
        </p>
      </form>

      {filtered.length === 0 ? (
        <p className="mt-8 text-base leading-[1.75]" role="status">
          条件に合う議員はいませんでした。言葉を短くするか、絞り込みを消して試してみてください。
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {filtered.map((m) => (
            <li
              key={m.name}
              id={`member-${m.name}`}
              className="scroll-mt-32 rounded-3xl border border-primary/15 bg-white p-5 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
            >
              <p className="text-lg font-bold leading-[1.6]">
                {m.nameKana ? (
                  <ManualRuby ruby={m.nameKana.replaceAll(" ", "")}>
                    {m.name}
                  </ManualRuby>
                ) : (
                  m.name
                )}
                {m.nameKana ? (
                  <span className="ml-2 text-sm font-normal text-slate-600">
                    （{m.nameKana}）
                  </span>
                ) : null}
                {m.roleTitle ? (
                  <span className="ml-2 inline-block rounded-full bg-primary-accent/10 px-3 py-1 text-sm font-bold text-primary-accent">
                    {m.roleTitle}
                  </span>
                ) : null}
              </p>
              <p className="mt-1 text-base leading-[1.7]">
                {m.factionLabel}
                {m.factionFull.replace(/[、。]/g, "") !==
                m.factionLabel.replace(/[、。]/g, "")
                  ? `（${m.factionFull}）`
                  : ""}
                ・{m.constituency}
                {m.terms !== null ? `・${m.terms}期目` : ""}
              </p>
              <p className="mt-2 text-base leading-[1.7]">
                常任委員会：
                {m.standingCommittee && m.standingCommitteeHref ? (
                  <Link
                    href={m.standingCommitteeHref as Route}
                    prefetch={false}
                    className="font-bold text-primary underline underline-offset-2"
                  >
                    {m.standingCommittee}
                  </Link>
                ) : (
                  (m.standingCommittee ?? "未確認")
                )}
                {m.standingRole ? `（${m.standingRole}）` : ""}
                {m.settlementCommittee && m.settlementCommitteeHref ? (
                  <>
                    ／
                    <Link
                      href={m.settlementCommitteeHref as Route}
                      prefetch={false}
                      className="font-bold text-primary underline underline-offset-2"
                    >
                      {m.settlementCommittee}
                    </Link>
                  </>
                ) : m.settlementCommittee ? (
                  `／${m.settlementCommittee}`
                ) : null}
              </p>
              <p className="mt-1 text-base leading-[1.7]">
                特別委員会：
                {m.specialCommittees === null
                  ? "未確認（公式プロフィール未取得）"
                  : m.specialCommittees.length > 0
                    ? m.specialCommittees.join("、")
                    : "公式プロフィールに記載なし"}
              </p>
              <p className="mt-2 text-base leading-[1.7]">
                質問：
                {m.questions.total > 0 ? (
                  <>
                    {m.questions.total}項目
                    {m.questions.representative > 0
                      ? `（代表質問${m.questions.representative}項目`
                      : "（"}
                    {m.questions.general > 0
                      ? `${m.questions.representative > 0 ? "・" : ""}一般質問${m.questions.general}項目`
                      : ""}
                    ）
                  </>
                ) : (
                  "なし"
                )}
              </p>
              <p className="mt-3 flex flex-wrap gap-2">
                {m.questions.bySession.map((s) => (
                  <Link
                    key={s.key}
                    href={s.href as Route}
                    prefetch={false}
                    className="flex min-h-11 items-center rounded-full border border-primary/25 bg-white px-4 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
                  >
                    {s.label}の質問（{s.count}項目）
                  </Link>
                ))}
                {m.standingCommitteeHref ? (
                  <Link
                    href={m.standingCommitteeHref as Route}
                    prefetch={false}
                    className="flex min-h-11 items-center rounded-full border border-primary/25 bg-white px-4 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
                  >
                    委員会ページで見る
                  </Link>
                ) : null}
                <Link
                  href={`/search?q=${encodeURIComponent(m.name)}` as Route}
                  prefetch={false}
                  className="flex min-h-11 items-center rounded-full border border-primary/25 bg-white px-4 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
                >
                  この議員を検索
                </Link>
                {m.officialProfileUrl ? (
                  <a
                    href={m.officialProfileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-11 items-center rounded-full border border-primary-accent/40 bg-primary-accent/10 px-4 text-base font-bold text-primary-accent"
                  >
                    公式プロフィール（写真・連絡先）
                  </a>
                ) : (
                  <span className="flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-bold text-slate-600">
                    公式プロフィール未取得
                  </span>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
