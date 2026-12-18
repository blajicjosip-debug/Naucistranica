-- Tablica za prijave grešaka i zahtjeve za nove teme.
-- Pokreni jednom u Supabase SQL editoru.
create table if not exists public.prijave (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tip text not null check (tip in ('greska', 'zahtjev')),
  poruka text not null check (char_length(poruka) between 2 and 2000),
  tecaj text,
  lekcija text,
  kategorija text,
  rijeseno boolean not null default false
);

-- RLS uključen bez javnih pravila: upisuje samo server (service role ključ),
-- nitko izvana ne može čitati ni mijenjati prijave.
alter table public.prijave enable row level security;

-- Koje teme ljudi najviše traže
create or replace view public.najtrazenije_teme
with (security_invoker = true) as
select lower(trim(poruka)) as tema, count(*) as broj, max(created_at) as zadnji_put
from public.prijave
where tip = 'zahtjev'
group by 1
order by broj desc;
