-- ════════════════════════════════════════════════════════════════════
-- Dawah Teamets Hjerteakademi – Muhāsabah: tilbaketrekking og samtidighet
--
-- Oppgraderer en database der 20261223000000_muhasabah.sql (første versjon,
-- commit 9aa3204) er kjørt, til det korrigerte sluttresultatet.
-- Kjøres ETTER 20261223000000_muhasabah.sql, både i nye installasjoner og i
-- prosjekter der den første versjonen allerede er kjørt.
--
-- Endrer ingen tabeller og sletter ingen eksisterende data. Filen erstatter
-- funksjoner, regler og triggere og kan trygt kjøres flere ganger
-- (create or replace / drop … if exists).
--
-- Rettelser:
--   1. Settes muhasabah_consent_at til null – via muhasabah_withdraw() ELLER
--      direkte gjennom API-et – sletter en trigger alle refleksjoner, mål og
--      delinger i samme transaksjon.
--   2. All lagring låser brukerens rad i user_state (FOR SHARE) før noen
--      refleksjons- eller målrad røres; tilbaketrekking låser samme rad
--      eksklusivt. Fast låserekkefølge user_state → rader: ingen deadlock, og
--      lagring som venter på en tilbaketrekking, avvises.
--   3. muhasabah_withdraw() nuller samtykket først og rydder deretter.
--   4. Mentorreglene krever i tillegg at eieren fortsatt har samtykke, og
--      deling krever samtykke.
--
-- Hele filen kjøres i én transaksjon og kan limes rett inn i Supabase SQL Editor.
-- ════════════════════════════════════════════════════════════════════

begin;

-- ───────── Funksjoner ─────────
-- Har innlogget bruker gitt samtykke? Låser brukerens user_state-rad (FOR SHARE)
-- til transaksjonen er ferdig. Endres fra «sql stable» til «plpgsql volatile».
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

-- Tar samtykkelåsen før noen rad i muhasabah_entries/muhasabah_goals låses.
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

-- Trekk tilbake samtykket: nuller samtykket først (triggeren sletter), rydder deretter.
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

-- ───────── Triggere ─────────
drop trigger if exists muhasabah_entries_lock on public.muhasabah_entries;
drop trigger if exists muhasabah_goals_lock on public.muhasabah_goals;
drop trigger if exists user_state_muhasabah_withdrawn on public.user_state;
create trigger muhasabah_entries_lock before insert or update on public.muhasabah_entries for each statement execute function public.muhasabah_lock_consent();
create trigger muhasabah_goals_lock   before insert or update on public.muhasabah_goals   for each statement execute function public.muhasabah_lock_consent();
create trigger user_state_muhasabah_withdrawn after update of muhasabah_consent_at on public.user_state for each row
  when (old.muhasabah_consent_at is not null and new.muhasabah_consent_at is null)
  execute function public.muhasabah_consent_withdrawn();

-- ───────── Tilgangsregler (RLS) ─────────
drop policy if exists mu_entries_mentor on public.muhasabah_entries;
create policy mu_entries_mentor on public.muhasabah_entries for select to authenticated
  using (
    status = 'ferdig' and user_id <> auth.uid() and public.is_mentor()
    and public.muhasabah_has_consent(muhasabah_entries.user_id) and exists (
      select 1 from public.muhasabah_shares s
      where s.entry_id = muhasabah_entries.id and s.mentor_id = auth.uid() and s.user_id = muhasabah_entries.user_id
    )
  );

drop policy if exists mu_shares_select on public.muhasabah_shares;
create policy mu_shares_select on public.muhasabah_shares for select to authenticated
  using (user_id = auth.uid() or (mentor_id = auth.uid() and public.is_mentor() and public.muhasabah_has_consent(muhasabah_shares.user_id)));

drop policy if exists mu_shares_insert on public.muhasabah_shares;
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

-- ───────── Rettigheter (eksplisitte) ─────────
revoke all on function public.muhasabah_consented()          from anon, authenticated, public;
revoke all on function public.muhasabah_withdraw()           from anon, authenticated, public;
revoke all on function public.muhasabah_has_consent(uuid)    from anon, authenticated, public;
revoke all on function public.muhasabah_lock_consent()       from anon, authenticated, public;
revoke all on function public.muhasabah_consent_withdrawn()  from anon, authenticated, public;
grant execute on function public.muhasabah_has_consent(uuid) to authenticated;
grant execute on function public.muhasabah_consented()      to authenticated;
grant execute on function public.muhasabah_withdraw()       to authenticated;

commit;
