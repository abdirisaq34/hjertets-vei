-- ════════════════════════════════════════════════════════════════════
-- Dawah Teamets Hjerteakademi – Muhāsabah (versjon 1)
--
-- Bygger på 20261212000000_hjerteakademi_brukersystem.sql. Endrer ingen
-- eksisterende data: én ny kolonne i user_state og tre nye tabeller.
--
-- Personvern:
--   • Refleksjoner og mål er private. Bare eieren kan lese og endre dem.
--   • Lagring krever eget, informert samtykke (user_state.muhasabah_consent_at).
--     Dette håndheves i databasen, ikke bare i appen.
--   • Det generelle mentorsamtykket gir IKKE tilgang til Muhāsabah.
--   • En mentor kan bare LESE en ferdig refleksjon som eieren har delt
--     eksplisitt med akkurat den mentoren (muhasabah_shares). Administratorrollen
--     gir ingen automatisk tilgang til dagbøker.
--   • Når delingen slettes, eller refleksjonen settes tilbake til utkast,
--     stopper tilgangen umiddelbart.
--
-- Tilbaketrekking og samtidighet:
--   • Settes muhasabah_consent_at til null – via muhasabah_withdraw() ELLER
--     direkte gjennom API-et – sletter en trigger alle refleksjoner, mål og
--     delinger i samme transaksjon.
--   • All lagring låser brukerens rad i user_state (FOR SHARE) før noen
--     refleksjons- eller målrad røres. Tilbaketrekking låser samme rad
--     eksklusivt. Lagring og tilbaketrekking går derfor etter hverandre, alltid
--     i rekkefølgen user_state → refleksjoner/mål (ingen deadlock), og en
--     lagring som venter, avvises når samtykket er trukket tilbake.
--
-- Hele filen kjøres i én transaksjon (BEGIN … COMMIT) og kan limes rett inn i
-- Supabase SQL Editor. Ved feil rulles alt tilbake.
-- ════════════════════════════════════════════════════════════════════

begin;

-- ───────── Samtykke til lagring ─────────
alter table public.user_state add column if not exists muhasabah_consent_at timestamptz;

-- ───────── Refleksjoner (daglig kort/grundig, fri og ukentlig) ─────────
create table public.muhasabah_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  entry_date  date not null,
  kind        text not null check (kind in ('kort', 'grundig', 'fri', 'ukentlig')),
  status      text not null default 'utkast' check (status in ('utkast', 'ferdig')),
  title       text not null default '' check (char_length(title) <= 300),
  -- Strukturerte svar per område, bl.a. flere nafs-situasjoner (answers.nafs.situasjoner).
  answers     jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) <= 300000),
  themes      text[] not null default '{}' check (cardinality(themes) <= 30),
  module_ids  text[] not null default '{}' check (cardinality(module_ids) <= 20),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index muhasabah_entries_user_idx on public.muhasabah_entries (user_id, entry_date desc);

-- ───────── Personlige mål ─────────
create table public.muhasabah_goals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  title           text not null check (char_length(title) between 1 and 300),
  cadence         text not null default 'ingen' check (cadence in ('dag', 'uke', 'ingen')),
  status          text not null default 'aktiv' check (status in ('aktiv', 'fullfort', 'utsatt', 'avsluttet')),
  target_date     date,
  reflection      text not null default '' check (char_length(reflection) <= 20000),
  module_id       text,
  source_entry_id uuid references public.muhasabah_entries (id) on delete set null,
  completed_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index muhasabah_goals_user_idx on public.muhasabah_goals (user_id, status);

