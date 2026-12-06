-- 市議会向け拡張（フェーズ3 / バッチB）: 議案の構造化列と資料台帳テーブルを追加する。
-- 既存列・既存データは変更しない。追加列はすべて NULL 許容または既定値ありとし、
-- 既存の読み取りコードを壊さない。値の投入は別ステップ（公式6列からの転記）で行う。

alter table bills add column bill_number text;
alter table bills add column bill_type_label text;
alter table bills add column decision_date date;
alter table bills add column committee_name text;
alter table bills add column decision_result_raw text;
alter table bills add column source_url text;
alter table bills add column source_checked_at timestamptz;
alter table bills add column amount_raw text;
alter table bills add column amount_yen bigint;
alter table bills add column amount_kind text;
alter table bills add column department text;
alter table bills add column funding_source text;
alter table bills add column effective_date date;
alter table bills add column exclude_from_search boolean not null default false;
alter table bills add column exclude_from_ai boolean not null default false;

comment on column bills.bill_number is '議案番号（原文表記。例: 議案第150号）。番号のない議長発議は null';
comment on column bills.bill_type_label is '議案種別の原文表記（議案/承認案/同意案/諮問/報告/議員提出議案/委員会提出議案/議長発議）';
comment on column bills.decision_date is '議決日（公式議案一覧の転記）。報告など議決対象外は null';
comment on column bills.committee_name is '付託委員会の正式名称（公式略称を展開）。付託欄のない議案は null';
comment on column bills.decision_result_raw is '議決結果の原文表記（公式議案一覧の転記）';
comment on column bills.source_url is '出典の公式ページ URL（会期ページ）';
comment on column bills.amount_raw is '金額の原文表記。本文に明記がある場合のみ。不明は null';
comment on column bills.amount_yen is '金額の正規化値（円）。amount_raw と対で使う';
comment on column bills.amount_kind is '金額の種別（予算総額/補正予算の追加額/補正予算の減額/補正後の総額/契約金額）';
comment on column bills.department is '担当部局。公式資料に明記がある場合のみ。不明は null';
comment on column bills.exclude_from_search is '人事議案など個人情報を含みうる案件の検索除外フラグ（当面は記録のみ。表示・検索の挙動は変えない）';
comment on column bills.exclude_from_ai is '人事議案など個人情報を含みうる案件のAI除外フラグ（当面は記録のみ。現在の収録本文に個人名は含まれていないことを確認済み）';

-- 議案番号があるものだけ、会期×種別×番号の一意性を担保する（番号なし議案の重複を妨げない）
create unique index bills_session_type_number_uidx
  on bills (diet_session_id, bill_type_label, bill_number)
  where bill_number is not null;

-- 資料台帳: 会期単位の公式 PDF（議案書・説明書・報告事項・予算書・決算書等）と、
-- 議案単位の該当ページを記録する。東広島の公式資料は会期合冊 PDF が実態。
create table bill_documents (
  id uuid primary key default gen_random_uuid(),
  bill_id uuid references bills(id) on delete cascade,
  diet_session_id uuid references diet_sessions(id) on delete cascade,
  document_type text not null,
  title text not null,
  pdf_url text not null,
  source_page int,
  page_count int,
  file_size bigint,
  file_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  source_url text,
  source_checked_at timestamptz
);
alter table bill_documents enable row level security;
create trigger update_bill_documents_updated_at
  before update on bill_documents
  for each row execute function update_updated_at_column();
comment on table bill_documents is '公式資料（PDF）の台帳。bill_id が null の行は会期単位の資料、値がある行は議案単位の該当ページ記録';

-- 出典台帳: 公式資料の一覧（資料名・URL・対象会期・形式・最終確認日）
create table sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null unique,
  diet_session_id uuid references diet_sessions(id) on delete set null,
  format text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  source_url text,
  source_checked_at timestamptz
);
alter table sources enable row level security;
create trigger update_sources_updated_at
  before update on sources
  for each row execute function update_updated_at_column();
comment on table sources is '公式一次資料の台帳';

-- 取り込み記録: 取り込みのたびに日時・対象・件数・照合結果・失敗理由を残す
create table ingest_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  target_session_slug text,
  source_url text,
  bills_count int,
  questions_count int,
  diff_summary text,
  status text not null default 'running',
  failure_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  source_checked_at timestamptz
);
alter table ingest_runs enable row level security;
create trigger update_ingest_runs_updated_at
  before update on ingest_runs
  for each row execute function update_updated_at_column();
comment on table ingest_runs is 'データ取り込みの実行記録（フェーズ6の手動承認フローの土台）';

-- 一般質問の項目階層（第4回以降の新規投入分から使う。既存103項目は移行しない）
create table question_items (
  id uuid primary key default gen_random_uuid(),
  general_question_id uuid not null references general_questions(id) on delete cascade,
  parent_id uuid references question_items(id) on delete cascade,
  level text not null check (level in ('large', 'medium', 'small')),
  seq int not null,
  text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  source_url text,
  source_checked_at timestamptz
);
alter table question_items enable row level security;
create trigger update_question_items_updated_at
  before update on question_items
  for each row execute function update_updated_at_column();
comment on table question_items is '一般質問の大・中・小項目の階層保持（新規投入分から適用）';
