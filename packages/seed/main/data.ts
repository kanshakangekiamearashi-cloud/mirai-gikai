/**
 * 広島市議会のシードデータ（令和8年第2回・第3回・第4回定例会）
 *
 * 広島市議会公式サイトの公表情報に基づく検証済みデータ
 * （静的ページ「みえるみらい＠広島市」、2026-11-30 最終確認）から
 * 機械変換したものです。推測で補った値は含まれていません。
 * 収録範囲と未収録の理由は
 * hiroshima-template-seed-report-2026-12-05.md を参照してください。
 *
 * 注意:
 * - 定例会・委員会の ID は固定値です。議案の council_session_id /
 *   committee_id から参照するために決め打ちしています
 *   （定例会 ID は旧広島市 DB の投入マニフェストのものを再利用）。
 * - 議案の並び順は「第4回 → 第2回 → 第3回」です。run.ts が投入後に
 *   先頭3件を sessions[0]、末尾5件を sessions[1] へ紐付けるため、
 *   その対象がそれぞれ第4回・第3回の議案になるようにしてあります
 *   （council_session_id の値とも一致します）。
 * - インタビュー/デモ系の関数はテンプレートのダミーのままです
 *   （AI インタビュー機能は無効設定のため表示されません。実在の
 *   議案について市民の意見を創作しないための判断です）。
 */

import type { Database } from "@mirai-gikai/supabase";

type BillInsert = Database["public"]["Tables"]["bills"]["Insert"];
type FactionStanceInsert =
  Database["public"]["Tables"]["faction_stances"]["Insert"];
type TagInsert = Database["public"]["Tables"]["tags"]["Insert"];
type BillsTagsInsert = Database["public"]["Tables"]["bills_tags"]["Insert"];
type CouncilSessionInsert =
  Database["public"]["Tables"]["council_sessions"]["Insert"];
type FactionInsert = Database["public"]["Tables"]["factions"]["Insert"];
type CommitteeInsert = Database["public"]["Tables"]["committees"]["Insert"];
type InterviewConfigInsert =
  Database["public"]["Tables"]["interview_configs"]["Insert"];
type InterviewQuestionInsert =
  Database["public"]["Tables"]["interview_questions"]["Insert"];
type InterviewSessionInsert =
  Database["public"]["Tables"]["interview_sessions"]["Insert"];
type InterviewMessageInsert =
  Database["public"]["Tables"]["interview_messages"]["Insert"];
type InterviewReportInsert =
  Database["public"]["Tables"]["interview_report"]["Insert"];

// 定例会データ（[0]=現在の会期。run.ts がこの順で参照する）
export const councilSessions: CouncilSessionInsert[] = [
  {
    "id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "name": "令和8年第4回定例会",
    "slug": "r8-4",
    "council_url": "https://www.city.hiroshima.lg.jp/gikai/",
    "start_date": "2026-09-04",
    "end_date": "2026-09-25",
    "is_active": true,
    "schedule_milestones": {
      "generalQuestions": {
        "from": "2026-09-09",
        "to": "2026-09-11"
      },
      "billVote": "2026-09-25"
    }
  },
  {
    "id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "name": "令和8年第3回定例会",
    "slug": "r8-3",
    "council_url": "https://www.city.hiroshima.lg.jp/gikai/",
    "start_date": "2026-06-16",
    "end_date": "2026-06-26",
    "is_active": false
  },
  {
    "id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "name": "令和8年第2回定例会",
    "slug": "r8-2",
    "council_url": "https://www.city.hiroshima.lg.jp/gikai/",
    "start_date": "2026-02-13",
    "end_date": "2026-03-26",
    "is_active": false
  }
];

// 会派データ（令和8年第4回定例会の採決時点。sort_order は人数順）
export const factions: FactionInsert[] = [
  {
    "name": "jimin-shimin-club",
    "display_name": "自由民主党・市民クラブ",
    "sort_order": 1,
    "is_active": true
  },
  {
    "name": "komeito",
    "display_name": "公明党",
    "sort_order": 2,
    "is_active": true
  },
  {
    "name": "shimin-rengo-shimin-no-koe",
    "display_name": "市民連合・市民の声",
    "sort_order": 3,
    "is_active": true
  },
  {
    "name": "nihon-kyosanto",
    "display_name": "日本共産党",
    "sort_order": 4,
    "is_active": true
  },
  {
    "name": "hiroshima-seifukai",
    "display_name": "ひろしま清風会",
    "sort_order": 5,
    "is_active": true
  },
  {
    "name": "hiroshima-ishin-no-kai",
    "display_name": "広島維新の会",
    "sort_order": 6,
    "is_active": true
  },
  {
    "name": "shinsei-club",
    "display_name": "新政クラブ",
    "sort_order": 7,
    "is_active": true
  },
  {
    "name": "mutouha-club",
    "display_name": "無党派クラブ",
    "sort_order": 8,
    "is_active": true
  },
  {
    "name": "shiseikai",
    "display_name": "至誠会",
    "sort_order": 9,
    "is_active": true
  },
  {
    "name": "seiryu-club",
    "display_name": "清流クラブ",
    "sort_order": 10,
    "is_active": true
  },
  {
    "name": "suzuran-kai",
    "display_name": "鈴蘭会",
    "sort_order": 11,
    "is_active": true
  },
  {
    "name": "shinpu-club",
    "display_name": "新風クラブ",
    "sort_order": 12,
    "is_active": true
  },
  {
    "name": "hiroshima-seicho-forum",
    "display_name": "広島成長フォーラム",
    "sort_order": 13,
    "is_active": true
  }
];

// 委員会データ（名称は議案データ補完ドラフトの付託委員会欄・
// 議員の委員会所属欄に記載の実名。説明文は公式の所管範囲が
// 確認できていないため、種別に基づく一般的な表現に留めている）
export const committees: CommitteeInsert[] = [
  {
    "id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "name": "総務委員会",
    "description": "議案などを審査する常任委員会の一つです。",
    "committee_type": "standing",
    "sort_order": 1,
    "is_active": true
  },
  {
    "id": "cff1cd2f-09c8-5f24-b712-5637947ff64e",
    "name": "消防上下水道委員会",
    "description": "議案などを審査する常任委員会の一つです。",
    "committee_type": "standing",
    "sort_order": 2,
    "is_active": true
  },
  {
    "id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "name": "こども文教委員会",
    "description": "議案などを審査する常任委員会の一つです。",
    "committee_type": "standing",
    "sort_order": 3,
    "is_active": true
  },
  {
    "id": "33b71a44-382a-5174-8c4a-8b1ac2225a0c",
    "name": "厚生委員会",
    "description": "議案などを審査する常任委員会の一つです。",
    "committee_type": "standing",
    "sort_order": 4,
    "is_active": true
  },
  {
    "id": "4be67024-4359-574f-8523-a54be9baa83a",
    "name": "建設委員会",
    "description": "議案などを審査する常任委員会の一つです。",
    "committee_type": "standing",
    "sort_order": 5,
    "is_active": true
  },
  {
    "id": "eb22b07a-1657-5d6e-8a01-2d57498d9209",
    "name": "経済観光環境委員会",
    "description": "議案などを審査する常任委員会の一つです。",
    "committee_type": "standing",
    "sort_order": 6,
    "is_active": true
  },
  {
    "id": "35fb795a-4036-5a9b-9c49-5dd1d437d039",
    "name": "議会運営委員会",
    "description": "議会の運営について協議する委員会です。",
    "committee_type": "management",
    "sort_order": 7,
    "is_active": true
  },
  {
    "id": "796e451b-25af-53e5-a7bb-e5463556451e",
    "name": "大都市税財政・地方創生対策特別委員会",
    "description": "特定の課題について調査・審査する特別委員会の一つです。",
    "committee_type": "special",
    "sort_order": 8,
    "is_active": true
  },
  {
    "id": "cbcc1c97-2a42-55c1-b342-9bd98847e68e",
    "name": "安心社会づくり対策特別委員会",
    "description": "特定の課題について調査・審査する特別委員会の一つです。",
    "committee_type": "special",
    "sort_order": 9,
    "is_active": true
  },
  {
    "id": "2406b00e-6d05-5343-a0b8-478af2326656",
    "name": "都市活性化対策特別委員会",
    "description": "特定の課題について調査・審査する特別委員会の一つです。",
    "committee_type": "special",
    "sort_order": 10,
    "is_active": true
  },
  {
    "id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "name": "予算特別委員会",
    "description": "予算に関する議案を審査する特別委員会です。",
    "committee_type": "budget",
    "sort_order": 11,
    "is_active": true
  },
  {
    "id": "f241a2e7-e27c-509b-a22b-23768b47b65e",
    "name": "決算特別委員会",
    "description": "決算に関する議案を審査する特別委員会です。",
    "committee_type": "audit",
    "sort_order": 12,
    "is_active": true
  }
];

