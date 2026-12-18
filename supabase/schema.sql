-- Tablica za prijave grešaka i zahtjeve za nove teme.
-- (Već primijenjeno na Supabase projekt "svemir-znanja".)
create table public.prijave (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  tip text not null check (tip in ('greska', 'zahtjev')),
  poruka text not null check (char_length(poruka) between 2 and 2000),
  tecaj text check (char_length(tecaj) <= 120),
  lekcija text check (char_length(lekcija) <= 200),
  kategorija text check (char_length(kategorija) <= 60),
  rijeseno boolean not null default false
);

alter table public.prijave enable row level security;

-- Javnost smije samo DODATI prijavu (ne čitati, mijenjati ni brisati).
revoke all on public.prijave from anon, authenticated;
grant insert (tip, poruka, tecaj, lekcija, kategorija) on public.prijave to anon;

create policy "svatko moze poslati prijavu"
  on public.prijave for insert to anon
  with check (rijeseno = false);

-- Koje teme ljudi najviše traže
create view public.najtrazenije_teme
with (security_invoker = true) as
select lower(trim(poruka)) as tema, count(*) as broj, max(created_at) as zadnji_put
from public.prijave
where tip = 'zahtjev'
group by 1
order by broj desc;

revoke all on public.najtrazenije_teme from anon, authenticated;
