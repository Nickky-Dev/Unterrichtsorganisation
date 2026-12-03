create table if not exists untis_notification_settings (
  id integer primary key check (id = 1),
  tenant_id text not null,
  school_year_id text not null,
  enabled boolean not null default false,
  recipients jsonb not null default
    '{"secretariat":[],"al":{"emt":[],"ipt":[],"bbwq":[]},"ssl":[],"sl":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into untis_notification_settings (id, tenant_id, school_year_id, enabled)
values (1, '2226600', '44', false)
on conflict (id) do nothing;

create table if not exists untis_notification_outbox (
  id text primary key,
  event_key text not null unique,
  antrag_id text not null,
  subject text not null,
  content text not null,
  recipient_ids jsonb not null,
  tenant_id text not null,
  school_year_id text not null,
  status text not null default 'pending'
    check (status in ('pending', 'sending', 'sent', 'failed', 'unknown')),
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz
);