// タグデータ（本家みらい議会の分野別表示に合わせた広島市版の分類。
// 紐付けは createBillsTags の対応表で議案ごとに明示する）
export const tags: TagInsert[] = [
  {
    "label": "予算・決算💴",
    "description": "予算、補正予算、決算、市税に関する議案",
    "featured_priority": 1
  },
  {
    "label": "子育て・教育🏫",
    "description": "子育て支援、保育、学校教育に関する議案",
    "featured_priority": 2
  },
  {
    "label": "医療・健康🏥",
    "description": "医療、保健、病院に関する議案",
    "featured_priority": 3
  },
  {
    "label": "福祉・介護🤝",
    "description": "高齢者福祉、介護、障害者支援、生活支援に関する議案",
    "featured_priority": 4
  },
  {
    "label": "平和🕊️",
    "description": "平和行政、被爆者援護、平和記念施設に関する議案",
    "featured_priority": 5
  },
  {
    "label": "防災・安全☔",
    "description": "防災、消防、災害対策に関する議案",
    "featured_priority": 6
  },
  {
    "label": "まちづくり・住宅🏗️",
    "description": "都市計画、住宅、公園、再開発に関する議案",
    "featured_priority": 7
  },
  {
    "label": "交通・水道・インフラ🚌",
    "description": "道路、公共交通、水道・下水道に関する議案",
    "featured_priority": 8
  },
  {
    "label": "環境・脱炭素🌱",
    "description": "環境、ごみ、脱炭素に関する議案",
    "featured_priority": 9
  },
  {
    "label": "産業・観光🏭",
    "description": "産業振興、雇用、観光、農林水産業に関する議案",
    "featured_priority": 10
  },
  {
    "label": "地域・市民生活🏘️",
    "description": "地域コミュニティ、文化、スポーツに関する議案",
    "featured_priority": 11
  },
  {
    "label": "デジタル🖥️",
    "description": "デジタル化、情報通信の利用に関する議案",
    "featured_priority": 12
  },
  {
    "label": "行政・議会🏛️",
    "description": "行政手続、人事、議会運営、その他の行政に関する議案",
    "featured_priority": 13
  }
];

