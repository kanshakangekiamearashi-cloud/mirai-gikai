-- 一般質問の開催日（会期内の何日目か）が公式資料で確認できない会期があるため、
-- session_day を NULL 許可にする（広島市版 fork の追加マイグレーション）。
-- 確認できていない日を推測で埋めないための変更。
alter table public.general_questions alter column session_day drop not null;
