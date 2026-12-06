import "server-only";

import { createAdminClient } from "@mirai-gikai/supabase";
import {
  type ChatValidationFacts,
  extractAmountsYen,
  extractDates,
} from "../utils/validate-chat-answer";

/**
 * チャット回答バリデータの事実集合を DB から作る（フェーズ5・段階1）。
 *
 * - 金額: 全議案の amount_yen（公式資料から構造化した金額）＋
 *   ダイジェスト本文に現れる金額表現（市の基本情報など）
 * - 日付: 全議案の提出日・議決日＋会期の開始・終了日＋ダイジェスト内の日付
 * - 結果: 議案ラベルごとの議決結果（原文表記）。報告は議決対象外として
 *   空集合にする
 *
 * 取得に失敗した場合は null を返し、呼び出し側はバリデータを無効化する
 * （チャット自体は止めない。ただし検証できないことはログに残す）。
 */
export async function getChatValidationFacts(
  councilDigest: string
): Promise<ChatValidationFacts | null> {
  try {
    const supabase = createAdminClient();
    const [billsResult, sessionsResult] = await Promise.all([
      supabase
        .from("bills")
        .select(
          "bill_number, bill_type_label, amount_yen, submitted_date, decision_date, decision_result_raw, status_note"
        )
        .eq("publish_status", "published"),
      supabase.from("diet_sessions").select("start_date, end_date"),
    ]);
    if (billsResult.error || !billsResult.data) {
      console.error(
        "Failed to fetch chat validation facts (bills):",
        billsResult.error
      );
      return null;
    }

    const amountsYen = new Set<number>(extractAmountsYen(councilDigest));
    const dates = new Set<string>(extractDates(councilDigest));
    const billResults = new Map<string, ReadonlySet<string>>();

    const addDate = (value: string | null) => {
      if (!value) return;
      // timestamptz は JST の暦日に寄せる（+9時間して UTC 日付を取る）
      const shifted = new Date(new Date(value).getTime() + 9 * 3600 * 1000);
      dates.add(shifted.toISOString().slice(0, 10));
    };

    for (const bill of billsResult.data) {
      if (bill.amount_yen !== null && bill.amount_yen !== undefined) {
        amountsYen.add(Number(bill.amount_yen));
      }
      addDate(bill.submitted_date);
      addDate(bill.decision_date);
      // bill_number は「議案第85号」の形で番号ラベル全体を持つ
      if (bill.bill_number) {
        const label = bill.bill_number;
        if (bill.decision_result_raw) {
          billResults.set(label, new Set([bill.decision_result_raw]));
        } else if (bill.bill_type_label === "報告") {
          billResults.set(label, new Set());
        }
      }
    }
    if (sessionsResult.data) {
      for (const session of sessionsResult.data) {
        if (session.start_date) dates.add(session.start_date.slice(0, 10));
        if (session.end_date) dates.add(session.end_date.slice(0, 10));
      }
    }

    return { amountsYen, dates, billResults };
  } catch (error) {
    console.error("Failed to build chat validation facts:", error);
    return null;
  }
}