export const bills: BillInsert[] = [
  {
    "name": "第85号 令和8年度広島市一般会計補正予算（第2号）",
    "bill_number": "第85号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": true,
    "pdf_url": null
  },
  {
    "name": "第86号 広島城三の丸歴史館条例の一部改正について",
    "bill_number": "第86号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第87号 広島市と広島県信用保証協会との損失補償契約に基づく回収納付金を受け取る権利の放棄に関する条例の一部改正について",
    "bill_number": "第87号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "eb22b07a-1657-5d6e-8a01-2d57498d9209",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第88号 広島市認定こども園条例の一部改正について",
    "bill_number": "第88号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第89号 広島市児童福祉施設設備基準等条例の一部改正について",
    "bill_number": "第89号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第90号 広島市保育園条例の一部改正について",
    "bill_number": "第90号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第91号 広島市こども療育センター条例の一部改正について",
    "bill_number": "第91号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第92号 広島市環境影響評価条例の一部改正について",
    "bill_number": "第92号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "eb22b07a-1657-5d6e-8a01-2d57498d9209",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第93号 広島市健康づくりセンター条例の一部改正について",
    "bill_number": "第93号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "33b71a44-382a-5174-8c4a-8b1ac2225a0c",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第94号 広島市景観条例の一部改正について",
    "bill_number": "第94号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第95号 広島圏都市計画（広島平和記念都市建設計画）地区計画の区域内における建築物の制限に関する条例の一部改正について",
    "bill_number": "第95号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第96号 広島市公園条例の一部改正について",
    "bill_number": "第96号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第97号 新たに生じた土地の確認及び当該土地を町の区域に編入することについて",
    "bill_number": "第97号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第98号 損害賠償の額を定めることについて",
    "bill_number": "第98号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第99号 公の施設の指定管理者の指定期間の変更について",
    "bill_number": "第99号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第100号 市道の路線の廃止について",
    "bill_number": "第100号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第101号 市道の路線の認定について",
    "bill_number": "第101号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第102号 財産の取得について",
    "bill_number": "第102号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第103号 契約の締結について（小学校照明LED化ESCO（エスコ）事業）",
    "bill_number": "第103号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第104号 契約の締結について（中学校照明LED化ESCO事業）",
    "bill_number": "第104号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第105号 変更契約の締結について",
    "bill_number": "第105号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第106号 令和7年度広島市水道事業会計未処分利益剰余金の処分について",
    "bill_number": "第106号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "f241a2e7-e27c-509b-a22b-23768b47b65e",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第107号 令和7年度広島市下水道事業会計未処分利益剰余金の処分について",
    "bill_number": "第107号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": "f241a2e7-e27c-509b-a22b-23768b47b65e",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-04",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第108号 教育委員会委員の任命の同意について",
    "bill_number": "第108号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-09-25",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第109号 人事委員会委員の選任の同意について",
    "bill_number": "第109号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-09-25",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "諮問第7号 人権擁護委員候補者の推薦について",
    "bill_number": "諮問第7号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": null,
    "status": "approved",
    "status_note": "支障なしと決定",
    "published_at": "2026-09-25",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "議員提出第11号 市議会議員の議員報酬、費用弁償及び期末手当に関する条例の一部改正について",
    "bill_number": "議員提出第11号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-25",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "議員提出第12号 広島市議会議員定数及び各選挙区選出議員数に関する条例の一部改正について",
    "bill_number": "議員提出第12号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": null,
    "status": "rejected",
    "status_note": "否決",
    "published_at": "2026-09-25",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "議員提出第13号 広島市議会議員定数及び各選挙区選出議員数に関する条例の一部改正について",
    "bill_number": "議員提出第13号",
    "council_session_id": "83959189-e151-46d2-9912-379bdd6d5d51",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-09-25",
    "publish_status": "published",
    "is_featured": true,
    "pdf_url": null
  },
  {
    "name": "第1号 令和8年度広島市一般会計予算",
    "bill_number": "第1号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": true,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/932/26001.pdf"
  },
  {
    "name": "第2号 令和8年度広島市母子父子寡婦福祉資金貸付特別会計予算",
    "bill_number": "第2号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第3号 令和8年度広島市物品調達特別会計予算",
    "bill_number": "第3号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第4号 令和8年度広島市公債管理特別会計予算",
    "bill_number": "第4号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第5号 令和8年度広島市広島市民球場特別会計予算",
    "bill_number": "第5号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第6号 令和8年度広島市用地先行取得特別会計予算",
    "bill_number": "第6号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第7号 令和8年度広島市西風新都特別会計予算",
    "bill_number": "第7号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第8号 令和8年度広島市後期高齢者医療事業特別会計予算",
    "bill_number": "第8号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第9号 令和8年度広島市介護保険事業特別会計予算",
    "bill_number": "第9号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第10号 令和8年度広島市国民健康保険事業特別会計予算",
    "bill_number": "第10号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第11号 令和8年度広島市競輪事業特別会計予算",
    "bill_number": "第11号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第12号 令和8年度広島市中央卸売市場事業特別会計予算",
    "bill_number": "第12号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第13号 令和8年度広島市国民宿舎湯来ロッジ等特別会計予算",
    "bill_number": "第13号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第14号 令和8年度広島市駐車場事業特別会計予算",
    "bill_number": "第14号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第15号 令和8年度広島市開発事業特別会計予算",
    "bill_number": "第15号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第16号 令和8年度広島市市立病院機構資金貸付特別会計予算",
    "bill_number": "第16号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第17号 令和8年度元宇品町財産区特別会計予算",
    "bill_number": "第17号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第18号 令和8年度高南財産区特別会計予算",
    "bill_number": "第18号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第19号 令和8年度三入財産区特別会計予算",
    "bill_number": "第19号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第20号 令和8年度小河内財産区特別会計予算",
    "bill_number": "第20号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第21号 令和8年度砂谷財産区特別会計予算",
    "bill_number": "第21号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第22号 令和8年度広島市水道事業会計予算",
    "bill_number": "第22号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第23号 令和8年度広島市下水道事業会計予算",
    "bill_number": "第23号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第24号 令和8年度広島市安芸市民病院事業会計予算",
    "bill_number": "第24号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第25号 広島市附属機関設置条例の一部改正について",
    "bill_number": "第25号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第26号 広島市行政手続条例の一部改正について",
    "bill_number": "第26号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第27号 広島市行政手続等における情報通信の技術の利用に関する条例の一部改正について",
    "bill_number": "第27号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第28号 広島市都市計画関係手数料条例の一部改正について",
    "bill_number": "第28号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第29号 広島市債権管理条例の制定について",
    "bill_number": "第29号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第30号 広島平和記念資料館条例の一部改正について",
    "bill_number": "第30号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第31号 広島市印鑑条例の一部改正について",
    "bill_number": "第31号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第32号 広島市運動場条例の一部改正について",
    "bill_number": "第32号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第33号 広島市湯の山温泉館条例の一部改正について",
    "bill_number": "第33号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第34号 広島市火入れに関する条例の一部改正について",
    "bill_number": "第34号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第35号 広島市ひとり親家庭等医療費補助条例等の一部改正について",
    "bill_number": "第35号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第36号 広島市特定教育・保育施設等運営基準条例の一部改正について",
    "bill_number": "第36号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第37号 広島市子ども・子育て支援法に基づく過料に関する条例の一部改正について",
    "bill_number": "第37号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第38号 広島市児童館条例の一部改正について",
    "bill_number": "第38号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第39号 広島市こども医療費補助条例の一部改正について",
    "bill_number": "第39号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第40号 広島市国民健康保険条例の一部改正について",
    "bill_number": "第40号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第41号 広島市保健センター使用料及び手数料条例の一部改正について",
    "bill_number": "第41号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第42号 広島市安芸市民病院事業の設置等に関する条例の一部改正について",
    "bill_number": "第42号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第43号 広島市安芸市民病院事業使用料及び手数料条例の一部改正について",
    "bill_number": "第43号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第44号 広島市自転車等駐車場条例の一部改正について",
    "bill_number": "第44号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第45号 広島市下水道条例等の一部改正について",
    "bill_number": "第45号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第46号 建築物における駐車施設の附置等に関する条例の一部改正について",
    "bill_number": "第46号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第47号 広島市水道給水条例等の一部改正について",
    "bill_number": "第47号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第48号 住居表示を実施する市街地の区域及び当該区域における住居表示の方法を定めることについて",
    "bill_number": "第48号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第49号 広島市と庄原市との連携中枢都市圏形成に係る連携協約の締結に関する協議について",
    "bill_number": "第49号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第50号 地方独立行政法人広島市立病院機構第4期中期計画の認可について",
    "bill_number": "第50号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第51号 広島高速道路公社定款の変更に係る同意について",
    "bill_number": "第51号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第52号 包括外部監査契約の締結について",
    "bill_number": "第52号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第53号 広島市介護保険条例の一部改正について",
    "bill_number": "第53号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第54号 広島市消防団員等公務災害補償条例の一部改正について",
    "bill_number": "第54号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": "80ba8c45-d33b-5d2c-87e2-5d1e7e0281a3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第55号 教育長の任命の同意について",
    "bill_number": "第55号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-03-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第56号 教育委員会委員の任命の同意について",
    "bill_number": "第56号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-03-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第57号 固定資産評価審査委員会委員の選任の同意について",
    "bill_number": "第57号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-03-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "諮問第6号 人権擁護委員候補者の推薦について",
    "bill_number": "諮問第6号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "支障なしと決定",
    "published_at": "2026-03-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "意見書案第29号 特別市制度の早期実現を求める意見書案",
    "bill_number": "意見書案第29号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-03-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "決議案第7号 中東地域における人道危機の平和的解決を求める決議案",
    "bill_number": "決議案第7号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-03-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第134号 令和7年度広島市一般会計補正予算（第8号）",
    "bill_number": "第134号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/854/260203.pdf"
  },
  {
    "name": "第135号 令和7年度広島市公債管理特別会計補正予算（第1号）",
    "bill_number": "第135号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/854/260203.pdf"
  },
  {
    "name": "第136号 令和7年度広島市西風新都特別会計補正予算（第2号）",
    "bill_number": "第136号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/854/260203.pdf"
  },
  {
    "name": "第137号 令和7年度広島市後期高齢者医療事業特別会計補正予算（第2号）",
    "bill_number": "第137号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/854/260203.pdf"
  },
  {
    "name": "第138号 令和7年度広島市介護保険事業特別会計補正予算（第2号）",
    "bill_number": "第138号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/854/260203.pdf"
  },
  {
    "name": "第139号 令和7年度広島市国民健康保険事業特別会計補正予算（第2号）",
    "bill_number": "第139号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/854/260203.pdf"
  },
  {
    "name": "第140号 令和7年度広島市中央卸売市場事業特別会計補正予算（第1号）",
    "bill_number": "第140号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": "https://www.city.hiroshima.lg.jp/_res/projects/default_project/_page_/001/047/854/260203.pdf"
  },
  {
    "name": "第141号 令和7年度広島市下水道事業会計補正予算（第2号）",
    "bill_number": "第141号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第142号 広島市衛生関係手数料条例の一部改正について",
    "bill_number": "第142号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第143号 広島市下水道条例の一部改正について",
    "bill_number": "第143号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第144号 広島市火災予防条例の一部改正について",
    "bill_number": "第144号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第145号 広島市水道給水条例の一部改正について",
    "bill_number": "第145号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第146号 公の施設の指定管理者の指定について",
    "bill_number": "第146号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第147号 市道の路線の廃止について",
    "bill_number": "第147号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第148号 市道の路線の認定について",
    "bill_number": "第148号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第149号 契約の締結について",
    "bill_number": "第149号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第150号 変更契約の締結について",
    "bill_number": "第150号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第151号 専決処分の承認について",
    "bill_number": "第151号",
    "council_session_id": "b2fb76e8-fcc2-46b6-8cc1-52676c13546c",
    "committee_id": null,
    "status": "approved",
    "status_note": "承認",
    "published_at": "2026-02-13",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第58号 令和8年度広島市一般会計補正予算（第1号）",
    "bill_number": "第58号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": true,
    "pdf_url": null
  },
  {
    "name": "第59号 令和8年度広島市安芸市民病院事業会計補正予算（第1号）",
    "bill_number": "第59号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "33b71a44-382a-5174-8c4a-8b1ac2225a0c",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第60号 広島市附属機関設置条例の一部改正について",
    "bill_number": "第60号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第61号 広島市吏員退隠料、退職給与金、遺族扶助料及び死亡給与金条例等の一部を改正する条例等の一部改正について",
    "bill_number": "第61号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第62号 広島市市税条例等の一部改正について",
    "bill_number": "第62号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第63号 市長等の損害賠償責任の一部免責に関する条例の一部改正について",
    "bill_number": "第63号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第64号 広島市印鑑条例の一部改正について",
    "bill_number": "第64号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第65号 広島市運動場条例の一部改正について",
    "bill_number": "第65号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第66号 広島市安佐自然体験交流センター条例の一部改正について",
    "bill_number": "第66号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第67号 広島市認定こども園設備等基準条例の一部改正について",
    "bill_number": "第67号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第68号 広島市児童福祉施設設備基準等条例の一部改正について",
    "bill_number": "第68号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第69号 広島市下水道事業の設置等に関する条例及び広島市水道事業の設置等に関する条例の一部改正について",
    "bill_number": "第69号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "cff1cd2f-09c8-5f24-b712-5637947ff64e",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第70号 新たに生じた土地の確認及び当該土地を町の区域に編入することについて",
    "bill_number": "第70号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第71号 公の施設の指定管理者の指定について",
    "bill_number": "第71号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第72号 公の施設の指定管理者の指定期間の変更について",
    "bill_number": "第72号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第73号 市道の路線の認定について",
    "bill_number": "第73号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "4be67024-4359-574f-8523-a54be9baa83a",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第74号 財産の取得について",
    "bill_number": "第74号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "cff1cd2f-09c8-5f24-b712-5637947ff64e",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第75号 財産の取得の変更について",
    "bill_number": "第75号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第76号 契約の締結について",
    "bill_number": "第76号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第77号 変更契約の締結について（南工場建替工事）",
    "bill_number": "第77号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "eb22b07a-1657-5d6e-8a01-2d57498d9209",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第78号 変更契約の締結について（祇園小学校校舎増築その他工事（第1期））",
    "bill_number": "第78号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "02b1598f-304a-5430-835f-dd42d51e9cd3",
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第79号 専決処分の承認について（広島市市税条例等の一部を改正する条例）",
    "bill_number": "第79号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "ff9f813d-4515-5a05-8e6c-8da1dd71839d",
    "status": "approved",
    "status_note": "承認",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第80号 専決処分の承認について（広島市国民健康保険条例の一部を改正する条例）",
    "bill_number": "第80号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": "33b71a44-382a-5174-8c4a-8b1ac2225a0c",
    "status": "approved",
    "status_note": "承認",
    "published_at": "2026-06-16",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第81号 副市長の選任の同意について",
    "bill_number": "第81号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第82号 農業委員会委員の任命の同意について",
    "bill_number": "第82号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第83号 監査委員の選任の同意について",
    "bill_number": "第83号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "第84号 監査委員の選任の同意について",
    "bill_number": "第84号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "同意",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "意見書案第30号 核兵器禁止条約第1回再検討会議へのオブザーバー参加を求める意見書案",
    "bill_number": "意見書案第30号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "意見書案第31号 地方財政の充実・強化を求める意見書案",
    "bill_number": "意見書案第31号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "意見書案第32号 少人数教育の推進、計画的な教職員定数の改善及び義務教育費国庫負担制度拡充に係る意見書案",
    "bill_number": "意見書案第32号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "意見書案第33号 皇室の伝統に基づく安定的皇位継承を確保するための法整備の早期実現を求める意見書案",
    "bill_number": "意見書案第33号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "意見書案第34号 日本国憲法の恒久平和主義を尊重し、憲法改定について十分かつ慎重な議論が尽くされることを求める意見書案",
    "bill_number": "意見書案第34号",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "rejected",
    "status_note": "否決",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  },
  {
    "name": "議員派遣 議員派遣について（大邱広域市への親善訪問（平岡優一議員を派遣））",
    "bill_number": "議員派遣",
    "council_session_id": "7c6214a7-febb-4ad4-adf5-a8d7021ada05",
    "committee_id": null,
    "status": "approved",
    "status_note": "原案可決",
    "published_at": "2026-06-26",
    "publish_status": "published",
    "is_featured": false,
    "pdf_url": null
  }
];

