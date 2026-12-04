/**
 * 議事録ベースのアーカイブ（一般質問）の広島市議会シードデータ
 *
 * 一般質問は質問者38人（延べ）・項目158件を収録しています。
 * 答弁のポイントは質問者単位でしか確認できておらず、このスキーマには
 * 質問者単位の答弁を入れる欄が無いため、項目ごとの answer_summary への
 * 割り当てはしていません（推測で割り当てると捏造になるため）。
 * 論点（158件分を作成済み）は topics の項目に欄が無いため未収録です。
 * 委員会会議・市長記者会見は、構造化された検証済みデータが無いため
 * 空です（データを創作して埋めることはしません）。
 */

import type { Database } from "@mirai-gikai/supabase";

type GeneralQuestionInsert =
  Database["public"]["Tables"]["general_questions"]["Insert"];
type CommitteeMeetingInsert =
  Database["public"]["Tables"]["committee_meetings"]["Insert"];
type CommitteeMeetingTopicInsert =
  Database["public"]["Tables"]["committee_meeting_topics"]["Insert"];
type PressConferenceInsert =
  Database["public"]["Tables"]["press_conferences"]["Insert"];
type PressConferenceItemInsert =
  Database["public"]["Tables"]["press_conference_items"]["Insert"];
type PressConferenceTurnInsert =
  Database["public"]["Tables"]["press_conference_turns"]["Insert"];

// ============================================================
// 一般質問
// ============================================================

/**
 * @param sessionIds data.ts の councilSessions の順
 *   （[0]=令和8年第4回, [1]=令和8年第3回, [2]=令和8年第2回）で挿入した ID
 *
 * session_day は第4回のみ日別（9月9日=1, 10日=2, 11日=3）が
 * 確認できているため値を入れ、第2回・第3回は指定しません
 * （DB のデフォルト値が入ります。日を推測で割り振ることはしません）。
 * topics の title は正式な発言項目、question_summary は
 * 静的ページ収録の平易な見出しです。answer_summary は入れません
 * （答弁は質問者単位の記録しかなく、項目への割り当ては未確認のため）。
 */
