"use client";

import { useRef, useState } from "react";

/**
 * 「収録データから探す案内」。
 * 収録データ（令和8年3月・6月・9月・12月定例会）の中だけを探して答える。
 * AIアシスタントとは名乗らない。会話は保存しない。
 */

type Turn = { role: "user" | "assistant"; content: string };

const EXAMPLES = [
  "12月定例会で賛否が分かれた案件は？",
  "カキのへい死について質問した議員は？",
  "令和8年度の一般会計予算はいくら？",
];

export function KureChat() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setBusy(true);
    setError(null);
    setInput("");
    const history = turns.slice(-6);
    setTurns((prev) => [...prev, { role: "user", content: message }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ?? "案内でエラーが起きました");
      } else {
        setTurns((prev) => [
          ...prev,
          { role: "assistant", content: data.reply as string },
        ]);
      }
    } catch {
      setError("接続に失敗しました。少し待ってお試しください");
    } finally {
      setBusy(false);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
      });
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex min-h-12 items-center rounded-full bg-primary px-5 text-base font-bold text-primary-foreground shadow-lg"
      >
        収録データから探す案内
      </button>
    );
  }

  return (
    <section
      aria-label="収録データから探す案内"
      className="fixed bottom-5 right-5 z-50 flex max-h-[80dvh] w-[min(92vw,26rem)] flex-col rounded-2xl border border-primary-accent bg-white shadow-xl"
    >
      <div className="flex items-center justify-between border-b px-5 py-3">
        <h2 className="text-base font-bold">収録データから探す案内</h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="案内を閉じる"
          className="flex min-h-11 min-w-11 items-center justify-center text-xl font-bold"
        >
          ×
        </button>
      </div>
      <p className="px-5 pt-3 text-sm leading-[1.7]">
        収録している令和8年3月・6月・9月・12月定例会の案件・質問・議員の中だけを探して答えます。12月の答弁要旨は未公表のため通告項目のみです。収録に無いことは「収録データにありません」と答えます。会話は保存されません。
      </p>
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {turns.length === 0 && (
          <div className="space-y-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => send(ex)}
                className="block min-h-11 w-full rounded-xl border border-primary px-4 py-2 text-left text-base font-bold text-primary"
              >
                {ex}
              </button>
            ))}
          </div>
        )}
        {turns.map((t, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: 会話履歴は追記のみで並び替わらない
            key={`${t.role}-${i}`}
            className={
              t.role === "user"
                ? "ml-8 rounded-2xl bg-primary px-4 py-3 text-base leading-[1.7] text-primary-foreground"
                : "mr-8 whitespace-pre-wrap rounded-2xl bg-mirai-surface px-4 py-3 text-base leading-[1.7]"
            }
          >
            {t.content}
          </div>
        ))}
        {busy && <p className="text-base leading-[1.7]">探しています…</p>}
        {error && (
          <p role="alert" className="text-base font-bold leading-[1.7]">
            {error}
          </p>
        )}
      </div>
      <p className="border-t px-5 pt-3 text-sm font-bold leading-[1.7]">
        個人情報を入れないでください。
      </p>
      <form
        className="flex gap-2 px-5 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <label className="sr-only" htmlFor="ken-chat-input">
          質問を入力
        </label>
        <input
          id="ken-chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="例：補正予算の案件は？"
          className="min-h-12 flex-1 rounded-xl border px-4 text-base"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="min-h-12 rounded-xl bg-primary px-5 text-base font-bold text-primary-foreground disabled:opacity-50"
        >
          送る
        </button>
      </form>
    </section>
  );
}