// 議案とタグの関連付け
// 広島市版では分類の検証済みデータが無いため、紐付けは作らない。
// 議案とタグの対応表（議案名 → タグのラベル）。
// 分類は議案の件名・概要に基づく本サイトの整理であり、公式の分類ではない。
const billTagLabels: Record<string, string[]> = {
  "第85号 令和8年度広島市一般会計補正予算（第2号）": ["予算・決算💴"],
  "第86号 広島城三の丸歴史館条例の一部改正について": ["産業・観光🏭", "地域・市民生活🏘️"],
  "第87号 広島市と広島県信用保証協会との損失補償契約に基づく回収納付金を受け取る権利の放棄に関する条例の一部改正について": ["産業・観光🏭"],
  "第88号 広島市認定こども園条例の一部改正について": ["子育て・教育🏫"],
  "第89号 広島市児童福祉施設設備基準等条例の一部改正について": ["子育て・教育🏫", "福祉・介護🤝"],
  "第90号 広島市保育園条例の一部改正について": ["子育て・教育🏫"],
  "第91号 広島市こども療育センター条例の一部改正について": ["子育て・教育🏫", "福祉・介護🤝"],
  "第92号 広島市環境影響評価条例の一部改正について": ["環境・脱炭素🌱"],
  "第93号 広島市健康づくりセンター条例の一部改正について": ["医療・健康🏥"],
  "第94号 広島市景観条例の一部改正について": ["まちづくり・住宅🏗️"],
  "第95号 広島圏都市計画（広島平和記念都市建設計画）地区計画の区域内における建築物の制限に関する条例の一部改正について": ["平和🕊️", "まちづくり・住宅🏗️"],
  "第96号 広島市公園条例の一部改正について": ["まちづくり・住宅🏗️"],
  "第97号 新たに生じた土地の確認及び当該土地を町の区域に編入することについて": ["まちづくり・住宅🏗️"],
  "第98号 損害賠償の額を定めることについて": ["行政・議会🏛️"],
  "第99号 公の施設の指定管理者の指定期間の変更について": ["行政・議会🏛️"],
  "第100号 市道の路線の廃止について": ["交通・水道・インフラ🚌"],
  "第101号 市道の路線の認定について": ["交通・水道・インフラ🚌"],
  "第102号 財産の取得について": ["行政・議会🏛️"],
  "第103号 契約の締結について（小学校照明LED化ESCO（エスコ）事業）": ["子育て・教育🏫", "環境・脱炭素🌱"],
  "第104号 契約の締結について（中学校照明LED化ESCO事業）": ["子育て・教育🏫", "環境・脱炭素🌱"],
  "第105号 変更契約の締結について": ["行政・議会🏛️"],
  "第106号 令和7年度広島市水道事業会計未処分利益剰余金の処分について": ["予算・決算💴", "交通・水道・インフラ🚌"],
  "第107号 令和7年度広島市下水道事業会計未処分利益剰余金の処分について": ["予算・決算💴", "交通・水道・インフラ🚌"],
  "第108号 教育委員会委員の任命の同意について": ["行政・議会🏛️", "子育て・教育🏫"],
  "第109号 人事委員会委員の選任の同意について": ["行政・議会🏛️"],
  "諮問第7号 人権擁護委員候補者の推薦について": ["行政・議会🏛️"],
  "議員提出第11号 市議会議員の議員報酬、費用弁償及び期末手当に関する条例の一部改正について": ["行政・議会🏛️"],
  "議員提出第12号 広島市議会議員定数及び各選挙区選出議員数に関する条例の一部改正について": ["行政・議会🏛️"],
  "議員提出第13号 広島市議会議員定数及び各選挙区選出議員数に関する条例の一部改正について": ["行政・議会🏛️"],
  "第1号 令和8年度広島市一般会計予算": ["予算・決算💴"],
  "第2号 令和8年度広島市母子父子寡婦福祉資金貸付特別会計予算": ["予算・決算💴", "福祉・介護🤝"],
  "第3号 令和8年度広島市物品調達特別会計予算": ["予算・決算💴"],
  "第4号 令和8年度広島市公債管理特別会計予算": ["予算・決算💴"],
  "第5号 令和8年度広島市広島市民球場特別会計予算": ["予算・決算💴", "地域・市民生活🏘️"],
  "第6号 令和8年度広島市用地先行取得特別会計予算": ["予算・決算💴"],
  "第7号 令和8年度広島市西風新都特別会計予算": ["予算・決算💴"],
  "第8号 令和8年度広島市後期高齢者医療事業特別会計予算": ["予算・決算💴", "医療・健康🏥", "福祉・介護🤝"],
  "第9号 令和8年度広島市介護保険事業特別会計予算": ["予算・決算💴", "福祉・介護🤝"],
  "第10号 令和8年度広島市国民健康保険事業特別会計予算": ["予算・決算💴", "医療・健康🏥"],
  "第11号 令和8年度広島市競輪事業特別会計予算": ["予算・決算💴", "産業・観光🏭"],
  "第12号 令和8年度広島市中央卸売市場事業特別会計予算": ["予算・決算💴", "産業・観光🏭"],
  "第13号 令和8年度広島市国民宿舎湯来ロッジ等特別会計予算": ["予算・決算💴", "産業・観光🏭"],
  "第14号 令和8年度広島市駐車場事業特別会計予算": ["予算・決算💴", "交通・水道・インフラ🚌"],
  "第15号 令和8年度広島市開発事業特別会計予算": ["予算・決算💴"],
  "第16号 令和8年度広島市市立病院機構資金貸付特別会計予算": ["予算・決算💴", "医療・健康🏥"],
  "第17号 令和8年度元宇品町財産区特別会計予算": ["予算・決算💴"],
  "第18号 令和8年度高南財産区特別会計予算": ["予算・決算💴"],
  "第19号 令和8年度三入財産区特別会計予算": ["予算・決算💴"],
  "第20号 令和8年度小河内財産区特別会計予算": ["予算・決算💴"],
  "第21号 令和8年度砂谷財産区特別会計予算": ["予算・決算💴"],
  "第22号 令和8年度広島市水道事業会計予算": ["予算・決算💴", "交通・水道・インフラ🚌"],
  "第23号 令和8年度広島市下水道事業会計予算": ["予算・決算💴", "交通・水道・インフラ🚌"],
  "第24号 令和8年度広島市安芸市民病院事業会計予算": ["予算・決算💴", "医療・健康🏥"],
  "第25号 広島市附属機関設置条例の一部改正について": ["行政・議会🏛️"],
  "第26号 広島市行政手続条例の一部改正について": ["行政・議会🏛️", "デジタル🖥️"],
  "第27号 広島市行政手続等における情報通信の技術の利用に関する条例の一部改正について": ["デジタル🖥️", "行政・議会🏛️"],
  "第28号 広島市都市計画関係手数料条例の一部改正について": ["まちづくり・住宅🏗️"],
  "第29号 広島市債権管理条例の制定について": ["予算・決算💴"],
  "第30号 広島平和記念資料館条例の一部改正について": ["平和🕊️"],
  "第31号 広島市印鑑条例の一部改正について": ["行政・議会🏛️"],
  "第32号 広島市運動場条例の一部改正について": ["地域・市民生活🏘️"],
  "第33号 広島市湯の山温泉館条例の一部改正について": ["産業・観光🏭"],
  "第34号 広島市火入れに関する条例の一部改正について": ["防災・安全☔"],
  "第35号 広島市ひとり親家庭等医療費補助条例等の一部改正について": ["医療・健康🏥", "福祉・介護🤝"],
  "第36号 広島市特定教育・保育施設等運営基準条例の一部改正について": ["子育て・教育🏫"],
  "第37号 広島市子ども・子育て支援法に基づく過料に関する条例の一部改正について": ["子育て・教育🏫"],
  "第38号 広島市児童館条例の一部改正について": ["子育て・教育🏫"],
  "第39号 広島市こども医療費補助条例の一部改正について": ["子育て・教育🏫", "医療・健康🏥"],
  "第40号 広島市国民健康保険条例の一部改正について": ["医療・健康🏥"],
  "第41号 広島市保健センター使用料及び手数料条例の一部改正について": ["医療・健康🏥"],
  "第42号 広島市安芸市民病院事業の設置等に関する条例の一部改正について": ["医療・健康🏥"],
  "第43号 広島市安芸市民病院事業使用料及び手数料条例の一部改正について": ["医療・健康🏥"],
  "第44号 広島市自転車等駐車場条例の一部改正について": ["交通・水道・インフラ🚌"],
  "第45号 広島市下水道条例等の一部改正について": ["交通・水道・インフラ🚌"],
  "第46号 建築物における駐車施設の附置等に関する条例の一部改正について": ["まちづくり・住宅🏗️", "交通・水道・インフラ🚌"],
  "第47号 広島市水道給水条例等の一部改正について": ["交通・水道・インフラ🚌"],
  "第48号 住居表示を実施する市街地の区域及び当該区域における住居表示の方法を定めることについて": ["まちづくり・住宅🏗️"],
  "第49号 広島市と庄原市との連携中枢都市圏形成に係る連携協約の締結に関する協議について": ["地域・市民生活🏘️"],
  "第50号 地方独立行政法人広島市立病院機構第4期中期計画の認可について": ["医療・健康🏥"],
  "第51号 広島高速道路公社定款の変更に係る同意について": ["交通・水道・インフラ🚌"],
  "第52号 包括外部監査契約の締結について": ["行政・議会🏛️"],
  "第53号 広島市介護保険条例の一部改正について": ["福祉・介護🤝"],
  "第54号 広島市消防団員等公務災害補償条例の一部改正について": ["防災・安全☔"],
  "第55号 教育長の任命の同意について": ["行政・議会🏛️", "子育て・教育🏫"],
  "第56号 教育委員会委員の任命の同意について": ["行政・議会🏛️", "子育て・教育🏫"],
  "第57号 固定資産評価審査委員会委員の選任の同意について": ["行政・議会🏛️"],
  "諮問第6号 人権擁護委員候補者の推薦について": ["行政・議会🏛️"],
  "意見書案第29号 特別市制度の早期実現を求める意見書案": ["行政・議会🏛️"],
  "決議案第7号 中東地域における人道危機の平和的解決を求める決議案": ["平和🕊️", "地域・市民生活🏘️"],
  "第134号 令和7年度広島市一般会計補正予算（第8号）": ["予算・決算💴"],
  "第135号 令和7年度広島市公債管理特別会計補正予算（第1号）": ["予算・決算💴"],
  "第136号 令和7年度広島市西風新都特別会計補正予算（第2号）": ["予算・決算💴"],
  "第137号 令和7年度広島市後期高齢者医療事業特別会計補正予算（第2号）": ["予算・決算💴", "医療・健康🏥", "福祉・介護🤝"],
  "第138号 令和7年度広島市介護保険事業特別会計補正予算（第2号）": ["予算・決算💴", "福祉・介護🤝"],
  "第139号 令和7年度広島市国民健康保険事業特別会計補正予算（第2号）": ["予算・決算💴", "医療・健康🏥"],
  "第140号 令和7年度広島市中央卸売市場事業特別会計補正予算（第1号）": ["予算・決算💴", "産業・観光🏭"],
  "第141号 令和7年度広島市下水道事業会計補正予算（第2号）": ["予算・決算💴", "交通・水道・インフラ🚌"],
  "第142号 広島市衛生関係手数料条例の一部改正について": ["医療・健康🏥"],
  "第143号 広島市下水道条例の一部改正について": ["交通・水道・インフラ🚌"],
  "第144号 広島市火災予防条例の一部改正について": ["防災・安全☔"],
  "第145号 広島市水道給水条例の一部改正について": ["交通・水道・インフラ🚌"],
  "第146号 公の施設の指定管理者の指定について": ["行政・議会🏛️"],
  "第147号 市道の路線の廃止について": ["交通・水道・インフラ🚌"],
  "第148号 市道の路線の認定について": ["交通・水道・インフラ🚌"],
  "第149号 契約の締結について": ["行政・議会🏛️"],
  "第150号 変更契約の締結について": ["行政・議会🏛️"],
  "第151号 専決処分の承認について": ["行政・議会🏛️"],
  "第58号 令和8年度広島市一般会計補正予算（第1号）": ["予算・決算💴"],
  "第59号 令和8年度広島市安芸市民病院事業会計補正予算（第1号）": ["予算・決算💴", "医療・健康🏥"],
  "第60号 広島市附属機関設置条例の一部改正について": ["行政・議会🏛️"],
  "第61号 広島市吏員退隠料、退職給与金、遺族扶助料及び死亡給与金条例等の一部を改正する条例等の一部改正について": ["行政・議会🏛️"],
  "第62号 広島市市税条例等の一部改正について": ["予算・決算💴"],
  "第63号 市長等の損害賠償責任の一部免責に関する条例の一部改正について": ["行政・議会🏛️"],
  "第64号 広島市印鑑条例の一部改正について": ["行政・議会🏛️"],
  "第65号 広島市運動場条例の一部改正について": ["地域・市民生活🏘️"],
  "第66号 広島市安佐自然体験交流センター条例の一部改正について": ["地域・市民生活🏘️"],
  "第67号 広島市認定こども園設備等基準条例の一部改正について": ["子育て・教育🏫"],
  "第68号 広島市児童福祉施設設備基準等条例の一部改正について": ["子育て・教育🏫", "福祉・介護🤝"],
  "第69号 広島市下水道事業の設置等に関する条例及び広島市水道事業の設置等に関する条例の一部改正について": ["交通・水道・インフラ🚌"],
  "第70号 新たに生じた土地の確認及び当該土地を町の区域に編入することについて": ["まちづくり・住宅🏗️"],
  "第71号 公の施設の指定管理者の指定について": ["行政・議会🏛️"],
  "第72号 公の施設の指定管理者の指定期間の変更について": ["行政・議会🏛️"],
  "第73号 市道の路線の認定について": ["交通・水道・インフラ🚌"],
  "第74号 財産の取得について": ["行政・議会🏛️"],
  "第75号 財産の取得の変更について": ["行政・議会🏛️"],
  "第76号 契約の締結について": ["行政・議会🏛️"],
  "第77号 変更契約の締結について（南工場建替工事）": ["環境・脱炭素🌱"],
  "第78号 変更契約の締結について（祇園小学校校舎増築その他工事（第1期））": ["子育て・教育🏫"],
  "第79号 専決処分の承認について（広島市市税条例等の一部を改正する条例）": ["予算・決算💴"],
  "第80号 専決処分の承認について（広島市国民健康保険条例の一部を改正する条例）": ["医療・健康🏥"],
  "第81号 副市長の選任の同意について": ["行政・議会🏛️"],
  "第82号 農業委員会委員の任命の同意について": ["行政・議会🏛️", "産業・観光🏭"],
  "第83号 監査委員の選任の同意について": ["行政・議会🏛️"],
  "第84号 監査委員の選任の同意について": ["行政・議会🏛️"],
  "意見書案第30号 核兵器禁止条約第1回再検討会議へのオブザーバー参加を求める意見書案": ["平和🕊️"],
  "意見書案第31号 地方財政の充実・強化を求める意見書案": ["予算・決算💴"],
  "意見書案第32号 少人数教育の推進、計画的な教職員定数の改善及び義務教育費国庫負担制度拡充に係る意見書案": ["子育て・教育🏫"],
  "意見書案第33号 皇室の伝統に基づく安定的皇位継承を確保するための法整備の早期実現を求める意見書案": ["行政・議会🏛️"],
  "意見書案第34号 日本国憲法の恒久平和主義を尊重し、憲法改定について十分かつ慎重な議論が尽くされることを求める意見書案": ["平和🕊️"],
  "議員派遣 議員派遣について（大邱広域市への親善訪問（平岡優一議員を派遣））": ["行政・議会🏛️"]
};

