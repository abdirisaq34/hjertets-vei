-- Tester for Muhāsabah-tabellene (RLS, samtykke og mentordeling).
-- Kjøres etter 01_rls_test.sql med supabase/tests/run.sh. Bruker egne, fiktive brukere.
\set ON_ERROR_STOP on
\set QUIET on

-- ───────── Fiktive brukere ─────────
insert into public.mentor_allowlist (email, role) values ('mu.mentor@example.org', 'mentor'), ('mu.admin@example.org', 'admin');
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000e1', 'mu.mentor@example.org', now(), '{"full_name":"Mentor M"}'),
  ('00000000-0000-0000-0000-0000000000e2', 'mu.admin@example.org', now(), '{"full_name":"Admin M"}'),
  ('00000000-0000-0000-0000-0000000000f1', 'mu.elev.a@example.org', now(), '{"full_name":"Elev MA"}'),
  ('00000000-0000-0000-0000-0000000000f2', 'mu.elev.b@example.org', now(), '{"full_name":"Elev MB"}');

-- ───────── Lagring krever eget samtykke ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f1');
select t.ok((select muhasabah_consent_at is null from public.user_state where user_id = auth.uid()), 'samtykke til lagring er av som standard');
select t.fails($$insert into public.muhasabah_entries (user_id, entry_date, kind) values (auth.uid(), current_date, 'kort')$$, 'refleksjon kan ikke lagres uten samtykke');
select t.fails($$insert into public.muhasabah_goals (user_id, title) values (auth.uid(), 'Mål')$$, 'mål kan ikke lagres uten samtykke');
update public.user_state set muhasabah_consent_at = now() where user_id = auth.uid();
insert into public.muhasabah_entries (id, user_id, entry_date, kind, status, title, answers) values
  ('40000000-0000-0000-0000-000000000001', auth.uid(), current_date, 'grundig', 'ferdig', 'Ferdig refleksjon', '{"nafs":{"situasjoner":[{"situasjon":"Kritikk","impuls":"Forsvare meg"},{"situasjon":"Trafikk","impuls":"Sinne"}]}}'),
  ('40000000-0000-0000-0000-000000000002', auth.uid(), current_date - 1, 'kort', 'utkast', 'Utkast', '{"kort":{"takk":"HEMMELIG-UTKAST"}}'),
  ('40000000-0000-0000-0000-000000000003', auth.uid(), current_date - 2, 'fri', 'ferdig', 'Privat ferdig', '{"fri":{"tekst":"HEMMELIG-PRIVAT"}}');
insert into public.muhasabah_goals (id, user_id, title, cadence, target_date, source_entry_id) values
  ('41000000-0000-0000-0000-000000000001', auth.uid(), 'Lytte før jeg svarer', 'dag', current_date + 1, '40000000-0000-0000-0000-000000000001');
