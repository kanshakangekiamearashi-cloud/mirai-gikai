"use client";

import type { Route } from "next";
import Link from "next/link";
import { useMemo, useState } from "react";

/**
 * 議案一覧の絞り込み（会期・分野・結果・賛否が分かれたもの）。
 * カードのリンク先は「詳しく」トグル状態に追随させる
 * （ONなら詳しい版 /bills/[slug]/detailed、OFFならやさしい版）。
 * seed 全体をクライアントに載せないため、表示に必要な項目だけを props で受ける。
 */
export type BillListItem = {
  slug: string;
  billNumber: string;
  name: string;
  plainTitle: string;
  sessionKey: string;
  sessionLabel: string;
  decisionResult: string;
  isSplitVote: boolean;
  voteText: string | null;
  submittedLabel: string;
  fieldKeys: string[];
  fieldLabels: string[];
  isUnpublished: boolean;
};

const selectClass =
  "min-h-12 w-full rounded-full border border-primary/25 bg-white px-4 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]";

export function KenBillsFilter({
  bills,
  sessions,
  fields,
  results,
  difficulty = "normal",
}: {
  bills: BillListItem[];
  sessions: { key: string; label: string; count: number }[];
  fields: { key: string; label: string; count: number }[];
  results: { label: string; count: number }[];
  difficulty?: "normal" | "hard";
}) {
  const [session, setSession] = useState("");
  const [field, setField] = useState("");
  const [result, setResult] = useState("");
  const [splitOnly, setSplitOnly] = useState(false);

  const splitCount = useMemo(
    () => bills.filter((b) => b.isSplitVote).length,
    [bills]
  );

  const filtered = useMemo(
    () =>
      bills.filter((b) => {
        if (session && b.sessionKey !== session) return false;
        if (field && !b.fieldKeys.includes(field)) return false;
        if (result && b.decisionResult !== result) return false;
        if (splitOnly && !b.isSplitVote) return false;
        return true;
      }),
    [bills, session, field, result, splitOnly]
  );

  const clear = () => {
    setSession("");
    setField("");
    setResult("");
    setSplitOnly(false);
  };
  const filtering = Boolean(session || field || result || splitOnly);

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="mt-6 rounded-3xl border border-primary/15 bg-white p-5 shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="ken-bills-session" className="text-sm font-bold">
              会期で絞る
            </label>
            <select
              id="ken-bills-session"
              value={session}
              onChange={(e) => setSession(e.target.value)}
              className={`${selectClass} mt-1`}
            >
              <option value="">すべての会期（{bills.length}件）</option>
              {sessions.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}（{s.count}件）
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ken-bills-field" className="text-sm font-bold">
              分野で絞る
            </label>
            <select
              id="ken-bills-field"
              value={field}
              onChange={(e) => setField(e.target.value)}
              className={`${selectClass} mt-1`}
            >
              <option value="">すべての分野</option>
              {fields.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label}（{f.count}件）
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ken-bills-result" className="text-sm font-bold">
              結果で絞る
            </label>
            <select
              id="ken-bills-result"
              value={result}
              onChange={(e) => setResult(e.target.value)}
              className={`${selectClass} mt-1`}
            >
              <option value="">すべての結果</option>
              {results.map((r) => (
                <option key={r.label} value={r.label}>
                  {r.label}（{r.count}件）
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={splitOnly}
            onClick={() => setSplitOnly((v) => !v)}
            className={
              splitOnly
                ? "min-h-12 rounded-full border border-primary bg-primary px-5 text-base font-bold text-primary-foreground"
                : "min-h-12 rounded-full border border-primary/25 bg-white px-5 text-base font-bold text-primary shadow-[0_2px_10px_rgba(11,60,93,0.08)]"
            }
          >
            賛否が分かれたものだけ（{splitCount}件）
          </button>
          {filtering ? (
            <button
              type="button"
              onClick={clear}
              className="min-h-12 rounded-full border border-primary px-4 text-base font-bold text-primary"
            >
              絞り込みを消す
            </button>
          ) : null}
        </div>
        <p className="mt-4 text-base leading-[1.7]" role="status">
          {filtered.length}件を表示しています（全{bills.length}件）
          {difficulty === "hard"
            ? "。詳しく表示中のため、カードは詳しい版へ進みます"
            : ""}
        </p>
      </form>

      {filtered.length === 0 ? (
        <p className="mt-8 text-base leading-[1.75]" role="status">
          条件に合う議案はありませんでした。絞り込みを消して試してみてください。
        </p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {filtered.map((b) => (
            <li key={b.slug}>
              <Link
                href={
                  (difficulty === "hard"
                    ? `/bills/${b.slug}/detailed`
                    : `/bills/${b.slug}`) as Route
                }
                draggable={false}
                className="block rounded-2xl border border-primary-accent bg-white p-5 shadow-sm"
              >
                <p className="text-lg font-bold leading-relaxed">
                  {b.plainTitle}
                </p>
                <p className="mt-1 text-base leading-[1.7]">
                  {b.billNumber} {b.name}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-base leading-[1.7]">
                  <span className="rounded-full bg-primary px-3 py-1 text-sm font-bold text-primary-foreground">
                    {b.decisionResult}
                  </span>
                  <span>{b.sessionLabel}</span>
                  <span>{b.submittedLabel} 提出</span>
                  {b.isSplitVote && b.voteText ? (
                    <span>（{b.voteText}）</span>
                  ) : null}
                  {b.isUnpublished ? <span>本文未公表</span> : null}
                </p>
                <p className="mt-3 flex flex-wrap gap-2">
                  {b.fieldLabels.map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-primary px-3 py-1 text-sm font-bold text-primary"
                    >
                      {label}
                    </span>
                  ))}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