export function createBillsTags(
  insertedBills: { id: string; name: string }[],
  insertedTags: { id: string; label: string }[]
): Omit<BillsTagsInsert, "id" | "created_at">[] {
  const tagIdByLabel = new Map(insertedTags.map((t) => [t.label, t.id]));
  const result: Omit<BillsTagsInsert, "id" | "created_at">[] = [];
  for (const bill of insertedBills) {
    for (const label of billTagLabels[bill.name] ?? []) {
      const tagId = tagIdByLabel.get(label);
      if (tagId) {
        result.push({ bill_id: bill.id, tag_id: tagId });
      }
    }
  }
  return result;
}

// 会派見解データ
// faction_stances は「みらい会派の見解コメント」専用の仕組みで、
// 広島市には みらい 会派が無いため見解データは持たない
// （run.ts 側でも mirai 会派が無ければ投入をスキップする）。
// 会派別の賛否内訳はこのテンプレートに保存先テーブルが無いため
// 投入していない。
const factionStancesData: Omit<
  FactionStanceInsert,
  "bill_id" | "faction_id"
>[] = [];

export function createFactionStances(
  insertedBills: { id: string; name: string }[],
  miraiFactionId: string
): FactionStanceInsert[] {
  return factionStancesData.map((stance, index) => ({
    ...stance,
    bill_id: insertedBills[index]?.id || "",
    faction_id: miraiFactionId,
  }));
}

