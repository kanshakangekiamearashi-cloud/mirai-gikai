"use client";

import { useMemo, useState } from "react";
import { BillCard } from "@/components/kure";
import type { Bill } from "@/lib/data/kure";
import { billFields, fieldsOfBill } from "@/lib/data/kure";

/** 広島市版の会期一覧と同じ絞り込み（ALL／可決／否決／その他＋分野タグ）。 */
export function KureSessionFilter({ bills }: { bills: Bill[] }) {
  const [result, setResult] = useState("ALL");
  const [field, setField] = useState("");
  const results = ["ALL", "可決", "否決", "その他"];
  const presentFields = billFields.filter((f) =>
    bills.some((b) => fieldsOfBill(b).some((x) => x.key === f.key))
  );
  const list = useMemo(
    () =>
      bills.filter((b) => {
        if (result === "可決" && !b.decision_result.includes("可決"))
          return false;
        if (result === "否決" && !b.decision_result.includes("否決"))
          return false;
        if (
          result === "その他" &&
          (b.decision_result.includes("可決") ||
            b.decision_result.includes("否決"))
        )
          return false;
        if (field && !fieldsOfBill(b).some((f) => f.key === field))
          return false;
        return true;
      }),
    [bills, result, field]
  );
  return (
    <div>
      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="結果で絞り込む"
      >
        {results.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setResult(r)}
            aria-pressed={result === r}
            className={`min-h-11 rounded-full border border-primary px-4 text-base font-bold ${
              result === r
                ? "bg-primary text-primary-foreground"
                : "text-primary"
            }`}
          >
            {r}
          </button>
        ))}
      </div>
      <div
        className="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-label="分野で絞り込む"
      >
        <button
          type="button"
          onClick={() => setField("")}
          aria-pressed={field === ""}
          className={`min-h-11 rounded-full border border-primary px-4 text-base font-bold ${
            field === "" ? "bg-primary text-primary-foreground" : "text-primary"
          }`}
        >
          すべてのタグ
        </button>
        {presentFields.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setField(field === f.key ? "" : f.key)}
            aria-pressed={field === f.key}
            className={`min-h-11 rounded-full border border-primary px-4 text-base font-bold ${
              field === f.key
                ? "bg-primary text-primary-foreground"
                : "text-primary"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-base leading-[1.75]" role="status">
        {list.length}件
      </p>
      {list.length === 0 ? (
        <p className="mt-4 text-base leading-[1.75]">
          この条件に合う案件は、この定例会にはありません。
        </p>
      ) : (
        <div className="mt-4 grid gap-4">
          {list.map((b) => (
            <BillCard key={b.slug} bill={b} variant="list" />
          ))}
        </div>
      )}
    </div>
  );
}
