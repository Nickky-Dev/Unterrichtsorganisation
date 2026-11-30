create table if not exists rollen (
  id text primary key,
  bezeichnung text not null,
  beschreibung text not null,
  system_role text
);

create table if not exists benutzer (
  id text primary key,
  benutzername text not null unique,
  passwort_hash text not null,
  demo_passwort text,
  vorname text not null,
  nachname text not null,
  email text not null,
  rolle_id text not null references rollen (id),
  abteilung_id text
);

create table if not exists antraege (
  id text primary key,
  nummer text not null unique,
  ersteller_id text not null,
  ersteller_name text not null,
  abteilung_id text not null,
  anlass text not null,
  titel text not null,
  beschreibung text not null,
  klasse text not null,
  datum text not null,
  raum text not null,
  stunden text not null,
  partner text not null,
  k_feld boolean not null default false,
  al_kenntnis boolean not null default true,
  status text not null,
  erstellt_am text not null,
  aktualisiert_am text not null
);

create table if not exists log_eintraege (
  id text primary key,
  zeitpunkt text not null,
  aktion text not null,
  benutzer_id text not null,
  benutzer_name text not null,
  details text not null,
  antrag_id text,
  antrag_nummer text
);

create table if not exists nachrichten (
  id text primary key,
  empfaenger_id text not null,
  titel text not null,
  text text not null,
  gelesen boolean not null default false,
  erstellt_am text not null,
  antrag_id text
);

create table if not exists portal_meta (
  id integer primary key,
  seq integer not null
);

create table if not exists datenbank_profil (
  id integer primary key,
  bezeichnung text not null default '',
  notiz text not null default ''
);

insert into datenbank_profil (id, bezeichnung, notiz)
values (1, '', '')
on conflict (id) do nothing;
