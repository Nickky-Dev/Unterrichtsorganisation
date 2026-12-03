create table if not exists untis_notification_preview_log (
  id text primary key,
  event_key text not null unique,
  antrag_id text not null,
  subject text not null,
  content text not null,
  recipient_labels jsonb not null default '[]'::jsonb,
  recipient_ids jsonb not null default '[]'::jsonb,
  tenant_id text not null,
  school_year_id text not null,
  created_at timestamptz not null default now()
);

create index if not exists untis_notification_preview_log_created_at_idx
  on untis_notification_preview_log (created_at desc);
