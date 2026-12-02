alter table rollen
  add column if not exists permissions jsonb;
