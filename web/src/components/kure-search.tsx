"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

export type SearchEntry = {
  kind: "bill" | "question" | "member";
  title: string;
  sub: string;
  href: string;
  text: string;
};

const kindLabel: Record<SearchEntry["kind"], string> = {
  bill: "案件",
  question: "代表・一般質問",
  member: "議員",
};

function normalize(s: string): string {
  // カタカナ→ひらがなに寄せて「カキ」「かき」の表記ゆれを吸収する
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, "");
}

function snippet(text: string, terms: string[]): string {
  const flat = text.replace(/\s+/g, " ");
  const lower = flat.toLowerCase();
  let pos = -1;
  for (const t of terms) {
    const i = lower.indexOf(t.toLowerCase());
    if (i >= 0 && (pos < 0 || i < pos)) pos = i;
  }
  if (pos < 0) return flat.slice(0, 90);
  const start = Math.max(0, pos - 30);
  return `${start > 0 ? "…" : ""}${flat.slice(start, pos + 70)}…`;
}

export function KureSearch({
  difficulty = "normal",
}: {
  difficulty?: "normal" | "hard";
}) {
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) setQuery(q);
  }, []);

  // インデックスは入力が始まってから取得する（初期HTMLを軽くするため）
  useEffect(() => {
    if (!query.trim() || entries !== null) return;
    let cancelled = false;
    setLoadError(false);
    fetch("/api/search-index")
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<SearchEntry[]>;
      })
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [query, entries]);

  const terms = useMemo(
    () =>
      query
        .split(/[\s　]+/)
        .map((t) => t.trim())
        .filter(Boolean),
    [query]
  );

  const results = useMemo(() => {
    if (terms.length === 0 || entries === null) return null;
    const needles = terms.map(normalize);
    const matched = entries.filter((e) => {
      const hay = normalize(`${e.title} ${e.sub} ${e.text}`);
      return needles.every((n) => hay.includes(n));
    });
    return {
      bill: matched.filter((e) => e.kind === "bill"),
      question: matched.filter((e) => e.kind === "question"),
      member: matched.filter((e) => e.kind === "member"),
      total: matched.length,
    };
  }, [entries, terms]);

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-6">
        <label htmlFor="ken-search-input" className="text-base font-bold">
          キーワード
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="ken-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="例：予算、窪田、港湾"
            className="min-h-12 w-full rounded-full border border-primary bg-white px-5 text-base leading-[1.7]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="min-h-12 shrink-0 rounded-full border border-primary px-4 text-base font-bold text-primary"
            >
              消す
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-sm leading-relaxed">
          案件171件、代表・一般質問172項目、議員32人（全375件）を横断して探します。言葉をスペースで区切ると、全部を含むものだけに絞れます。
        </p>
      </form>

      {loadError && query.trim() ? (
        <p className="mt-8 text-base leading-[1.75]" role="alert">
          検索データの取得に失敗しました。少し待って、もう一度お試しください。
        </p>
      ) : query.trim() && entries === null ? (
        <p className="mt-8 text-base leading-[1.75]" role="status">
          検索データを読み込んでいます…
        </p>
      ) : results === null ? (
        <p className="mt-8 text-base leading-[1.75]">
          探したい言葉を入れてください。案件の見出し・正式な件名・概要・分野・結果、質問の項目名・質問者・答弁要旨、議員の氏名・会派から探します。
        </p>
      ) : results.total === 0 ? (
        <p className="mt-8 text-base leading-[1.75]" role="status">
          「{query}
          」に合うものは、収録データの中にありませんでした。言葉を短くするか、別の言い方で試してみてください。
        </p>
      ) : (
        <div className="mt-8">
          <p className="text-base font-bold leading-[1.75]" role="status">
            「{query}」の検索結果は{results.total}件です（案件
            {results.bill.length}件、質問{results.question.length}項目、議員
            {results.member.length}人）。
          </p>
          {(Object.keys(kindLabel) as SearchEntry["kind"][]).map((kind) =>
            results[kind].length === 0 ? null : (
              <section key={kind} className="mt-10">
                <h2 className="text-2xl font-bold">
                  {kindLabel[kind]}（{results[kind].length}件）
                </h2>
                <ul className="mt-4 grid gap-3">
                  {results[kind].map((e) => (
                    <li key={`${e.kind}-${e.href}-${e.title}`}>
                      <Link
                        href={
                          (e.kind === "bill" && difficulty === "hard"
                            ? `${e.href}/detailed`
                            : e.href) as Route
                        }
                        className="block rounded-2xl border border-primary-accent bg-white p-5 shadow-sm"
                      >
                        <p className="text-sm font-bold leading-relaxed text-primary-accent">
                          {e.sub}
                        </p>
                        <p className="mt-1 text-lg font-bold leading-relaxed">
                          {e.title}
                        </p>
                        <p className="mt-2 text-base leading-[1.7]">
                          {snippet(e.text, terms)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          )}
        </div>
      )}
    </div>
  );
}