select t.ok((select jsonb_array_length(answers->'nafs'->'situasjoner') = 2 from public.muhasabah_entries where id = '40000000-0000-0000-0000-000000000001'), 'flere nafs-situasjoner lagres i samme refleksjon');
select t.ok((select count(*) = 3 from public.muhasabah_entries), 'eieren ser egne refleksjoner');
select t.fails($$insert into public.muhasabah_entries (user_id, entry_date, kind) values ('00000000-0000-0000-0000-0000000000f2', current_date, 'kort')$$, 'kan ikke lagre refleksjon i en annens navn');
select t.fails($$insert into public.muhasabah_entries (user_id, entry_date, kind) values (auth.uid(), current_date, 'ukjent')$$, 'ugyldig refleksjonsmodus avvises');
-- Deling: bare med autoriserte mentorer, bare ferdige refleksjoner.
select t.fails($$insert into public.muhasabah_shares (entry_id, mentor_id, user_id) values ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000f2', auth.uid())$$, 'kan ikke dele med en vanlig bruker');
select t.fails($$insert into public.muhasabah_shares (entry_id, mentor_id, user_id) values ('40000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000e1', auth.uid())$$, 'utkast kan ikke deles');
insert into public.muhasabah_shares (entry_id, mentor_id, user_id) values ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000e1', auth.uid());
select t.ok((select count(*) = 2 from public.muhasabah_mentors() where id in ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000e2')) and not exists (select 1 from public.muhasabah_mentors() where id = auth.uid() or id = '00000000-0000-0000-0000-0000000000f2'), 'brukeren ser autoriserte mentorer, ikke vanlige brukere');
select t.ok((select bool_and(name is not null) from public.muhasabah_mentors()), 'mentorlisten viser bare navn (ingen e-post)');
commit;

-- ───────── Elev B: ingen tilgang ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f2');
select t.ok((select count(*) = 0 from public.muhasabah_entries), 'en annen bruker ser ingen refleksjoner');
select t.ok((select count(*) = 0 from public.muhasabah_goals), 'en annen bruker ser ingen mål');
select t.ok((select count(*) = 0 from public.muhasabah_shares), 'en annen bruker ser ingen delinger');
select t.ok(t.affected($$update public.muhasabah_entries set title = 'x' where user_id = '00000000-0000-0000-0000-0000000000f1'$$) = 0, 'en annen bruker kan ikke endre refleksjoner');
select t.ok(t.affected($$delete from public.muhasabah_entries where user_id = '00000000-0000-0000-0000-0000000000f1'$$) = 0, 'en annen bruker kan ikke slette refleksjoner');
select t.fails($$insert into public.muhasabah_shares (entry_id, mentor_id, user_id) values ('40000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000f1')$$, 'kan ikke dele en annens refleksjon');
commit;

-- ───────── Mentoren: bare eksplisitt delte, ferdige refleksjoner ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok((select array_agg(id::text) = array['40000000-0000-0000-0000-000000000001'] from public.muhasabah_entries), 'mentoren ser bare den delte refleksjonen');
select t.ok((select count(*) = 0 from public.muhasabah_entries where answers::text like '%HEMMELIG%'), 'mentoren ser verken private refleksjoner eller utkast');
select t.ok((select count(*) = 0 from public.muhasabah_goals), 'mentoren ser ikke brukerens mål');
select t.ok(t.affected($$update public.muhasabah_entries set title = 'endret' where id = '40000000-0000-0000-0000-000000000001'$$) = 0, 'mentoren kan ikke endre refleksjonen');
select t.ok(t.affected($$delete from public.muhasabah_shares where entry_id = '40000000-0000-0000-0000-000000000001'$$) = 0, 'mentoren kan ikke endre delingen');
commit;

-- Generelt mentorsamtykke gir ikke tilgang til Muhāsabah, og administratoren får ingen automatisk tilgang.
update public.mentor_consent set enabled = true, share_progress = true, share_quizzes = true, share_notes = true, share_analyses = true, share_plans = true where user_id = '00000000-0000-0000-0000-0000000000f1';
begin;
select t.as_user('00000000-0000-0000-0000-0000000000e2');
select t.ok((select count(*) = 0 from public.muhasabah_entries), 'administratoren får ikke automatisk tilgang til dagbøker, selv med fullt generelt samtykke');
commit;

-- ───────── Utkast og tilbaketrekking stopper tilgangen umiddelbart ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f1');
update public.muhasabah_entries set status = 'utkast' where id = '40000000-0000-0000-0000-000000000001';
select t.ok((select count(*) = 0 from public.muhasabah_shares), 'deling fjernes når refleksjonen settes tilbake til utkast');
update public.muhasabah_entries set status = 'ferdig' where id = '40000000-0000-0000-0000-000000000001';
insert into public.muhasabah_shares (entry_id, mentor_id, user_id) values ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000e1', auth.uid());
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok((select count(*) = 1 from public.muhasabah_entries), 'ny deling gir tilgang igjen');
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f1');
select t.ok(t.affected($$delete from public.muhasabah_shares where entry_id = '40000000-0000-0000-0000-000000000001'$$) = 1, 'eieren kan trekke tilbake delingen');
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok((select count(*) = 0 from public.muhasabah_entries), 'tilbaketrukket deling blokkerer tilgangen umiddelbart');
commit;

-- Mister mentoren rollen, stopper tilgangen.
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f1');
insert into public.muhasabah_shares (entry_id, mentor_id, user_id) values ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000e1', auth.uid());
commit;
delete from public.user_roles where user_id = '00000000-0000-0000-0000-0000000000e1';
begin;
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok((select count(*) = 0 from public.muhasabah_entries), 'en tidligere mentor uten rolle får ingen tilgang');
commit;
select public.sync_user_roles('00000000-0000-0000-0000-0000000000e1');

-- ───────── Gjester (anonym rolle) ─────────
begin;
set local role anon;
select t.fails($$select * from public.muhasabah_entries$$, 'gjest har ingen tilgang til refleksjoner');
select t.fails($$select * from public.muhasabah_goals$$, 'gjest har ingen tilgang til mål');
select t.fails($$select * from public.muhasabah_shares$$, 'gjest har ingen tilgang til delinger');
select t.fails($$select * from public.muhasabah_mentors()$$, 'gjest kan ikke hente mentorlisten');
commit;

-- ───────── Samtykkestatus kan ikke hentes for andre gjennom RPC ─────────
-- Her har elev A samtykke og har delt en ferdig refleksjon med mentoren (e1).
begin;
update public.user_state set muhasabah_consent_at = now() where user_id = '00000000-0000-0000-0000-0000000000f2';
update public.user_state set muhasabah_consent_at = now() where user_id = '00000000-0000-0000-0000-0000000000e1';
select t.as_user('00000000-0000-0000-0000-0000000000f2');
select t.ok(not public.muhasabah_has_consent('00000000-0000-0000-0000-0000000000f1'), 'vanlig bruker kan ikke hente en annen elevs samtykkestatus');
select t.ok(not public.muhasabah_has_consent('00000000-0000-0000-0000-0000000000e1'), 'vanlig bruker kan ikke hente mentorens samtykkestatus');
select t.ok(public.muhasabah_has_consent(auth.uid()), 'brukeren kan se sin egen samtykkestatus');
select t.as_user('00000000-0000-0000-0000-0000000000e2');
select t.ok(not public.muhasabah_has_consent('00000000-0000-0000-0000-0000000000f1'), 'administrator uten deling får ikke samtykkestatus');
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok(public.muhasabah_has_consent('00000000-0000-0000-0000-0000000000f1'), 'mentor med aktiv deling får nødvendig svar');
select t.ok(not public.muhasabah_has_consent('00000000-0000-0000-0000-0000000000f2'), 'mentor uten deling fra eleven får ikke samtykkestatus');
select t.ok((select count(*) = 1 from public.muhasabah_entries) and (select count(*) = 1 from public.muhasabah_shares), 'mentordelingen virker som før (ingen rekursjon i reglene)');
rollback;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f1');
select t.ok((select count(*) from pg_proc where proname = 'touch_updated_at' and 'search_path=""' = any(proconfig)) = 1, 'touch_updated_at har fast search_path');
update public.muhasabah_entries set updated_at = '2000-01-01', title = title where id = '40000000-0000-0000-0000-000000000001';
select t.ok((select updated_at > now() - interval '1 minute' from public.muhasabah_entries where id = '40000000-0000-0000-0000-000000000001'), 'updated_at oppdateres fortsatt');
rollback;

-- ───────── Direkte tilbaketrekking gjennom API-et (uten muhasabah_withdraw) ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f2');
update public.user_state set muhasabah_consent_at = now() where user_id = auth.uid();
insert into public.muhasabah_entries (id, user_id, entry_date, kind, status, title)
  values ('00000000-0000-0000-0000-00000000aa01', auth.uid(), current_date, 'fri', 'ferdig', 'Direkte');
insert into public.muhasabah_goals (user_id, title) values (auth.uid(), 'Mål D');
insert into public.muhasabah_shares (entry_id, mentor_id, user_id)
  values ('00000000-0000-0000-0000-00000000aa01', '00000000-0000-0000-0000-0000000000e1', auth.uid());
-- Vanlige oppdateringer av user_state (siste leksjon, analyseutkast) skal ikke røre Muhāsabah.
update public.user_state set last_module = 'riya', last_lesson = 'introduksjon', analysis_draft = '{"a":1}' where user_id = auth.uid();
select t.ok((select count(*) = 1 from public.muhasabah_entries where user_id = auth.uid())
  and (select muhasabah_consent_at is not null and last_module = 'riya' from public.user_state where user_id = auth.uid()),
  'andre oppdateringer av user_state virker som før og sletter ingenting');
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok((select count(*) = 1 from public.muhasabah_entries where id = '00000000-0000-0000-0000-00000000aa01'), 'mentor ser den delte refleksjonen før tilbaketrekking');
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f2');
update public.user_state set muhasabah_consent_at = null where user_id = auth.uid();
select t.ok((select count(*) = 0 from public.muhasabah_entries where user_id = auth.uid())
  and (select count(*) = 0 from public.muhasabah_goals where user_id = auth.uid())
  and (select count(*) = 0 from public.muhasabah_shares where user_id = auth.uid()),
  'direkte tilbaketrekking gjennom API-et sletter refleksjoner, mål og delinger');
select t.fails($$insert into public.muhasabah_entries (user_id, entry_date, kind) values (auth.uid(), current_date, 'fri')$$, 'ingen ny lagring etter direkte tilbaketrekking');
select t.fails($$insert into public.muhasabah_goals (user_id, title) values (auth.uid(), 'Nytt mål')$$, 'ingen nye mål etter direkte tilbaketrekking');
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok((select count(*) = 0 from public.muhasabah_entries where user_id = '00000000-0000-0000-0000-0000000000f2')
  and (select count(*) = 0 from public.muhasabah_shares where user_id = '00000000-0000-0000-0000-0000000000f2'),
  'mentor mister tilgangen umiddelbart ved tilbaketrukket samtykke');
commit;

-- Ekstra sikring: selv om data skulle bli liggende uten samtykke, kan mentoren ikke lese dem.
begin;
update public.user_state set muhasabah_consent_at = now() where user_id = '00000000-0000-0000-0000-0000000000f2';
insert into public.muhasabah_entries (id, user_id, entry_date, kind, status, title)
  values ('00000000-0000-0000-0000-00000000aa02', '00000000-0000-0000-0000-0000000000f2', current_date, 'fri', 'ferdig', 'Rest');
insert into public.muhasabah_shares (entry_id, mentor_id, user_id)
  values ('00000000-0000-0000-0000-00000000aa02', '00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000f2');
alter table public.user_state disable trigger user_state_muhasabah_withdrawn;
update public.user_state set muhasabah_consent_at = null where user_id = '00000000-0000-0000-0000-0000000000f2';
select t.as_user('00000000-0000-0000-0000-0000000000e1');
select t.ok((select count(*) = 0 from public.muhasabah_entries where id = '00000000-0000-0000-0000-00000000aa02')
  and (select count(*) = 0 from public.muhasabah_shares where entry_id = '00000000-0000-0000-0000-00000000aa02'),
  'mentorreglene krever eierens samtykke (ekstra sikring)');
rollback;

-- ───────── Trekk tilbake samtykke til lagring ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f1');
select public.muhasabah_withdraw();
select t.ok((select count(*) = 0 from public.muhasabah_entries) and (select count(*) = 0 from public.muhasabah_goals) and (select count(*) = 0 from public.muhasabah_shares), 'tilbaketrukket samtykke sletter refleksjoner, mål og delinger');
select t.ok((select muhasabah_consent_at is null from public.user_state where user_id = auth.uid()), 'samtykket er fjernet');
select t.fails($$insert into public.muhasabah_entries (user_id, entry_date, kind) values (auth.uid(), current_date, 'fri')$$, 'ingen ny lagring etter tilbaketrukket samtykke');
commit;

-- ───────── Kontosletting fjerner alt ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000f2');
update public.user_state set muhasabah_consent_at = now() where user_id = auth.uid();
insert into public.muhasabah_entries (user_id, entry_date, kind) values (auth.uid(), current_date, 'fri');
insert into public.muhasabah_goals (user_id, title) values (auth.uid(), 'Mål B');
select public.delete_my_account();
commit;
select t.ok((select count(*) = 0 from public.muhasabah_entries where user_id = '00000000-0000-0000-0000-0000000000f2')
  and (select count(*) = 0 from public.muhasabah_goals where user_id = '00000000-0000-0000-0000-0000000000f2'), 'kontosletting fjerner refleksjoner og mål');

\echo 'ALLE MUHĀSABAH-RLS-TESTER BESTÅTT'