// インタビュー設定を作成（最初の議案用）
export function createInterviewConfig(
  insertedBills: { id: string; name: string }[]
): Omit<InterviewConfigInsert, "id" | "created_at" | "updated_at"> | null {
  void insertedBills;
  // 広島版では AI インタビューを実施しない（features.aiInterview = false）。
  // テンプレート標準のデモ用インタビュー設定・デモ意見を作らないため、
  // 設定は作成しない。
  return null;
}

// インタビュー質問を作成
export function createInterviewQuestions(
  interviewConfigId: string
): Omit<InterviewQuestionInsert, "id" | "created_at" | "updated_at">[] {
  return [
    {
      interview_config_id: interviewConfigId,
      question: "この議案に賛成ですか？反対ですか？",
      follow_up_guide: "ユーザーの立場を明確にしてください。",
      quick_replies: ["賛成", "反対", "どちらでもない"],
      question_order: 1,
    },
    {
      interview_config_id: interviewConfigId,
      question: "その理由を教えてください。",
      follow_up_guide: "具体的な理由を引き出してください。",
      quick_replies: null,
      question_order: 2,
    },
  ];
}

// インタビューセッションを作成（5パターン × 20回 = 100件）
export function createInterviewSessions(
  interviewConfigId: string
): Omit<InterviewSessionInsert, "id" | "created_at" | "updated_at">[] {
  const now = new Date();
  const sessions: Omit<
    InterviewSessionInsert,
    "id" | "created_at" | "updated_at"
  >[] = [];

  // 20回ループして100件作成
  for (let i = 0; i < 20; i++) {
    const baseOffset = i * 86400000 * 3; // 3日ずつずらす

    // パターン1: 完了 + レポートあり（賛成）
    sessions.push({
      interview_config_id: interviewConfigId,
      user_id: `00000000-0000-0000-0000-${String(i * 5 + 1).padStart(12, "0")}`,
      started_at: new Date(
        now.getTime() - baseOffset - 3600000
      ).toISOString(),
      completed_at: new Date(
        now.getTime() - baseOffset - 3000000
      ).toISOString(),
    });

    // パターン2: 完了 + レポートあり（反対）
    sessions.push({
      interview_config_id: interviewConfigId,
      user_id: `00000000-0000-0000-0000-${String(i * 5 + 2).padStart(12, "0")}`,
      started_at: new Date(
        now.getTime() - baseOffset - 7200000
      ).toISOString(),
      completed_at: new Date(
        now.getTime() - baseOffset - 6600000
      ).toISOString(),
    });

    // パターン3: 完了 + レポートあり（中立）
    sessions.push({
      interview_config_id: interviewConfigId,
      user_id: `00000000-0000-0000-0000-${String(i * 5 + 3).padStart(12, "0")}`,
      started_at: new Date(
        now.getTime() - baseOffset - 10800000
      ).toISOString(),
      completed_at: new Date(
        now.getTime() - baseOffset - 10200000
      ).toISOString(),
    });

    // パターン4: 完了したけどレポート未作成
    sessions.push({
      interview_config_id: interviewConfigId,
      user_id: `00000000-0000-0000-0000-${String(i * 5 + 4).padStart(12, "0")}`,
      started_at: new Date(
        now.getTime() - baseOffset - 14400000
      ).toISOString(),
      completed_at: new Date(
        now.getTime() - baseOffset - 13800000
      ).toISOString(),
    });

    // パターン5: 進行中（未完了、レポートなし）
    sessions.push({
      interview_config_id: interviewConfigId,
      user_id: `00000000-0000-0000-0000-${String(i * 5 + 5).padStart(12, "0")}`,
      started_at: new Date(
        now.getTime() - baseOffset - 1800000
      ).toISOString(),
      completed_at: null,
    });
  }

  return sessions;
}