-- ───────── Eksplisitt deling av én refleksjon med én mentor ─────────
create table public.muhasabah_shares (
  entry_id   uuid not null references public.muhasabah_entries (id) on delete cascade,
  mentor_id  uuid not null references auth.users (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (entry_id, mentor_id),
  check (mentor_id <> user_id)
);
create index muhasabah_shares_mentor_idx on public.muhasabah_shares (mentor_id);

-- ───────── Hjelpefunksjoner ─────────

-- Har innlogget bruker gitt samtykke til lagring av refleksjoner?
-- Brukes i skrivereglene. Låser brukerens user_state-rad (FOR SHARE) til
-- transaksjonen er ferdig, slik at en samtidig tilbaketrekking må vente – og en
-- lagring som venter på en tilbaketrekking, ser det oppdaterte samtykket.
create or replace function public.muhasabah_consented()
returns boolean
language plpgsql volatile security definer
set search_path = public
as $$
declare
  v timestamptz;
begin
  if auth.uid() is null then return false; end if;
  select muhasabah_consent_at into v from public.user_state where user_id = auth.uid() for share;
  return v is not null;
end;
$$;

-- Har en bestemt bruker samtykke? Brukes i mentorreglene (ingen lås, bare lesing).
create or replace function public.muhasabah_has_consent(uid uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.user_state where user_id = uid and muhasabah_consent_at is not null);
$$;

-- Tar samtykkelåsen FØR noen rad i muhasabah_entries/muhasabah_goals låses
-- (setningstrigger). Gir fast låserekkefølge user_state → rader også for
-- upsert og PATCH, som ellers låser raden før skrivereglene sjekkes.
create or replace function public.muhasabah_lock_consent()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  if auth.uid() is not null then
    perform 1 from public.user_state where user_id = auth.uid() for share;
  end if;
  return null;
end;
$$;

-- Når samtykket fjernes (fra en verdi til null), slettes alle Muhāsabah-data.
-- Gjelder også om kolonnen oppdateres direkte gjennom API-et.
create or replace function public.muhasabah_consent_withdrawn()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  delete from public.muhasabah_shares  where user_id = old.user_id;
  delete from public.muhasabah_goals   where user_id = old.user_id;
  delete from public.muhasabah_entries where user_id = old.user_id;
  return null;
end;
$$;

-- Er «uid» en autorisert mentor eller administrator?
create or replace function public.is_mentor_user(uid uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = uid and role in ('mentor', 'admin'));
$$;

-- Mentorer en innlogget bruker kan dele med: bare id og visningsnavn (ingen e-post).
create or replace function public.muhasabah_mentors()
returns table (id uuid, name text)
language sql stable security definer
set search_path = public
as $$
  select distinct r.user_id, coalesce(nullif(p.full_name, ''), 'Mentor')
  from public.user_roles r
  left join public.profiles p on p.id = r.user_id
  where auth.uid() is not null and r.role in ('mentor', 'admin') and r.user_id <> auth.uid();
$$;

-- Trekk tilbake samtykket: sletter alle lagrede refleksjoner, mål og delinger.
create or replace function public.muhasabah_withdraw()
returns void
language plpgsql security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Ikke innlogget'; end if;
  -- Først samtykket (låser user_state-raden; triggeren sletter dataene), deretter
  -- en ekstra opprydding i samme låserekkefølge.
  update public.user_state set muhasabah_consent_at = null where user_id = auth.uid();
  delete from public.muhasabah_shares  where user_id = auth.uid();
  delete from public.muhasabah_goals   where user_id = auth.uid();
  delete from public.muhasabah_entries where user_id = auth.uid();
end;
$$;

-- En refleksjon som settes tilbake til utkast, deles ikke lenger.
create or replace function public.muhasabah_unshare_drafts()
returns trigger
language plpgsql security invoker
set search_path = public
as $$
begin
  if new.status = 'utkast' and old.status is distinct from 'utkast' then
    delete from public.muhasabah_shares where entry_id = new.id;
  end if;
  return new;
end;
$$;

create trigger muhasabah_entries_touch before update on public.muhasabah_entries for each row execute function public.touch_updated_at();
create trigger muhasabah_goals_touch before update on public.muhasabah_goals for each row execute function public.touch_updated_at();
create trigger muhasabah_entries_unshare after update of status on public.muhasabah_entries for each row execute function public.muhasabah_unshare_drafts();
create trigger muhasabah_entries_lock before insert or update on public.muhasabah_entries for each statement execute function public.muhasabah_lock_consent();
create trigger muhasabah_goals_lock   before insert or update on public.muhasabah_goals   for each statement execute function public.muhasabah_lock_consent();
create trigger user_state_muhasabah_withdrawn after update of muhasabah_consent_at on public.user_state for each row
  when (old.muhasabah_consent_at is not null and new.muhasabah_consent_at is null)
  execute function public.muhasabah_consent_withdrawn();

-- ════════════════════════════════════════════════════════════════════
-- Row Level Security
-- ════════════════════════════════════════════════════════════════════
alter table public.muhasabah_entries enable row level security;
alter table public.muhasabah_goals   enable row level security;
alter table public.muhasabah_shares  enable row level security;

-- Refleksjoner: eieren leser alltid egne; ny lagring krever samtykke.
create policy mu_entries_own_select on public.muhasabah_entries for select to authenticated
  using (user_id = auth.uid());
create policy mu_entries_own_insert on public.muhasabah_entries for insert to authenticated
  with check (user_id = auth.uid() and public.muhasabah_consented());
create policy mu_entries_own_update on public.muhasabah_entries for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.muhasabah_consented());
create policy mu_entries_own_delete on public.muhasabah_entries for delete to authenticated
  using (user_id = auth.uid());
