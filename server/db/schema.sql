-- IBD Wire — Supabase schema.
-- Run ONCE in your Supabase project: Dashboard → SQL Editor → New query → paste → Run.
-- (Only needed for the Supabase/PostgREST driver, which can't create tables itself.
--  The SQLite and raw-Postgres drivers create these automatically.)

create table if not exists articles (
  id           bigint generated always as identity primary key,
  guid         text not null unique,
  title        text not null,
  url          text not null,
  source       text not null,
  excerpt      text default '',
  category     text not null default 'general',
  image_url    text default '',
  published_at bigint not null,   -- epoch milliseconds
  fetched_at   bigint not null,   -- epoch milliseconds
  score        integer not null default 0
);

create index if not exists idx_articles_published on articles (published_at desc);
create index if not exists idx_articles_category  on articles (category, published_at desc);

create table if not exists crawl_runs (
  id         bigint generated always as identity primary key,
  started_at bigint not null,
  ended_at   bigint,
  added      integer not null default 0,
  total_seen integer not null default 0,
  ok         integer not null default 1,
  note       text default ''
);

-- Security: enable RLS with NO policies. The app talks to these tables only from
-- the server using the SERVICE (secret) key, which bypasses RLS. The public
-- anon/publishable key is therefore denied all access to this data.
alter table articles   enable row level security;
alter table crawl_runs enable row level security;
