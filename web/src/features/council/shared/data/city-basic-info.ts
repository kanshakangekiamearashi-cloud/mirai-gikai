/**
 * 東広島市の基本情報（AIチャット用ダイジェスト冒頭の「市の基本情報」
 * セクションの典拠）。すべて東広島市公式サイトで 2026-11-30 に確認した値。
 * 人口・現員・予算・政務活動費のように変わりやすい値は、基準日・年度を
 * 必ず併記する（各ラベルに含めてある）。値を見直したら確認日も更新すること。
 *
 * 市長:
 *   東広島市公式サイト「市長のプロフィール」（市長の部屋）
 *   https://www.city.higashihiroshima.lg.jp/1/3/3521.html
 *   氏名は同ページの表記どおり「髙垣 廣德」で、ふりがなは
 *   「たかがき ひろのり」。市の文書・ページでは「髙垣廣徳」
 *   「高垣 広徳」とも表記される。期数は同ページの略歴に
 *   「平成30年2月 東広島市長就任」「令和8年2月 東広島市長再任
 *   （現在3期目）」と明記があるため併記する。
 *   それ以外の情報（出身校・経歴等）は収録しない。
 *
 * 副市長・教育長:
 *   副市長 川口 一成は市プレスリリース（令和8年7月27日付）の出席者欄で
 *   現職を確認した。ふりがなは市公式サイトで確認できないため付けない。
 *   https://www.city.higashihiroshima.lg.jp/material/files/group/1/R80727_kyouikusoumu.pdf
 *   教育長 市場 一也（いちば かずや）は「教育長・教育委員構成」の
 *   任期（令和6年4月1日〜令和9年3月31日）による。2期目。
 *   https://www.city.higashihiroshima.lg.jp/soshiki/kyoikuiinkaigakkokyoiku/2/4/3515.html
 *
 * 市の基本情報:
 *   人口・世帯数は議会事務局「東広島市の概要（令和8年6月）」の
 *   住民基本台帳人口（令和8年3月31日現在）。
 *   https://www.city.higashihiroshima.lg.jp/material/files/group/66/R8higashihiroshimashinogaiyou_6gatu.pdf
 *   面積・市制施行日・市の木・市の花・提携都市は「東広島市のプロフィール」。
 *   面積は概要PDFの位置表では 635.16 km² と表記が異なるため、
 *   プロフィール側の 635.15 km² を採用した。
 *   https://www.city.higashihiroshima.lg.jp/soshiki/somu/1_1/4/5/5071.html
 *   本庁所在地は市公式ページ各所の所在地表記による。
 *
 * 議会の基本情報:
 *   定数30人は「議会の概要」と定数条例（条例第32号）による。
 *   https://www.city.higashihiroshima.lg.jp/shgikai/4/4828.html
 *   現員29人・欠員1人は議員名簿（令和8年1月23日現在）の実数による。
 *   「議会の概要」ページは「現員 30人」と記載しており公式ページ間で
 *   食い違うが、日付つき名簿の実数を採用した。
 *   https://www.city.higashihiroshima.lg.jp/shgikai/3/2860.html
 *   任期は両ページに明記された令和5年4月27日〜令和9年4月26日。
 *
 * 予算:
 *   令和8年度一般会計当初予算額は「令和8年度 施策と予算（案）の概要」
 *   による。議案第85号（令和8年度一般会計予算書）第1条の
 *   108,920,000千円と一致することを確認済み。
 *   https://www.city.higashihiroshima.lg.jp/material/files/group/1/r80206sisakutoyosanan.pdf
 *
 * 政務活動費（令和7年度）:
 *   政務活動費ページと収支報告総括表の合計行による。作業データ
 *   （seimu-katsudohi-r7.ts の total）とも完全一致を確認済み。
 *   https://www.city.higashihiroshima.lg.jp/shgikai/8/9/39969.html
 *   https://www.city.higashihiroshima.lg.jp/material/files/group/66/soukatsuhyoR7.pdf
 */
export const CITY_BASIC_INFO = {
  // 市長
  mayorName: "髙垣 廣德",
  mayorReading: "たかがき ひろのり",
  mayorNameAliases: ["髙垣廣徳", "高垣 広徳"],
  mayorTermLabel: "現在3期目",
  sourceUrl: "https://www.city.higashihiroshima.lg.jp/1/3/3521.html",
  // 執行部
  deputyMayorName: "川口 一成",
  superintendentName: "市場 一也",
  superintendentReading: "いちば かずや",
  superintendentTermLabel: "2期目（任期は令和9年3月31日まで）",
  // 市の基本情報
  population: 190361,
  households: 93187,
  populationAsOfLabel: "住民基本台帳、令和8年3月31日現在",
  areaKm2: "635.15",
  establishedLabel: "昭和49年（1974年）4月20日",
  cityTree: "松",
  cityFlower: "つつじ",
  cityHallAddress: "東広島市西条栄町8番29号",
  sisterCityLabel: "北広島市（北海道）",
  goodwillCityLabel: "マリリア市（ブラジル）",
  friendshipCityLabel: "徳陽市（中国）",
  // 議会の基本情報
  councilSeats: 30,
  councilCurrentMembersNoteLabel:
    "現員29人・欠員1人（令和8年1月23日現在の議員名簿による）",
  councilTermLabel: "令和5年4月27日〜令和9年4月26日",
  // 予算
  generalAccountBudgetFiscalYearLabel: "令和8年度",
  generalAccountBudgetLabel: "1,089億2千万円（108,920,000千円）",
  // 政務活動費（令和7年度）
  seimuFiscalYearLabel: "令和7年度",
  seimuMonthlyPerMemberLabel: "議員1人当たり月額25,000円",
  seimuTotal: {
    granted: 9000000,
    spent: 8723264,
    returned: 73458,
    selfPaid: 96722,
  },
} as const;