-- Mentor: bare ferdige refleksjoner som er delt eksplisitt med akkurat denne mentoren.
create policy mu_entries_mentor on public.muhasabah_entries for select to authenticated
  using (
    status = 'ferdig' and user_id <> auth.uid() and public.is_mentor()
    and public.muhasabah_has_consent(muhasabah_entries.user_id) and exists (
      select 1 from public.muhasabah_shares s
      where s.entry_id = muhasabah_entries.id and s.mentor_id = auth.uid() and s.user_id = muhasabah_entries.user_id
    )
  );

-- Mål: bare eieren. Mentorer har ingen tilgang til mål.
create policy mu_goals_own_select on public.muhasabah_goals for select to authenticated
  using (user_id = auth.uid());
create policy mu_goals_own_insert on public.muhasabah_goals for insert to authenticated
  with check (user_id = auth.uid() and public.muhasabah_consented());
create policy mu_goals_own_update on public.muhasabah_goals for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.muhasabah_consented());
create policy mu_goals_own_delete on public.muhasabah_goals for delete to authenticated
  using (user_id = auth.uid());

-- Delinger: eieren oppretter og sletter; mentoren ser bare delinger til seg selv.
create policy mu_shares_select on public.muhasabah_shares for select to authenticated
  using (user_id = auth.uid() or (mentor_id = auth.uid() and public.is_mentor() and public.muhasabah_has_consent(muhasabah_shares.user_id)));
create policy mu_shares_insert on public.muhasabah_shares for insert to authenticated
  with check (
    user_id = auth.uid() and mentor_id <> auth.uid()
    and public.muhasabah_consented()
    and public.is_mentor_user(mentor_id)
    and exists (
      select 1 from public.muhasabah_entries e
      where e.id = entry_id and e.user_id = auth.uid() and e.status = 'ferdig'
    )
  );
create policy mu_shares_delete on public.muhasabah_shares for delete to authenticated
  using (user_id = auth.uid());

-- ════════════════════════════════════════════════════════════════════
-- Rettigheter (eksplisitte – uavhengig av automatisk API-tilgang)
-- ════════════════════════════════════════════════════════════════════
revoke all on public.muhasabah_entries, public.muhasabah_goals, public.muhasabah_shares from anon;
grant select, insert, update, delete on public.muhasabah_entries to authenticated;
grant select, insert, update, delete on public.muhasabah_goals   to authenticated;
grant select, insert,         delete on public.muhasabah_shares  to authenticated;
-- Kolonnen for samtykke ligger i user_state, som allerede har select/insert/update.

revoke all on function public.muhasabah_consented()        from anon, authenticated, public;
revoke all on function public.is_mentor_user(uuid)          from anon, authenticated, public;
revoke all on function public.muhasabah_mentors()           from anon, authenticated, public;
revoke all on function public.muhasabah_withdraw()          from anon, authenticated, public;
revoke all on function public.muhasabah_unshare_drafts()    from anon, authenticated, public;
revoke all on function public.muhasabah_has_consent(uuid)    from anon, authenticated, public;
revoke all on function public.muhasabah_lock_consent()       from anon, authenticated, public;
revoke all on function public.muhasabah_consent_withdrawn()  from anon, authenticated, public;
grant execute on function public.muhasabah_has_consent(uuid) to authenticated;
grant execute on function public.muhasabah_consented()      to authenticated;
grant execute on function public.is_mentor_user(uuid)       to authenticated;
grant execute on function public.muhasabah_mentors()        to authenticated;
grant execute on function public.muhasabah_withdraw()       to authenticated;

commit;