// インタビューメッセージを作成（5パターンをループ）
export function createInterviewMessages(
  sessionIds: string[]
): Omit<InterviewMessageInsert, "id" | "created_at">[] {
  const conversations = [
    // パターン1: 賛成（完了 + レポートあり）
    [
      {
        role: "assistant" as const,
        content: "この議案に賛成ですか？反対ですか？",
      },
      { role: "user" as const, content: "賛成です" },
      {
        role: "assistant" as const,
        content: "その理由を教えてください。",
      },
      {
        role: "user" as const,
        content:
          "なぜなら賛成だからです。市民のためになると思います。",
      },
      {
        role: "assistant" as const,
        content:
          "ありがとうございました。ご意見を承りました。",
      },
    ],
    // パターン2: 反対（完了 + レポートあり）
    [
      {
        role: "assistant" as const,
        content: "この議案に賛成ですか？反対ですか？",
      },
      { role: "user" as const, content: "反対です" },
      {
        role: "assistant" as const,
        content: "その理由を教えてください。",
      },
      {
        role: "user" as const,
        content: "財源が不明確だと思います。",
      },
      {
        role: "assistant" as const,
        content:
          "ありがとうございました。ご意見を承りました。",
      },
    ],
    // パターン3: どちらでもない（完了 + レポートあり）
    [
      {
        role: "assistant" as const,
        content: "この議案に賛成ですか？反対ですか？",
      },
      {
        role: "user" as const,
        content: "どちらでもないです",
      },
      {
        role: "assistant" as const,
        content: "その理由を教えてください。",
      },
      {
        role: "user" as const,
        content: "もっと情報が必要だと思います。",
      },
      {
        role: "assistant" as const,
        content:
          "ありがとうございました。ご意見を承りました。",
      },
    ],
    // パターン4: 完了したけどレポート未作成
    [
      {
        role: "assistant" as const,
        content: "この議案に賛成ですか？反対ですか？",
      },
      { role: "user" as const, content: "賛成です" },
      {
        role: "assistant" as const,
        content: "その理由を教えてください。",
      },
      {
        role: "user" as const,
        content: "良い議案だと思います。",
      },
      {
        role: "assistant" as const,
        content:
          "ありがとうございました。ご意見を承りました。",
      },
    ],
    // パターン5: 進行中（途中で離脱）
    [
      {
        role: "assistant" as const,
        content: "この議案に賛成ですか？反対ですか？",
      },
      {
        role: "user" as const,
        content: "うーん、ちょっと考えさせてください",
      },
    ],
  ];

  const messages: Omit<
    InterviewMessageInsert,
    "id" | "created_at"
  >[] = [];

  sessionIds.forEach((sessionId, sessionIndex) => {
    // 5パターンをループ
    const patternIndex = sessionIndex % 5;
    const conversation = conversations[patternIndex];
    conversation.forEach((msg) => {
      messages.push({
        interview_session_id: sessionId,
        role: msg.role,
        content: msg.content,
      });
    });
  });

  return messages;
}

// インタビューレポートを作成（パターン1,2,3のみ = 5の倍数で0,1,2番目）
export function createInterviewReports(
  sessionIds: string[]
): Omit<
  InterviewReportInsert,
  "id" | "created_at" | "updated_at"
>[] {
  const reportTemplates = [
    {
      stance: "for" as const,
      summary:
        "この議案に賛成。市民のためになると考えている。",
      role: "general_citizen" as const,
      role_title: "一般市民",
      role_description: "議案の内容に賛同する市民",
      opinions: [
        { title: "賛成理由", content: "市民のためになる" },
      ],
    },
    {
      stance: "against" as const,
      summary:
        "財源の確保が不透明であり、将来世代への負担増大が懸念されるため反対の立場をとる。歳出削減や他の財源確保策を十分に検討した上で、持続可能な制度設計を行うべきだと考える。",
      role: "work_related" as const,
      role_title: "会社員",
      role_description: "財政面を懸念する市民",
      opinions: [
        { title: "反対理由", content: "財源が不明確" },
      ],
    },
    {
      stance: "neutral" as const,
      summary:
        "判断するにはより多くの情報が必要と考えている。",
      role: "subject_expert" as const,
      role_title: "専門家",
      role_description: "慎重な判断を求める市民",
      opinions: [
        { title: "態度保留理由", content: "情報不足" },
      ],
    },
  ];

  const reports: Omit<
    InterviewReportInsert,
    "id" | "created_at" | "updated_at"
  >[] = [];

  // パターン1,2,3（5の倍数で0,1,2番目）のみレポートを作成
  sessionIds.forEach((sessionId, index) => {
    const patternIndex = index % 5;
    if (patternIndex < 3) {
      const loopIndex = Math.floor(index / 5);
      reports.push({
        interview_session_id: sessionId,
        ...reportTemplates[patternIndex],
        is_public_by_user: loopIndex < 5, // 最初の5件は公開
        is_public_by_admin: loopIndex < 3, // 最初の3ループ分は管理者承認済み
      });
    }
  });

  return reports;
}

// デモ用の固定ID
export const DEMO_SESSION_ID =
  "00000000-0000-0000-0000-000000000001";
export const DEMO_REPORT_ID =
  "00000000-0000-0000-0000-000000000001";

// 4種類のロールを確認するためのデモ用ID
export const DEMO_SESSION_ID_WORK =
  "00000000-0000-0000-0000-000000000002";
export const DEMO_SESSION_ID_DAILY =
  "00000000-0000-0000-0000-000000000003";
export const DEMO_SESSION_ID_CITIZEN =
  "00000000-0000-0000-0000-000000000004";
export const DEMO_REPORT_ID_WORK =
  "00000000-0000-0000-0000-000000000002";
export const DEMO_REPORT_ID_DAILY =
  "00000000-0000-0000-0000-000000000003";
export const DEMO_REPORT_ID_CITIZEN =
  "00000000-0000-0000-0000-000000000004";

// デモ用のインタビューセッション（公開、固定ID）
export function createDemoSession(
  interviewConfigId: string
): InterviewSessionInsert {
  const now = new Date();
  return {
    id: DEMO_SESSION_ID,
    interview_config_id: interviewConfigId,
    user_id: "00000000-0000-0000-0000-000000000000",
    started_at: new Date(now.getTime() - 3600000).toISOString(),
    completed_at: new Date(now.getTime() - 3000000).toISOString(),
  };
}

// デモ用のインタビューメッセージ
export function createDemoMessages(): Omit<
  InterviewMessageInsert,
  "id" | "created_at"
