-- ════════════════════════════════════════════════════════════════════
-- Dawah Teamets Hjerteakademi – Muhāsabah: personvern for samtykkestatus
--
-- Kjøres ETTER 20261223000000_muhasabah.sql og
-- 20261223120000_muhasabah_samtykke_samtidighet.sql, både i nye installasjoner
-- og i prosjekter der de to allerede er kjørt (som hjerteakademiet-dev).
-- Endrer ingen tabeller og ingen data, og kan trygt kjøres flere ganger.
--
-- Rettelser (fra Supabase Security Advisor):
--   1. muhasabah_has_consent(uid) kunne kalles direkte som RPC av enhver
--      innlogget bruker og avslørte om en annen bruker hadde gitt
--      Muhāsabah-samtykke. Nå svarer den bare sant for
--        • eieren selv, eller
--        • en mentor som eieren har delt minst én refleksjon med.
--      I alle andre tilfeller svarer den «nei», uansett faktisk samtykke.
--      Mentorreglene krever allerede en slik deling, så mentordelingen
--      virker som før.
--      Funksjonen leser muhasabah_shares som tabelleier (security definer),
--      så RLS-reglene på muhasabah_shares kalles ikke på nytt (ingen
--      rekursjon). Den tar ingen låser (ingen nye samtidighetsproblemer).
--   2. touch_updated_at() får fast, tom search_path (bruker bare now(),
--      som alltid hentes fra pg_catalog).
--
-- Hele filen kjøres i én transaksjon og kan limes rett inn i Supabase SQL Editor.
-- ════════════════════════════════════════════════════════════════════

begin;

-- Har en bestemt bruker samtykke? Brukes i mentorreglene. Svarer bare for
-- eieren selv eller en mentor eieren har delt med; ellers alltid false.
create or replace function public.muhasabah_has_consent(uid uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select auth.uid() is not null
    and (
      uid = auth.uid()
      or exists (select 1 from public.muhasabah_shares s where s.user_id = uid and s.mentor_id = auth.uid())
    )
    and exists (select 1 from public.user_state where user_id = uid and muhasabah_consent_at is not null);
$$;

revoke all on function public.muhasabah_has_consent(uuid) from anon, authenticated, public;
grant execute on function public.muhasabah_has_consent(uuid) to authenticated;

-- Fast search_path for triggerfunksjonen som oppdaterer updated_at.
alter function public.touch_updated_at() set search_path = '';

commit;
