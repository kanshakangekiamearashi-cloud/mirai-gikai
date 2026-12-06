import type { Database } from "@mirai-gikai/supabase";
import { getEnactedOutcomeLabel } from "../utils/bill-status-label";

// Database types
export type Bill = Database["public"]["Tables"]["bills"]["Row"];
export type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];
export type BillUpdate = Database["public"]["Tables"]["bills"]["Update"];

export type BillContent = Database["public"]["Tables"]["bill_contents"]["Row"];
export type BillContentInsert =
  Database["public"]["Tables"]["bill_contents"]["Insert"];
export type BillContentUpdate =
  Database["public"]["Tables"]["bill_contents"]["Update"];

export type MiraiStance = Database["public"]["Tables"]["mirai_stances"]["Row"];

export type BillVideo = Pick<
  Database["public"]["Tables"]["bill_videos"]["Row"],
  "id" | "kind" | "youtube_video_id" | "title"
>;

// Enums
export type HouseEnum = Database["public"]["Enums"]["house_enum"];
export type BillStatusEnum = Database["public"]["Enums"]["bill_status_enum"];
export type BillArticleKind = Database["public"]["Enums"]["bill_article_kind"];
export type StanceTypeEnum = Database["public"]["Enums"]["stance_type_enum"];

// 公開ステータス型（議案の公開/非公開を管理）
export type BillPublishStatus = "draft" | "published" | "coming_soon";

// Coming Soon議案の型（最小限の情報のみ）
export type ComingSoonBill = {
  id: string;
  name: string; // 正式名称
  title: string | null; // わかりやすいタイトル（bill_contentsから）
  originating_house: HouseEnum;
  shugiin_url: string | null;
};

// Combined types for UI
export type BillWithStance = Bill & {
  mirai_stance?: MiraiStance;
};

export type BillTag = {
  id: string;
  label: string;
};

export type FeaturedTag = {
  id: string;
  label: string;
  priority: number;
};

export type BillWithContent = Bill & {
  bill_content?: BillContent;
  /**
   * 「ふつう」（normal）難易度の要約文。カードと詳細の見出しは難易度によらず
   * この一文で統一する。「難しい」の要約は「審議結果：…」で見出しにできない。
   * ローダーが難易度選択とは別に normal の行から付与する。
   */
  plain_summary?: string | null;
  /**
   * 「ふつう」本文（「## どんな議案ですか」節）から作る冒頭の抜粋。
   * カードで見出しの下に出す。言い換えの冒頭文を除いた本文が無い議案では null。
   * ローダーが plain_summary とあわせて付与する。
   */
  plain_excerpt?: string | null;
  /**
   * 「ふつう」本文（「## どんな議案ですか」節）の冒頭から作るリード文。
   * 詳細ページで見出しの下に出す概要文。言い換えの冒頭文に後続の文を
   * 足して約150〜220字にしたもの。見出しと重なる議案では null。
   * ローダーが plain_summary とあわせて付与する。
   */
  plain_lead?: string | null;
  /**
   * 「注目の議案」に選ばれた理由（賛否が分かれた／委員会で質疑があった）。
   * getNotableBills がデータから導けた場合のみ付与し、カードに理由として出す。
   * 選定対象でない議案・理由を導けない議案では未設定のままにする。
   */
  notable_reason?: string | null;
  mirai_stance?: MiraiStance;
  tags: BillTag[];
  featured_tag?: FeaturedTag;
  hasPublicInterview?: boolean;
  /** 公開レポート件数。一覧の回答数バッジと「声が集まっている順」に使う。 */
  publicReportCount?: number;
};

// タグごとにグループ化された議案
export type BillsByTag = {
  tag: BillTag & { description?: string; priority: number };
  bills: BillWithContent[];
};

// ステータスのソート順（DBのstatus_order generated columnと一致させる）
export const BILL_STATUS_ORDER: Record<BillStatusEnum, number> = {
  enacted: 0,
  rejected: 1,
  in_receiving_house: 2,
  in_originating_house: 3,
  introduced: 4,
  preparing: 5,
  reported: 6,
  withdrawn: 7,
};

// House display mapping
// このフォークは一院制の市議会版のため、enum（HR/HC）はスキーマ上の
// 残存値であり、表示上はいずれも「市議会」として扱う。
export const HOUSE_LABELS: Record<HouseEnum, string> = {
  HR: "市議会",
  HC: "市議会",
};

// ステータスを日本語ラベルに変換する関数
// enacted（議決済み）は議案の種別で言い方が変わるため、正式名称があれば
// bill-status-label の変換レイヤで「可決」「認定」「同意」などに変換する。
export function getBillStatusLabel(
  status: BillStatusEnum,
  originatingHouse?: HouseEnum | null,
  billName?: string | null
): string {
  switch (status) {
    case "preparing":
      return "準備中";
    case "introduced":
      return "提出済み";
    case "in_originating_house":
      if (originatingHouse) {
        return `${HOUSE_LABELS[originatingHouse]}審議中`;
      }
      return "審議中"; // フォールバック
    case "in_receiving_house":
      if (originatingHouse) {
        const receivingHouse = originatingHouse === "HR" ? "HC" : "HR";
        return `${HOUSE_LABELS[receivingHouse]}審議中`;
      }
      return "審議中"; // フォールバック
    case "enacted":
      return getEnactedOutcomeLabel(billName);
    case "rejected":
      return "否決";
    case "reported":
      return "報告";
    case "withdrawn":
      return "撤回承認";
    default:
      return status; // 未知のステータスはそのまま返す
  }
}

export const STANCE_LABELS: Record<StanceTypeEnum, string> = {
  for: "賛成",
  against: "反対",
  neutral: "中立",
  conditional_for: "条件付き賛成",
  conditional_against: "条件付き反対",
  considering: "検討中",
  continued_deliberation: "継続審査中",
  free_vote: "自由投票",
};