export function createGeneralQuestions(
  sessionIds: string[]
): GeneralQuestionInsert[] {
  if (sessionIds.length < 3) {
    throw new Error("council sessions が3件必要です");
  }

  return [
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "母谷 龍典",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 46,
      question_order: 1,
      topics: [
  {
    "title": "広島のまちづくり",
    "question_summary": "広島のまちづくり"
  },
  {
    "title": "アストラムラインの延伸",
    "question_summary": "アストラムラインの延伸"
  },
  {
    "title": "こども医療費",
    "question_summary": "こどもの医療費について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "石田 祥子",
      questioner_party: "公明党",
      questioner_number: 50,
      question_order: 2,
      topics: [
  {
    "title": "NPT再検討会議及び核兵器禁止条約再検討会議",
    "question_summary": "NPT再検討会議と核兵器禁止条約の再検討会議について"
  },
  {
    "title": "女性のデジタル人材の育成",
    "question_summary": "女性のデジタル人材育成"
  },
  {
    "title": "インクルーシブな公園の整備",
    "question_summary": "インクルーシブな公園の整備"
  },
  {
    "title": "公共施設のトイレにおける洋式化やバリアフリー対応",
    "question_summary": "公共施設トイレの洋式化・バリアフリー化"
  },
  {
    "title": "広島市植物公園について",
    "question_summary": "広島市植物公園について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "山内 正晃",
      questioner_party: "市民連合・市民の声",
      questioner_number: 39,
      question_order: 3,
      topics: [
  {
    "title": "水道事業",
    "question_summary": "水道事業について"
  },
  {
    "title": "中小企業支援",
    "question_summary": "中小企業への支援"
  },
  {
    "title": "高陽周辺地区のまちづくり",
    "question_summary": "高陽周辺地区のまちづくり"
  },
  {
    "title": "本市の人材採用",
    "question_summary": "市の人材採用"
  },
  {
    "title": "平和行政の推進",
    "question_summary": "平和行政の推進"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "中村 孝江",
      questioner_party: "日本共産党",
      questioner_number: 35,
      question_order: 4,
      topics: [
  {
    "title": "平和行政",
    "question_summary": "平和の取組について"
  },
  {
    "title": "ジェンダー視点のまちづくり",
    "question_summary": "男女の視点を入れたまちづくり"
  },
  {
    "title": "地方自治体の役割",
    "question_summary": "地方自治体の役割について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "定野 和広",
      questioner_party: "ひろしま清風会",
      questioner_number: 23,
      question_order: 5,
      topics: [
  {
    "title": "西広島バイパス都心部延伸事業",
    "question_summary": "西広島バイパスを都心へのばす事業"
  },
  {
    "title": "屋外広告物に係る防火安全対策と適正な管理",
    "question_summary": "屋外広告物の防火安全対策と適正な管理"
  },
  {
    "title": "救急車の適正な利用",
    "question_summary": "救急車の適正利用"
  },
  {
    "title": "部活動の地域展開",
    "question_summary": "部活動の地域展開"
  },
  {
    "title": "夜間中学校",
    "question_summary": "夜間中学校について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "大田 智弘",
      questioner_party: "広島維新の会",
      questioner_number: 14,
      question_order: 6,
      topics: [
  {
    "title": "真のコンパクトシティの実現に向けて",
    "question_summary": "真のコンパクトシティの実現"
  },
  {
    "title": "市営基町アパート",
    "question_summary": "市営基町アパートについて"
  },
  {
    "title": "商店街・中小企業の活性化",
    "question_summary": "商店街・中小企業の活性化"
  },
  {
    "title": "ひきこもり支援",
    "question_summary": "ひきこもりへの支援"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "元田 賢治",
      questioner_party: "新政クラブ",
      questioner_number: 11,
      question_order: 7,
      topics: [
  {
    "title": "成年年齢の引き下げに伴う消費者保護",
    "question_summary": "成年年齢の引下げに伴う消費者保護"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "木村 唯",
      questioner_party: "新風クラブ",
      questioner_number: 17,
      question_order: 8,
      topics: [
  {
    "title": "教員の再任用制度の活用と課題",
    "question_summary": "教員の再任用制度の活用と課題"
  },
  {
    "title": "海外資本による土地取得への対応",
    "question_summary": "海外資本による土地取得への対応"
  },
  {
    "title": "空き家対策と解体後の固定資産税負担の課題",
    "question_summary": "空き家対策と、取り壊した後の固定資産税の負担"
  },
  {
    "title": "介護の質向上に向けた評価スケールの研究及び広島発介護DX推進",
    "question_summary": "介護の質向上に向けた評価の研究と広島発の介護DX"
  },
  {
    "title": "発達障害のあるこどもとその保護者への支援体制の充実",
    "question_summary": "発達障害のある子どもと保護者への支援の充実"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "沖本 高博",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 10,
      question_order: 9,
      topics: [
  {
    "title": "エキキタ地区および周辺のまちづくり",
    "question_summary": "エキキタ地区と周辺のまちづくり"
  },
  {
    "title": "市有資産の有効活用",
    "question_summary": "市有資産の有効活用"
  },
  {
    "title": "カキの大量斃（へい）死の問題",
    "question_summary": "カキの大量へい死問題"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "川本 和弘",
      questioner_party: "公明党",
      questioner_number: 29,
      question_order: 10,
      topics: [
  {
    "title": "手話言語の普及と拡充",
    "question_summary": "手話言語の普及"
  },
  {
    "title": "善當寺地区の開発",
    "question_summary": "善當寺地区の開発について"
  },
  {
    "title": "ファミリープール",
    "question_summary": "ファミリープールについて"
  },
  {
    "title": "通級指導教室の拡充",
    "question_summary": "通級指導教室の拡充"
  },
  {
    "title": "安全・安心の学校づくり",
    "question_summary": "安全・安心な学校づくり"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "若林 新三",
      questioner_party: "市民連合・市民の声",
      questioner_number: 37,
      question_order: 11,
      topics: [
  {
    "title": "カスタマーハラスメント対策の推進",
    "question_summary": "カスタマーハラスメント対策"
  },
  {
    "title": "モビリーデイズの推進",
    "question_summary": "モビリーデイズの推進"
  },
  {
    "title": "電子メディアとこどもたちとの健全な関係づくり",
    "question_summary": "電子メディアと子どもたちとの健全な関係づくり"
  },
  {
    "title": "官民連携によるリユースの取組",
    "question_summary": "官民連携によるリユースの取組"
  },
  {
    "title": "路面電車の電停統合とバリアフリー化の推進",
    "question_summary": "路面電車の電停統合とバリアフリー化"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[2],
      question_type: "general",
      questioner_name: "椋木 太一",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 30,
      question_order: 12,
      topics: [
  {
    "title": "「特別市」制度",
    "question_summary": "「特別市」制度について"
  },
  {
    "title": "“勝手踏切”",
    "question_summary": "線路を勝手に渡る「勝手踏切」について"
  },
  {
    "title": "原爆ドームの世界遺産登録30周年",
    "question_summary": "原爆ドームの世界遺産登録30周年"
  },
  {
    "title": "広島競輪場",
    "question_summary": "広島競輪場について"
  },
  {
    "title": "「特性」の早期発見の重要性",
    "question_summary": "「特性」の早期発見の重要性"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "山田 春男",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 18,
      question_order: 1,
      topics: [
  {
    "title": "広島の明るい未来を実現するためのまちづくり",
    "question_summary": "広島の明るい未来を実現するためのまちづくり"
  },
  {
    "title": "乗合タクシーの導入・普及にむけて",
    "question_summary": "乗合タクシーを広めること"
  },
  {
    "title": "こどもの人権擁護の取組",
    "question_summary": "子どもの人権を守る取組"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "田中 勝",
      questioner_party: "公明党",
      questioner_number: 24,
      question_order: 2,
      topics: [
  {
    "title": "被爆100年を見据えた平和記念資料館の拡充検討等",
    "question_summary": "被爆100年を見すえた平和記念資料館を広げる検討"
  },
  {
    "title": "平和の取組における折り鶴体験スペースの設置等",
    "question_summary": "平和の取組で、折り鶴を体験できる場所を作ること"
  },
  {
    "title": "防災教育の強化と地域の防災力向上等",
    "question_summary": "防災教育を強くすることと、地域の防災力を上げること"
  },
  {
    "title": "ひきこもりに関する支援等",
    "question_summary": "ひきこもりへの支援"
  },
  {
    "title": "読書活動の充実と中学生ビブリオバトル",
    "question_summary": "読書活動を充実させることと、中学生のビブリオバトル"
  },
  {
    "title": "新中央市場整備",
    "question_summary": "新しい中央市場の整備"
  },
  {
    "title": "広島駅新幹線口広場",
    "question_summary": "広島駅新幹線口の広場について"
  },
  {
    "title": "西区スポーツセンターにおけるトレーニング室の設置",
    "question_summary": "西区スポーツセンターにトレーニング室を作ること"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "丸山 幸一郎",
      questioner_party: "市民連合・市民の声",
      questioner_number: 33,
      question_order: 3,
      topics: [
  {
    "title": "不登校対策",
    "question_summary": "学校に行けない子への対策"
  },
  {
    "title": "いじめ対策（寝屋川モデル）",
    "question_summary": "いじめ対策（寝屋川市のやり方を参考に）"
  },
  {
    "title": "路線再編に関する新たな運賃施策",
    "question_summary": "バス路線の見直しに合わせた新しい運賃の仕組み"
  },
  {
    "title": "車による避難場所",
    "question_summary": "車による避難場所について"
  },
  {
    "title": "アピアランスケア",
    "question_summary": "アピアランスケア"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "中原 洋美",
      questioner_party: "日本共産党",
      questioner_number: 12,
      question_order: 4,
      topics: [
  {
    "title": "被爆地ヒロシマの出番の時",
    "question_summary": "被爆地ヒロシマの出番について"
  },
  {
    "title": "市長の資質",
    "question_summary": "市長の資質について"
  },
  {
    "title": "憲法を暮らしに生かす自治体の役割",
    "question_summary": "憲法を暮らしに生かす自治体の役割"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "桑田 恭子",
      questioner_party: "ひろしま清風会",
      questioner_number: 47,
      question_order: 5,
      topics: [
  {
    "title": "広島市の財政状況",
    "question_summary": "広島市の財政状況"
  },
  {
    "title": "広島市プレミアム付商品券",
    "question_summary": "プレミアム付商品券について"
  },
  {
    "title": "人口減少社会への対応",
    "question_summary": "人口が減る社会への対応"
  },
  {
    "title": "学校の少子化",
    "question_summary": "学校の少子化について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "森野 貴雅",
      questioner_party: "新政クラブ",
      questioner_number: 49,
      question_order: 6,
      topics: [
  {
    "title": "統治機構",
    "question_summary": "統治機構について"
  },
  {
    "title": "日本版DBS",
    "question_summary": "子どもを守る「日本版DBS」について"
  },
  {
    "title": "林野火災注意報・警報の影響",
    "question_summary": "林野火災の注意報・警報の影響"
  },
  {
    "title": "乗合タクシーへのGTFS導入",
    "question_summary": "乗合タクシーにデータの仕組み（GTFS）を入れること"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "大田 智弘",
      questioner_party: "広島維新の会",
      questioner_number: 14,
      question_order: 7,
      topics: [
  {
    "title": "広島市プレミアム付商品券発行事業",
    "question_summary": "プレミアム付商品券の事業について"
  },
  {
    "title": "熊本地震の教訓と本市の危機管理",
    "question_summary": "熊本地震の教訓と、市の危機管理"
  },
  {
    "title": "核兵器禁止条約再検討会議",
    "question_summary": "核兵器禁止条約の再検討会議について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "吉田 いつこ",
      questioner_party: "無党派クラブ",
      questioner_number: 45,
      question_order: 8,
      topics: [
  {
    "title": "教員による児童生徒への性暴力事案",
    "question_summary": "教員による児童生徒への性暴力の問題"
  },
  {
    "title": "外国にルーツを持つ子どもたちへの支援",
    "question_summary": "外国にルーツを持つ子どもたちへの支援"
  },
  {
    "title": "地域包括ケア",
    "question_summary": "地域で支える介護・医療（地域包括ケア）"
  },
  {
    "title": "医療的ケア児への保育園・学校などにおける支援",
    "question_summary": "医療的ケアが必要な子への、保育園や学校での支援"
  },
  {
    "title": "広島市立中央図書館",
    "question_summary": "広島市立中央図書館について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "川口 茂博",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 42,
      question_order: 9,
      topics: [
  {
    "title": "災害復興と安芸区のまちづくり",
    "question_summary": "災害からの復興と安芸区のまちづくり"
  },
  {
    "title": "新中央市場",
    "question_summary": "新しい中央市場について"
  },
  {
    "title": "広島市プレミアム付商品券",
    "question_summary": "プレミアム付商品券について"
  },
  {
    "title": "平和教育と平和記念資料館",
    "question_summary": "平和教育と平和記念資料館"
  },
  {
    "title": "牡蠣のへい死",
    "question_summary": "牡蠣のへい死問題"
  },
  {
    "title": "望まない受動喫煙の防止に向けた取組",
    "question_summary": "望まない受動喫煙を防ぐ取組"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "川村 真治",
      questioner_party: "公明党",
      questioner_number: 9,
      question_order: 10,
      topics: [
  {
    "title": "物価高騰対策",
    "question_summary": "物価高への対策"
  },
  {
    "title": "新公会計制度",
    "question_summary": "新しい公会計制度について"
  },
  {
    "title": "人口減少社会の新たな動向",
    "question_summary": "人口が減る社会の新しい動き"
  },
  {
    "title": "COPD（慢性閉塞性肺疾患）の重症化予防",
    "question_summary": "COPD（肺の病気）を重くしないための予防"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "松本 拓也",
      questioner_party: "市民連合・市民の声",
      questioner_number: 44,
      question_order: 11,
      topics: [
  {
    "title": "部活動の遠征等における安全確保",
    "question_summary": "部活動の遠征などのときの安全を守ること"
  },
  {
    "title": "デジタルデバイスへの向き合い方",
    "question_summary": "デジタルデバイスへの向き合い方"
  },
  {
    "title": "自転車都市づくり",
    "question_summary": "自転車が走りやすいまちづくり"
  },
  {
    "title": "公園内のスポーツ施設の利用",
    "question_summary": "公園の中のスポーツ施設の利用"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "藤本 聡志",
      questioner_party: "日本共産党",
      questioner_number: 51,
      question_order: 12,
      topics: [
  {
    "title": "広島市プレミアム付商品券発行事業",
    "question_summary": "プレミアム付商品券の事業について"
  },
  {
    "title": "ホルムズ海峡封鎖に伴うナフサ不足と市民生活・市内事業者への影響",
    "question_summary": "ホルムズ海峡の問題によるナフサ不足と、市民生活や市内の事業者への影響"
  },
  {
    "title": "上安産廃問題とPFAS対策",
    "question_summary": "産業廃棄物の問題と、PFAS（有害な化学物質）への対策"
  },
  {
    "title": "訪問介護事業と健康保険法の改定",
    "question_summary": "訪問介護の事業と健康保険法の改定"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[1],
      question_type: "general",
      questioner_name: "水野 考",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 31,
      question_order: 13,
      topics: [
  {
    "title": "AI電話",
    "question_summary": "AI電話について"
  },
  {
    "title": "広島アジア競技大会のレガシーの継承と多文化共生の推進",
    "question_summary": "広島アジア競技大会のレガシーを引き継ぐことと、多文化共生を進めること"
  },
  {
    "title": "こどもの遊び場",
    "question_summary": "子どもの遊び場について"
  },
  {
    "title": "現場の力を最大化する教育委員会と学校の関わり方",
    "question_summary": "教育委員会と学校が、現場の力を最大にする関わり方"
  },
  {
    "title": "広島市立大学",
    "question_summary": "広島市立大学について"
  },
  {
    "title": "祇園・西原・山本地区の道路整備計画",
    "question_summary": "祇園・西原・山本地区の道路整備の計画"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "沖本 高博",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 10,
      session_day: 1,
      question_order: 1,
      topics: [
  {
    "title": "広島市プレミアム付商品券発行事業の現状認識と今後の対応について",
    "question_summary": "プレミアム付商品券事業の現状と今後の対応"
  },
  {
    "title": "広島広域都市圏地域共通ポイント「としポ」の利用促進とサービス拡充について",
    "question_summary": "地域共通ポイント「としポ」の利用促進"
  },
  {
    "title": "契約について（地元企業の官公需の受注機会拡大／総合評価落札方式の適用拡大に向けた取組み）",
    "question_summary": "地元企業の受注機会の拡大"
  },
  {
    "title": "新アリーナ建設を見据えたエキキタ地区周辺のまちづくりの展望について",
    "question_summary": "新アリーナ建設を見据えたエキキタ地区周辺のまちづくり"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "幸城 麗子",
      questioner_party: "公明党",
      questioner_number: 15,
      session_day: 1,
      question_order: 2,
      topics: [
  {
    "title": "次代を担う若者に対する平和の取組について",
    "question_summary": "次代を担う若者への平和の取組"
  },
  {
    "title": "健康寿命延伸に向けた取組について（慢性腎臓病（CKD）重症化予防対策／高齢者肺炎球菌ワクチン定期接種）",
    "question_summary": "健康寿命の延伸に向けた取組（慢性腎臓病の重症化予防／高齢者肺炎球菌ワクチン）"
  },
  {
    "title": "認知症支援について",
    "question_summary": "認知症の人への支援について"
  },
  {
    "title": "比治山スカイウォークについて",
    "question_summary": "比治山スカイウォークの現状"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "有田 優子",
      questioner_party: "市民連合・市民の声",
      questioner_number: 16,
      session_day: 1,
      question_order: 3,
      topics: [
  {
    "title": "平和へのとりくみについて（平和首長会議の加盟拡大／被爆体験伝承者等派遣事業）",
    "question_summary": "平和への取組（平和首長会議の加盟拡大／被爆体験伝承者の派遣）"
  },
  {
    "title": "黄金山の防空壕跡地について",
    "question_summary": "黄金山にある防空壕の跡について"
  },
  {
    "title": "県立広島病院について",
    "question_summary": "県立広島病院の現状"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "中村 孝江",
      questioner_party: "日本共産党",
      questioner_number: 35,
      session_day: 1,
      question_order: 4,
      topics: [
  {
    "title": "災害対策について",
    "question_summary": "災害への備えについて"
  },
  {
    "title": "公共施設の整備について",
    "question_summary": "公共施設の整備"
  },
  {
    "title": "被爆81年を迎えた広島市の平和行政について（平和記念式典／パールハーバー国立記念施設と広島平和記念公園の姉妹公園協定／平和教育）",
    "question_summary": "被爆81年の広島市の平和の取組（平和記念式典／姉妹公園の約束／平和教育）"
  },
  {
    "title": "地域経済と市民生活を守る取り組みについて",
    "question_summary": "地域経済と市民生活を守る取組"
  },
  {
    "title": "生活保護費の追加給付について",
    "question_summary": "生活保護費の追加給付"
  },
  {
    "title": "広島市プレミアム付商品券について",
    "question_summary": "プレミアム付商品券について"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "森畠 秀治",
      questioner_party: "ひろしま清風会",
      questioner_number: 7,
      session_day: 1,
      question_order: 5,
      topics: [
  {
    "title": "住み続けたいと思えるまちづくりについて",
    "question_summary": "住み続けたいと思えるまちづくり"
  },
  {
    "title": "有害鳥獣対策について",
    "question_summary": "有害鳥獣対策"
  },
  {
    "title": "高齢者の終活支援について",
    "question_summary": "高齢者の終活支援"
  },
  {
    "title": "猛暑時における児童生徒の登下校の安全確保について",
    "question_summary": "猛暑時の登下校における安全確保"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "福田 心平",
      questioner_party: "広島維新の会",
      questioner_number: 25,
      session_day: 2,
      question_order: 1,
      topics: [
  {
    "title": "防災について",
    "question_summary": "災害への備えについて"
  },
  {
    "title": "離婚後の共同親権制度の施行に伴う本市の対応について",
    "question_summary": "離婚後の共同親権制度への市の対応"
  },
  {
    "title": "放課後児童クラブにおける発達特性のある子どもへの支援について",
    "question_summary": "放課後児童クラブで、発達に特性のある子への支援"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "平野 太祐",
      questioner_party: "新政クラブ",
      questioner_number: 22,
      session_day: 2,
      question_order: 2,
      topics: [
  {
    "title": "音楽について",
    "question_summary": "音楽の取組について"
  },
  {
    "title": "公共工事の入札について",
    "question_summary": "公共工事の入札制度"
  },
  {
    "title": "スポーツ施設について",
    "question_summary": "スポーツ施設の現状"
  },
  {
    "title": "乗合バス事業の共同運営システムの構築について",
    "question_summary": "乗合バス事業の共同運営システムの構築"
  },
  {
    "title": "道路の整備について",
    "question_summary": "道路の整備"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "亀井 一夫",
      questioner_party: "至誠会",
      questioner_number: 32,
      session_day: 2,
      question_order: 3,
      topics: [
  {
    "title": "ひろしま西風新都について（広島高速道路公社料金等調査会／市街化調整区域／公図DX化／所有者不明家屋及び土地）",
    "question_summary": "西風新都について（高速道路の料金の調査会／市街化調整区域／地図のデジタル化／持ち主が分からない家や土地）"
  },
  {
    "title": "スクラップヤードについて（許可制に向けた状況把握）",
    "question_summary": "スクラップ置き場について（許可制に向けた現状の把握）"
  },
  {
    "title": "違法建築物及び既存不適格建築物について（現状と対応／対策）",
    "question_summary": "違法建築物・既存不適格建築物について（現状と対応／対策）"
  },
  {
    "title": "生活保護について（生活保護受給者への対応／不正受給の現状と対策）",
    "question_summary": "生活保護について（受ける人への対応／不正受給の現状と対策）"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "石川 さおり",
      questioner_party: "鈴蘭会",
      questioner_number: 34,
      session_day: 2,
      question_order: 4,
      topics: [
  {
    "title": "子育てしやすい広島市の実現について",
    "question_summary": "子育てしやすい広島市の実現"
  },
  {
    "title": "障がいのあるこどもの成長段階に応じた環境整備について",
    "question_summary": "障がいのある子どもの成長段階に応じた環境整備"
  },
  {
    "title": "金融経済教育の推進について",
    "question_summary": "金融経済教育の推進"
  },
  {
    "title": "指定地域共同活動団体制度の活用促進について",
    "question_summary": "指定地域共同活動団体制度の活用促進"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "豊島 永子",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 26,
      session_day: 2,
      question_order: 5,
      topics: [
  {
    "title": "子育て支援について（不登校児童生徒の支援の充実／学校給食を利用できない児童の支援）",
    "question_summary": "子育て支援（学校に行けない子への支援／給食を利用できない子への支援）"
  },
  {
    "title": "介護事業者のBCPの実効性向上について",
    "question_summary": "介護事業者の事業継続計画（BCP）の実効性向上"
  },
  {
    "title": "緊急避難時における「感震式自動開錠鍵ボックス」の設置について",
    "question_summary": "緊急避難時における感震式自動開錠鍵ボックスの設置"
  },
  {
    "title": "商工センター地区のまちづくりについて",
    "question_summary": "商工センター地区のまちづくり"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "石田 祥子",
      questioner_party: "公明党",
      questioner_number: 50,
      session_day: 3,
      question_order: 1,
      topics: [
  {
    "title": "5歳児健診について",
    "question_summary": "5歳児健診について"
  },
  {
    "title": "高齢者の健康づくりと社会参加について（オーラルフレイル・低栄養対策／高齢者の排尿支援／シニアディスコを活用した「通いの場」の創出）",
    "question_summary": "高齢者の健康づくりと社会参加（オーラルフレイル・低栄養対策／排尿支援／シニアディスコを活用した通いの場づくり）"
  },
  {
    "title": "救助実施市の指定と配慮が必要な方の避難について",
    "question_summary": "救助実施市の指定と要配慮者の避難"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "山本 昌宏",
      questioner_party: "市民連合・市民の声",
      questioner_number: 21,
      session_day: 3,
      question_order: 2,
      topics: [
  {
    "title": "夏休み期間中のこどもの居場所づくりについて",
    "question_summary": "夏休み期間中の子どもの居場所づくり"
  },
  {
    "title": "国際会議の誘致について",
    "question_summary": "国際会議の誘致"
  },
  {
    "title": "都市の質を高めるまちづくりについて",
    "question_summary": "まちの質を高めるまちづくり"
  }
],
      publish_status: "published",
    },
    {
      council_session_id: sessionIds[0],
      question_type: "general",
      questioner_name: "西佐古 晋平",
      questioner_party: "自由民主党・市民クラブ",
      questioner_number: 43,
      session_day: 3,
      question_order: 3,
      topics: [
  {
    "title": "こども・若者が楽しみ、滞在したくなるまちづくりについて",
    "question_summary": "子ども・若者が楽しみ、滞在したくなるまちづくり"
  },
  {
    "title": "公立高校のあり方について",
    "question_summary": "公立高校はどうあるべきか"
  },
  {
    "title": "広島市の平和行政等について（平和記念式典／平和発信／平和記念資料館／戦後の食文化）",
    "question_summary": "広島市の平和の取組など（平和記念式典／平和の発信／平和記念資料館／戦後の食文化）"
  }
],
      publish_status: "published",
    },
  ];
}

// ============================================================
// 委員会議事録
// ============================================================

// 広島市版では委員会会議の構造化された検証済みデータが無いため空。
// （市は委員会会議録を会議録検索に未掲載。内容を創作して埋めない。）
export const committeeMeetings: CommitteeMeetingInsert[] = [];

/**
 * 委員会の committee_id を名前で埋める（data.ts の committees を挿入した結果を渡す）
 */
export function withCommitteeIds(
  meetings: CommitteeMeetingInsert[],
  insertedCommittees: { id: string; name: string }[]
): CommitteeMeetingInsert[] {
  const idByName = new Map(insertedCommittees.map((c) => [c.name, c.id]));
  return meetings.map((m) => ({
    ...m,
    committee_id: idByName.get(m.committee_name) ?? null,
  }));
}

/**
 * @param meetingIds committeeMeetings の順で挿入した ID
 * 広島市版では委員会会議データが無いため、常に空を返す。
 */
export function createCommitteeMeetingTopics(
  meetingIds: string[]
): CommitteeMeetingTopicInsert[] {
  void meetingIds;
  return [];
}

// ============================================================
// 首長の記者会見
// ============================================================

// 広島市版では記者会見の構造化された検証済みデータが無いため空。
export const pressConferences: PressConferenceInsert[] = [];

type ItemSeed = Omit<PressConferenceItemInsert, "press_conference_id"> & {
  turns: Omit<PressConferenceTurnInsert, "press_conference_item_id">[];
};

/**
 * pressConferences の順で挿入した ID ごとの発表・質疑（発言つき）
 * 広島市版では記者会見データが無いため、常に空を返す。
 */
export function createPressConferenceItems(
  conferenceIds: string[]
): { pressConferenceId: string; items: ItemSeed[] }[] {
  void conferenceIds;
  return [];
}
