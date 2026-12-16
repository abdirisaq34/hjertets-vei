-- ════════════════════════════════════════════════════════════════════
-- Dawah Teamets Hjerteakademi – brukersystem (versjon 1)
--
-- Tabeller for profiler, roller, progresjon, kunnskapstester, notater,
-- bokmerker, hjerteanalyser, slagplaner, daglige refleksjoner og
-- mentorsamtykke. All tilgang styres med Row Level Security (RLS):
--   • En bruker kan bare lese og endre egne data.
--   • En mentor kan bare LESE data i kategorier brukeren har godkjent.
--   • Roller tildeles bare på serveren, ut fra mentor_allowlist og en
--     verifisert e-postadresse. Ingen klient kan gi seg selv en rolle.
--   • Gjester lagres aldri i databasen.
-- ════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ───────── Profiler ─────────
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null,
  full_name     text,
  avatar_url    text,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);

-- ───────── Roller ─────────
-- Liste over e-postadresser som skal få mentor-/administratorrolle.
-- Har RLS uten policyer: kan verken leses eller endres via API-et.
create table public.mentor_allowlist (
  email  text primary key check (email = lower(email)),
  role   text not null default 'admin' check (role in ('mentor', 'admin'))
);

create table public.user_roles (
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        text not null check (role in ('mentor', 'admin')),
  granted_at  timestamptz not null default now(),
  primary key (user_id, role)
);

-- ───────── Mentorsamtykke ─────────
-- Alt er av som standard. Brukeren kan endre eller trekke tilbake når som helst.
create table public.mentor_consent (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  enabled         boolean not null default false,
  share_progress  boolean not null default false,
  share_quizzes   boolean not null default false,
  share_notes     boolean not null default false,
  share_analyses  boolean not null default false,
  share_plans     boolean not null default false,
  consented_at    timestamptz,
  updated_at      timestamptz not null default now()
);

-- ───────── Siste posisjon og påbegynt hjerteanalyse ─────────
create table public.user_state (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  last_module     text,
  last_lesson     text,
  last_path       text,
  last_at         timestamptz,
  analysis_draft  jsonb,
  updated_at      timestamptz not null default now()
);

-- ───────── Leksjonsprogresjon ─────────
-- module_id = modulens slug (f.eks. «riya»), lesson_id = delens slug (f.eks. «kur-2»).
create table public.lesson_progress (
  user_id       uuid not null references auth.users (id) on delete cascade,
  module_id     text not null,
  lesson_id     text not null,
  completed_at  timestamptz not null default now(),
  primary key (user_id, module_id, lesson_id)
);

-- ───────── Kunnskapstester ─────────
create table public.quiz_attempts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  module_id  text not null,
  score      int  not null check (score >= 0),
  total      int  not null check (total > 0 and score <= total),
  percent    int  not null check (percent between 0 and 100),
  passed     boolean not null,
  taken_at   timestamptz not null default now()
);
create index quiz_attempts_user_idx on public.quiz_attempts (user_id, module_id, taken_at desc);

-- ───────── Notater ─────────
create table public.notes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  module_id   text not null,
  lesson_id   text,
  title       text not null default '' check (char_length(title) <= 300),
  body        text not null default '' check (char_length(body) <= 100000),
  is_private  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index notes_user_idx on public.notes (user_id, updated_at desc);

-- ───────── Bokmerker ─────────
create table public.bookmarks (
  user_id     uuid not null references auth.users (id) on delete cascade,
  path        text not null check (path like '/%'),
  title       text not null default '',
  module_id   text,
  created_at  timestamptz not null default now(),
  primary key (user_id, path)
);

-- ───────── Hjerteanalyser ─────────
-- Svarene lagres; rapporten beregnes i nettleseren med den uendrede motoren.
create table public.analyses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  answers       jsonb not null,
  completed_at  timestamptz not null default now(),
  created_at    timestamptz not null default now()
);
create index analyses_user_idx on public.analyses (user_id, completed_at desc);

