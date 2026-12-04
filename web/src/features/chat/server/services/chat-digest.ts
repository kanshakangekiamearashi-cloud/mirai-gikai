import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import {
  formatSiteDataDigest,
  type SiteData,
} from "../utils/format-site-data-digest";

/**
 * トップページのチャットに添える、サイト掲載データの一覧。
 *
 * トップページのチャットはこれまで「注目の議案」しか知らず、
 * 「第4回定例会の議案は全部で何件？」のような全体の質問に
 * 答えられなかった。掲載中の全議案・全一般質問・会派を
 * システムプロンプトに添えることで、件数や一覧の質問にも
 * 掲載データの範囲で答えられるようにする。
 *
 * 取得に失敗した場合は null を返し、チャットは従来どおり
 * ダイジェスト無しで動作する（チャットを壊さない）。
 */

/** 掲載データを DB から取得する（失敗時は null） */
export async function fetchSiteData(): Promise<SiteData | null> {
  try {
    const supabase = createAdminClient();

    const [sessionsRes, billsRes, contentsRes, questionsRes, factionsRes] =
      await Promise.all([
        supabase
          .from("council_sessions")
          .select("id, name, start_date, end_date")
          .order("start_date", { ascending: true }),
        supabase
          .from("bills")
          .select("id, bill_number, name, status_note, council_session_id")
          .eq("publish_status", "published")
          .order("published_at", { ascending: true }),
        supabase
          .from("bill_contents")
          .select("bill_id, summary")
          .eq("difficulty_level", "normal"),
        supabase
          .from("general_questions")
          .select(
            "questioner_name, questioner_party, council_session_id, topics"
          )
          .order("question_order", { ascending: true }),
        supabase
          .from("factions")
          .select("display_name")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

    if (
      sessionsRes.error ||
      billsRes.error ||
      contentsRes.error ||
      questionsRes.error ||
      factionsRes.error
    ) {
      console.error("Failed to fetch site data digest:", {
        sessions: sessionsRes.error?.message,
        bills: billsRes.error?.message,
        contents: contentsRes.error?.message,
        questions: questionsRes.error?.message,
        factions: factionsRes.error?.message,
      });
      return null;
    }

    const summaryByBillId = new Map<string, string>();
    for (const row of contentsRes.data ?? []) {
      if (row.summary) {
        summaryByBillId.set(row.bill_id, row.summary);
      }
    }

    const questions: SiteData["questions"] = [];
    for (const row of questionsRes.data ?? []) {
      const topicsRaw = Array.isArray(row.topics) ? row.topics : [];
      const topics: Array<{ title: string; summary: string | null }> = [];
      for (const topic of topicsRaw) {
        if (typeof topic !== "object" || topic === null) {
          continue;
        }
        const record = topic as Record<string, unknown>;
        const title = typeof record.title === "string" ? record.title : null;
        if (!title) {
          continue;
        }
        const summary =
          typeof record.question_summary === "string"
            ? record.question_summary
            : null;
        topics.push({ title, summary });
      }
      questions.push({
        questionerName: row.questioner_name,
        questionerParty: row.questioner_party,
        councilSessionId: row.council_session_id,
        topics,
      });
    }

    return {
      sessions: (sessionsRes.data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        startDate: row.start_date,
        endDate: row.end_date,
      })),
      bills: (billsRes.data ?? []).map((row) => ({
        billNumber: row.bill_number,
        name: row.name,
        statusNote: row.status_note,
        councilSessionId: row.council_session_id,
        summary: summaryByBillId.get(row.id) ?? null,
      })),
      questions,
      factions: (factionsRes.data ?? []).map((row) => row.display_name),
    };
  } catch (error) {
    console.error("Failed to fetch site data digest:", error);
    return null;
  }
}

/** 掲載データ一覧テキストを組み立てる（失敗時は null） */
export async function buildSiteDataDigest(): Promise<string | null> {
  const data = await fetchSiteData();
  if (!data) {
    return null;
  }
  return formatSiteDataDigest(data);
}