>[] {
  return [
    {
      interview_session_id: DEMO_SESSION_ID,
      role: "assistant",
      content:
        "こんにちは！本日はインタビューにご協力いただきありがとうございます。\n\n広島市議会で審議されている議案について、市民の皆さまのご意見をお聞かせください。この議案について、どのようにお考えですか？",
    },
    {
      interview_session_id: DEMO_SESSION_ID,
      role: "user",
      content:
        "市政のデジタル化や、ムダの削減を達成して欲しい",
    },
    {
      interview_session_id: DEMO_SESSION_ID,
      role: "assistant",
      content:
        "なるほど。市政のデジタル化を通じて、行政サービスの効率化と市民の利便性向上を期待されているということですね。とても重要な指摘だと思います。\n\n具体的に、広島市のどのような行政手続きや窓口サービスがデジタル化されると良いとお考えですか？",
    },
    {
      interview_session_id: DEMO_SESSION_ID,
      role: "user",
      content:
        "市役所の窓口手続きのオンライン化や、行政文書のデジタル化が進むと市民にとって便利になると期待しています。",
    },
    {
      interview_session_id: DEMO_SESSION_ID,
      role: "assistant",
      content:
        "ありがとうございました。ご意見を承りました。",
    },
  ];
}

// デモ用のインタビューレポート（固定ID）
export function createDemoReport(): InterviewReportInsert {
  return {
    id: DEMO_REPORT_ID,
    interview_session_id: DEMO_SESSION_ID,
    stance: "neutral",
    summary:
      "デジタル化推進による省庁の業務効率化や官僚の働き方改革には期待するが、システム移行時の混乱や中小フォワーダーへの対応コスト増大について懸念も大きい。慎重な段階的導入を求める。",
    role: "subject_expert",
    role_title: "フォワーダー",
    role_description:
      "広島市在住の会社員\n行政手続きの煩雑さを日常的に感じている",
    opinions: [
      {
        title:
          "市政のデジタル化や、ムダの削減を達成して欲しい",
        content:
          "市役所の窓口手続きのオンライン化や、行政文書のデジタル化が進むと市民にとって便利になると期待している。",
      },
    ],
    is_public_by_user: true,
    is_public_by_admin: true,
  };
}

// 追加のデモ用セッション（3種類のロール確認用）
export function createAdditionalDemoSessions(
  interviewConfigId: string
): InterviewSessionInsert[] {
  const now = new Date();
  return [
    {
      id: DEMO_SESSION_ID_WORK,
      interview_config_id: interviewConfigId,
      user_id: "00000000-0000-0000-0000-000000000010",
      started_at: new Date(now.getTime() - 7200000).toISOString(),
      completed_at: new Date(now.getTime() - 6600000).toISOString(),
    },
    {
      id: DEMO_SESSION_ID_DAILY,
      interview_config_id: interviewConfigId,
      user_id: "00000000-0000-0000-0000-000000000011",
      started_at: new Date(now.getTime() - 10800000).toISOString(),
      completed_at: new Date(now.getTime() - 10200000).toISOString(),
    },
    {
      id: DEMO_SESSION_ID_CITIZEN,
      interview_config_id: interviewConfigId,
      user_id: "00000000-0000-0000-0000-000000000012",
      started_at: new Date(now.getTime() - 14400000).toISOString(),
      completed_at: new Date(now.getTime() - 10200000).toISOString(),
    },
  ];
}

// 追加のデモ用メッセージ（3種類のロール確認用）
export function createAdditionalDemoMessages(): Omit<
  InterviewMessageInsert,
  "id" | "created_at"
>[] {
  return [
    // work_related セッション用
    {
      interview_session_id: DEMO_SESSION_ID_WORK,
      role: "assistant",
      content:
        "こんにちは！本日はインタビューにご協力いただきありがとうございます。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_WORK,
      role: "user",
      content:
        "子どもの医療費負担が大きいので、この議案には賛成です。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_WORK,
      role: "assistant",
      content:
        "子育て世帯としてのお立場からのご意見ですね。具体的にどのような影響がありますか？",
    },
    {
      interview_session_id: DEMO_SESSION_ID_WORK,
      role: "user",
      content:
        "共働きで子ども2人を育てていますが、医療費の自己負担が家計を圧迫しています。助成拡充で少しでも負担が減れば助かります。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_WORK,
      role: "assistant",
      content:
        "ありがとうございました。ご意見を承りました。",
    },
    // daily_life_affected セッション用
    {
      interview_session_id: DEMO_SESSION_ID_DAILY,
      role: "assistant",
      content:
        "こんにちは！本日はインタビューにご協力いただきありがとうございます。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_DAILY,
      role: "user",
      content:
        "子どもが小さいので、医療費の負担が軽くなるのは嬉しいです。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_DAILY,
      role: "assistant",
      content:
        "生活への影響が大きいとのことですね。どのような場面で医療費の負担を感じますか？",
    },
    {
      interview_session_id: DEMO_SESSION_ID_DAILY,
      role: "user",
      content:
        "風邪や怪我で小児科にかかることが多く、月に何回も通院することがあります。自己負担が積み重なると大変です。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_DAILY,
      role: "assistant",
      content:
        "ありがとうございました。ご意見を承りました。",
    },
    // general_citizen セッション用
    {
      interview_session_id: DEMO_SESSION_ID_CITIZEN,
      role: "assistant",
      content:
        "こんにちは！本日はインタビューにご協力いただきありがとうございます。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_CITIZEN,
      role: "user",
      content:
        "財源が気になりますが、子育て支援として医療費助成は必要だと思います。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_CITIZEN,
      role: "assistant",
      content:
        "財源と子育て支援のバランスを考えていらっしゃるのですね。どのような点が気になりますか？",
    },
    {
      interview_session_id: DEMO_SESSION_ID_CITIZEN,
      role: "user",
      content:
        "他の行政サービスとのバランスも考えつつ、子育て世帯への支援として医療費助成は拡充すべきだと思います。",
    },
    {
      interview_session_id: DEMO_SESSION_ID_CITIZEN,
      role: "assistant",
      content:
        "ありがとうございました。ご意見を承りました。",
    },
  ];
}

// 追加のデモ用レポート（3種類のロール確認用）
export function createAdditionalDemoReports(): InterviewReportInsert[] {
  return [
    {
      id: DEMO_REPORT_ID_WORK,
      interview_session_id: DEMO_SESSION_ID_WORK,
      stance: "for",
      summary:
        "子育て世帯として医療費負担軽減のため賛成",
      role: "work_related",
      role_title: "運送会社経営者",
      role_description:
        "広島市在住の共働き世帯\n子ども2人\n医療費の負担を日常的に感じている",
      opinions: [
        {
          title: "子どもの医療費負担が大きい",
          content:
            "共働きで子ども2人を育てているが、医療費の自己負担が家計を圧迫している。助成拡充で負担が減れば助かる。",
        },
      ],
      is_public_by_user: true,
      is_public_by_admin: true,
    },
    {
      id: DEMO_REPORT_ID_DAILY,
      interview_session_id: DEMO_SESSION_ID_DAILY,
      stance: "for",
      summary:
        "子育て中の保護者として医療費負担軽減を期待",
      role: "daily_life_affected",
      role_title: "主婦",
      role_description:
        "広島市在住の主婦\n小さい子ども2人の子育て中\n医療費の自己負担を日常的に感じている",
      opinions: [
        {
          title: "子どもの医療費負担が大きい",
          content:
            "風邪や怪我で小児科にかかることが多く、月に何回も通院する。自己負担が積み重なると家計に影響が大きい。",
        },
      ],
      is_public_by_user: true,
      is_public_by_admin: true,
    },
    {
      id: DEMO_REPORT_ID_CITIZEN,
      interview_session_id: DEMO_SESSION_ID_CITIZEN,
      stance: "neutral",
      summary:
        "財源と子育て支援のバランスを考慮して判断",
      role: "general_citizen",
      role_title: "会社員",
      role_description:
        "広島市在住の会社員\n子育て支援に関心あり\n市の財政にも関心がある",
      opinions: [
        {
          title: "財源と子育て支援のバランス",
          content:
            "他の行政サービスとのバランスも考えつつ、子育て世帯への支援として医療費助成は拡充すべきと考える。",
        },
      ],
      is_public_by_user: true,
      is_public_by_admin: true,
    },
  ];
}