-- ───────── 30-dagers slagplaner ─────────
create table public.action_plans (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  analysis_id  uuid references public.analyses (id) on delete cascade,  -- planen bygges fra analysen
  started_at   timestamptz not null default now(),
  is_active    boolean not null default true,
  checks       jsonb not null default '{}'::jsonb,   -- { "<dag-id>": "<tidspunkt>" }
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create unique index action_plans_one_active on public.action_plans (user_id) where is_active;

create table public.plan_reflections (
  plan_id     uuid not null references public.action_plans (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  day_id      text not null,
  body        text not null default '' check (char_length(body) <= 20000),
  updated_at  timestamptz not null default now(),
  primary key (plan_id, day_id)
);

-- ════════════════════════════════════════════════════════════════════
-- Hjelpefunksjoner for tilgangskontroll
-- ════════════════════════════════════════════════════════════════════

create or replace function public.is_mentor()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('mentor', 'admin')
  );
$$;

-- Kan innlogget mentor lese kategorien «cat» for brukeren «owner»?
create or replace function public.mentor_can(owner uuid, cat text)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select public.is_mentor() and owner <> auth.uid() and exists (
    select 1 from public.mentor_consent c
    where c.user_id = owner and c.enabled and case cat
      when 'progress' then c.share_progress
      when 'quizzes'  then c.share_quizzes
      when 'notes'    then c.share_notes
      when 'analyses' then c.share_analyses
      when 'plans'    then c.share_plans
      else false end
  );
$$;

-- Tildel eller fjern roller ut fra allowlist og verifisert e-post.
create or replace function public.sync_user_roles(uid uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  u record;
begin
  select id, lower(email) as email, email_confirmed_at into u from auth.users where id = uid;
  delete from public.user_roles r
   where r.user_id = uid
     and not exists (
       select 1 from public.mentor_allowlist a
        where a.email = u.email and a.role = r.role and u.email_confirmed_at is not null
     );
  if u.email_confirmed_at is not null then
    insert into public.user_roles (user_id, role)
      select uid, a.role from public.mentor_allowlist a where a.email = u.email
      on conflict do nothing;
  end if;
end;
$$;

-- Opprett profil og standard samtykke (alt av) ved første innlogging.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  insert into public.mentor_consent (user_id) values (new.id) on conflict do nothing;
  insert into public.user_state (user_id) values (new.id) on conflict do nothing;
  perform public.sync_user_roles(new.id);
  return new;
end;
$$;

create or replace function public.handle_user_updated()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  update public.profiles set
    email = lower(coalesce(new.email, email)),
    full_name = coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', full_name),
    avatar_url = coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', avatar_url)
  where id = new.id;
  perform public.sync_user_roles(new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger on_auth_user_updated
  after update of email, email_confirmed_at, raw_user_meta_data on auth.users
  for each row execute function public.handle_user_updated();

-- Hold updated_at oppdatert.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger notes_touch before update on public.notes for each row execute function public.touch_updated_at();
create trigger plans_touch before update on public.action_plans for each row execute function public.touch_updated_at();
create trigger refl_touch before update on public.plan_reflections for each row execute function public.touch_updated_at();
create trigger state_touch before update on public.user_state for each row execute function public.touch_updated_at();
create trigger consent_touch before update on public.mentor_consent for each row execute function public.touch_updated_at();

-- Brukeren sletter sin egen konto og alle data (kaskade).
create or replace function public.delete_my_account()
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Ikke innlogget';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Aktiver en slagplan (og deaktiver de andre) i én operasjon.
create or replace function public.activate_plan(plan uuid)
returns void
language plpgsql security invoker
set search_path = public
as $$
begin
  update public.action_plans set is_active = false where user_id = auth.uid() and is_active and id <> plan;
  update public.action_plans set is_active = true  where user_id = auth.uid() and id = plan;
end;
$$;

-- ════════════════════════════════════════════════════════════════════
-- Row Level Security
-- ════════════════════════════════════════════════════════════════════

alter table public.profiles          enable row level security;
alter table public.mentor_allowlist  enable row level security;
alter table public.user_roles        enable row level security;
alter table public.mentor_consent    enable row level security;
alter table public.user_state        enable row level security;
alter table public.lesson_progress   enable row level security;
alter table public.quiz_attempts     enable row level security;
alter table public.notes             enable row level security;
alter table public.bookmarks         enable row level security;
alter table public.analyses          enable row level security;
alter table public.action_plans      enable row level security;
alter table public.plan_reflections  enable row level security;

-- Profiler: egen profil, og mentor ser navn/e-post for registrerte brukere.
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_mentor());
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Roller: kun lesing av egne roller. Ingen skriving fra klienten.
create policy roles_select on public.user_roles for select to authenticated
  using (user_id = auth.uid());

-- Samtykke: eier leser og endrer; mentor leser status.
create policy consent_select on public.mentor_consent for select to authenticated
  using (user_id = auth.uid() or public.is_mentor());
create policy consent_insert on public.mentor_consent for insert to authenticated
  with check (user_id = auth.uid());
create policy consent_update on public.mentor_consent for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Siste posisjon og utkast.
create policy state_own on public.user_state for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy state_mentor on public.user_state for select to authenticated
  using (public.mentor_can(user_id, 'progress'));

-- Leksjonsprogresjon.
create policy lessons_own on public.lesson_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy lessons_mentor on public.lesson_progress for select to authenticated
  using (public.mentor_can(user_id, 'progress'));

-- Kunnskapstester (forsøk kan ikke endres i ettertid).
create policy quiz_select on public.quiz_attempts for select to authenticated
  using (user_id = auth.uid() or public.mentor_can(user_id, 'quizzes'));
create policy quiz_insert on public.quiz_attempts for insert to authenticated
  with check (user_id = auth.uid());
create policy quiz_delete on public.quiz_attempts for delete to authenticated
  using (user_id = auth.uid());

-- Notater: mentor ser bare delte kategorier og aldri notater merket private.
create policy notes_own on public.notes for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notes_mentor on public.notes for select to authenticated
  using (not is_private and public.mentor_can(user_id, 'notes'));

-- Bokmerker er alltid private.
create policy bookmarks_own on public.bookmarks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Hjerteanalyser.
create policy analyses_own on public.analyses for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy analyses_mentor on public.analyses for select to authenticated
  using (public.mentor_can(user_id, 'analyses'));

-- Slagplaner og refleksjoner.
create policy plans_own on public.action_plans for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy plans_mentor on public.action_plans for select to authenticated
  using (public.mentor_can(user_id, 'plans'));
create policy refl_own on public.plan_reflections for all to authenticated
  using (user_id = auth.uid()) with check (
    user_id = auth.uid()
    and exists (select 1 from public.action_plans p where p.id = plan_id and p.user_id = auth.uid())
  );
create policy refl_mentor on public.plan_reflections for select to authenticated
  using (public.mentor_can(user_id, 'plans'));

-- ════════════════════════════════════════════════════════════════════
-- Rettigheter
-- ════════════════════════════════════════════════════════════════════

-- Anonyme besøkende (gjester) får ingen tilgang til tabellene.
revoke all on all tables in schema public from anon;

-- Eksplisitte API-rettigheter for innloggede brukere. Migrasjonen er ikke
-- avhengig av Supabase sin automatiske API-tilgang til nye tabeller (den kan
-- være slått av). Rettighetene åpner bare for operasjonstypen – HVILKE rader
-- som kan leses eller endres, avgjøres av RLS-reglene over.
grant usage on schema public to authenticated;
grant select, insert, update         on public.mentor_consent   to authenticated;
grant select, insert, update         on public.user_state       to authenticated;
grant select, insert, update, delete on public.lesson_progress  to authenticated;
grant select, insert,         delete on public.quiz_attempts    to authenticated;
grant select, insert, update, delete on public.notes            to authenticated;
grant select, insert, update, delete on public.bookmarks        to authenticated;
grant select, insert,         delete on public.analyses         to authenticated;
grant select, insert, update, delete on public.action_plans     to authenticated;
grant select, insert, update, delete on public.plan_reflections to authenticated;
-- Supabase gir som standard alle API-roller rett til å kjøre funksjoner.
-- Vi fjerner alt og gir tilbake bare det som trengs.
revoke all on all functions in schema public from anon, authenticated, public;

-- Profiler: brukeren kan bare endre navn, bilde og «sist sett», ikke e-post.
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, avatar_url, last_seen_at) on public.profiles to authenticated;

-- Roller og allowlist: ingen skriving fra klienten.
revoke all on public.user_roles from authenticated;
grant select on public.user_roles to authenticated;
revoke all on public.mentor_allowlist from authenticated;

-- Kunnskapstester kan ikke endres i ettertid.
revoke update on public.quiz_attempts from authenticated;

grant execute on function public.is_mentor() to authenticated;
grant execute on function public.mentor_can(uuid, text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
grant execute on function public.activate_plan(uuid) to authenticated;

-- ════════════════════════════════════════════════════════════════════
-- Autorisert administrator- og mentorkonto (første versjon)
-- Flere mentorer kan senere legges til med én rad her (fra SQL-editoren).
-- ════════════════════════════════════════════════════════════════════
insert into public.mentor_allowlist (email, role) values ('abdirisaqah14@gmail.com', 'admin')
  on conflict (email) do nothing;

-- Gi rollen til en konto som allerede finnes.
do $$
declare r record;
begin
  for r in select id from auth.users loop
    perform public.sync_user_roles(r.id);
  end loop;
end $$;
