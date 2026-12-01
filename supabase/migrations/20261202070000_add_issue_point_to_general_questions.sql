-- 市議会向け拡張: 一般質問に「論点（争点）」を追加する。
-- 論点は編集文（何が問われているかを中立に示す文）であり、表示は
-- 項目の最後（問 → 答 → 論点の順）に置く。論点が無い項目（issue_point が
-- null）は、従来どおり論点行を表示しない。
-- 2026-12-02 時点では令和8年第3回定例会の40項目のみ値を投入し、
-- 第1回・第2回は null のまま（対象外）。

alter table general_questions add column issue_point text;

comment on column general_questions.issue_point is '論点（争点）: その項目で何が問われているかを中立に示す編集文。null の項目は論点を表示しない';
