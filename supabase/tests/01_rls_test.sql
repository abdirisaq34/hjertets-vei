-- Tester for tilgangskontrollen (RLS). Kjøres lokalt med supabase/tests/run.sh.
-- Hver test som feiler, stopper skriptet med en feilmelding.
\set ON_ERROR_STOP on
\set QUIET on

create schema if not exists t;
grant usage on schema t to authenticated, anon;

create or replace function t.ok(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FEIL: %', msg; end if;
  raise notice 'OK: %', msg;
end $$;

-- Forventer at en SQL-setning feiler (f.eks. RLS-brudd eller manglende rettighet).
create or replace function t.fails(stmt text, msg text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'OK (avvist): % [%]', msg, sqlerrm;
    return;
  end;
  raise exception 'FEIL: % – setningen ble ikke avvist', msg;
end $$;

-- Antall rader som en setning påvirker.
create or replace function t.affected(stmt text) returns int language plpgsql as $$
declare n int;
begin execute stmt; get diagnostics n = row_count; return n; end $$;

grant execute on all functions in schema t to authenticated, anon;

create or replace function t.as_user(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
end $$;

-- ───────── Brukere ─────────
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'abdirisaqah14@gmail.com', now(), '{"full_name":"Administrator","avatar_url":"https://example.org/a.png"}'),
  ('00000000-0000-0000-0000-0000000000b1', 'student.a@example.org', now(), '{"name":"Student A"}'),
  ('00000000-0000-0000-0000-0000000000b2', 'student.b@example.org', now(), '{"name":"Student B"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'ABDIRISAQAH14@gmail.com', null, '{"name":"Uverifisert"}');

select t.ok((select count(*) = 4 from public.profiles), 'profil opprettes automatisk ved første innlogging');
select t.ok((select full_name = 'Administrator' and avatar_url like 'https://%' from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'), 'navn og profilbilde hentes fra Google-metadata');
select t.ok((select count(*) = 4 from public.mentor_consent where not enabled and not share_progress and not share_quizzes and not share_notes and not share_analyses and not share_plans), 'alle samtykker er av som standard');
select t.ok((select array_agg(user_id::text) = array['00000000-0000-0000-0000-0000000000a1'] from public.user_roles), 'bare den verifiserte administratorkontoen får rolle');

-- ───────── Student A legger inn data ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000b1');
insert into public.lesson_progress (user_id, module_id, lesson_id) values (auth.uid(), 'riya', 'introduksjon'), (auth.uid(), 'riya', 'kur-1');
insert into public.quiz_attempts (user_id, module_id, score, total, percent, passed) values (auth.uid(), 'riya', 8, 10, 80, true);
insert into public.notes (id, user_id, module_id, lesson_id, title, body) values ('10000000-0000-0000-0000-000000000001', auth.uid(), 'riya', 'kur-1', 'Delt notat', 'Tekst');
insert into public.notes (id, user_id, module_id, title, body, is_private) values ('10000000-0000-0000-0000-000000000002', auth.uid(), 'riya', 'Privat notat', 'Hemmelig', true);
insert into public.bookmarks (user_id, path, title, module_id) values (auth.uid(), '/moduler/riya/kur-1', 'Kur 1', 'riya');
insert into public.analyses (id, user_id, answers) values ('20000000-0000-0000-0000-000000000001', auth.uid(), '{"riya1":4}');
insert into public.action_plans (id, user_id, analysis_id) values ('30000000-0000-0000-0000-000000000001', auth.uid(), '20000000-0000-0000-0000-000000000001');
insert into public.plan_reflections (plan_id, user_id, day_id, body) values ('30000000-0000-0000-0000-000000000001', auth.uid(), 'd1', 'Min refleksjon');
update public.mentor_consent set enabled = true, share_progress = true, share_notes = true, consented_at = now() where user_id = auth.uid();
update public.user_state set last_module = 'riya', last_lesson = 'kur-1' where user_id = auth.uid();

select t.ok((select count(*) = 1 from public.profiles), 'student ser bare sin egen profil');
select t.ok((select count(*) = 0 from public.user_roles), 'student har ingen roller');
select t.ok(not public.is_mentor(), 'student er ikke mentor');
select t.fails($$insert into public.user_roles (user_id, role) values (auth.uid(), 'admin')$$, 'student kan ikke gi seg selv administratorrolle');
select t.fails($$insert into public.mentor_allowlist (email) values ('student.a@example.org')$$, 'student kan ikke legge seg til i allowlist');
select t.fails($$select * from public.mentor_allowlist$$, 'student kan ikke lese allowlist');
select t.fails($$update public.profiles set email = 'abdirisaqah14@gmail.com' where id = auth.uid()$$, 'student kan ikke endre e-posten i profilen');
select t.fails($$select public.sync_user_roles(auth.uid())$$, 'student kan ikke kalle rollesynkroniseringen');
select t.fails($$update public.quiz_attempts set score = 10$$, 'testresultater kan ikke endres i ettertid');
select t.ok(t.affected($$update public.profiles set full_name = 'Nytt navn' where id = auth.uid()$$) = 1, 'student kan endre sitt eget navn');
commit;

-- ───────── Student B legger inn data, men gir ikke samtykke ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000b2');
insert into public.lesson_progress (user_id, module_id, lesson_id) values (auth.uid(), 'kibr', 'introduksjon');
insert into public.notes (user_id, module_id, title, body) values (auth.uid(), 'kibr', 'B sitt notat', 'Tekst');
insert into public.analyses (user_id, answers) values (auth.uid(), '{"kibr1":5}');

select t.ok((select count(*) = 1 from public.lesson_progress), 'student B ser bare egen progresjon');
select t.ok((select count(*) = 1 from public.notes), 'student B ser bare egne notater');
select t.ok((select count(*) = 0 from public.bookmarks), 'student B ser ikke andres bokmerker');
select t.ok((select count(*) = 0 from public.plan_reflections), 'student B ser ikke andres refleksjoner');
select t.ok((select count(*) = 1 from public.mentor_consent), 'student B ser bare sitt eget samtykke');
select t.fails($$insert into public.notes (user_id, module_id, title) values ('00000000-0000-0000-0000-0000000000b1', 'riya', 'Forfalsket')$$, 'student B kan ikke skrive notater i A sitt navn');
select t.ok(t.affected($$update public.notes set body = 'endret' where id = '10000000-0000-0000-0000-000000000001'$$) = 0, 'student B kan ikke endre A sitt notat');
select t.ok(t.affected($$delete from public.lesson_progress where user_id = '00000000-0000-0000-0000-0000000000b1'$$) = 0, 'student B kan ikke slette A sin progresjon');
select t.ok(t.affected($$update public.mentor_consent set share_quizzes = true where user_id = '00000000-0000-0000-0000-0000000000b1'$$) = 0, 'student B kan ikke endre A sitt samtykke');
select t.fails($$insert into public.plan_reflections (plan_id, user_id, day_id, body) values ('30000000-0000-0000-0000-000000000001', auth.uid(), 'd2', 'inn i A sin plan')$$, 'student B kan ikke skrive refleksjoner i A sin plan');
commit;

-- ───────── Administrator / mentor ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000a1');
select t.ok(public.is_mentor(), 'administratorkontoen er mentor');
select t.ok((select count(*) = 4 from public.profiles), 'mentor ser alle registrerte brukere');
select t.ok((select count(*) = 4 from public.mentor_consent), 'mentor ser samtykkestatus for alle');
select t.ok((select count(*) = 2 and bool_and(user_id = '00000000-0000-0000-0000-0000000000b1') from public.lesson_progress), 'mentor ser progresjon bare for brukeren som deler den');
select t.ok((select count(*) = 1 and bool_and(title = 'Delt notat') from public.notes), 'mentor ser delte notater, ikke private notater og ikke B sine');
select t.ok((select count(*) = 0 from public.quiz_attempts), 'mentor ser ikke testresultater som ikke er delt');
select t.ok((select count(*) = 0 from public.analyses), 'mentor ser ikke analyser som ikke er delt');
select t.ok((select count(*) = 0 from public.action_plans), 'mentor ser ikke slagplaner som ikke er delt');
select t.ok((select count(*) = 0 from public.plan_reflections), 'mentor ser ikke refleksjoner som ikke er delt');
select t.ok((select count(*) = 0 from public.bookmarks), 'mentor ser aldri bokmerker');
select t.ok((select count(*) = 1 from public.user_state where user_id = '00000000-0000-0000-0000-0000000000b1'), 'mentor ser siste posisjon når progresjon deles');
select t.ok(t.affected($$update public.notes set body = 'mentor endret' where id = '10000000-0000-0000-0000-000000000001'$$) = 0, 'mentor kan ikke endre studentens notat');
select t.ok(t.affected($$delete from public.lesson_progress where user_id = '00000000-0000-0000-0000-0000000000b1'$$) = 0, 'mentor kan ikke slette studentens progresjon');
select t.ok(t.affected($$update public.mentor_consent set share_quizzes = true where user_id = '00000000-0000-0000-0000-0000000000b1'$$) = 0, 'mentor kan ikke endre studentens samtykke');
select t.fails($$insert into public.lesson_progress (user_id, module_id, lesson_id) values ('00000000-0000-0000-0000-0000000000b1', 'riya', 'kilder')$$, 'mentor kan ikke legge inn progresjon for studenten');
-- Mentoren kan bruke akademiet som vanlig student.
insert into public.lesson_progress (user_id, module_id, lesson_id) values (auth.uid(), 'hjertet', 'l1');
select t.ok((select count(*) = 1 from public.lesson_progress where user_id = auth.uid()), 'mentor kan lagre sin egen progresjon som student');
commit;

-- ───────── Student A deler også analyser og slagplan, og trekker så alt tilbake ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000b1');
update public.mentor_consent set share_analyses = true, share_plans = true, share_quizzes = true where user_id = auth.uid();
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000a1');
select t.ok((select count(*) = 1 from public.analyses), 'mentor ser analysen etter at den deles');
select t.ok((select count(*) = 1 from public.action_plans) and (select count(*) = 1 from public.plan_reflections), 'mentor ser slagplan og refleksjoner etter at de deles');
select t.ok((select count(*) = 1 from public.quiz_attempts), 'mentor ser testresultater etter at de deles');
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000b1');
update public.mentor_consent set enabled = false where user_id = auth.uid();
commit;
begin;
select t.as_user('00000000-0000-0000-0000-0000000000a1');
select t.ok((select count(*) from public.lesson_progress where user_id <> auth.uid()) = 0
  and (select count(*) from public.notes) = 0
  and (select count(*) from public.analyses) = 0
  and (select count(*) from public.action_plans) = 0
  and (select count(*) from public.quiz_attempts) = 0, 'tilbaketrukket samtykke fjerner all tilgang med en gang');
commit;

-- ───────── Uverifisert konto med administratorens e-post ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000c1');
select t.ok(not public.is_mentor(), 'konto med uverifisert e-post får ikke administratorrolle');
select t.ok((select count(*) = 1 from public.profiles), 'uverifisert konto ser bare sin egen profil');
commit;

-- ───────── Gjester (anonym rolle) ─────────
begin;
set local role anon;
select t.fails($$select * from public.profiles$$, 'gjest har ingen tilgang til profiler');
select t.fails($$select * from public.notes$$, 'gjest har ingen tilgang til notater');
select t.fails($$insert into public.notes (user_id, module_id) values ('00000000-0000-0000-0000-0000000000b1', 'riya')$$, 'gjest kan ikke skrive til databasen');
select t.fails($$select public.delete_my_account()$$, 'gjest kan ikke kalle kontosletting');
commit;

-- ───────── Aktivering av slagplan ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000b1');
insert into public.action_plans (id, user_id, is_active) values ('30000000-0000-0000-0000-000000000002', auth.uid(), false);
select public.activate_plan('30000000-0000-0000-0000-000000000002');
select t.ok((select count(*) = 1 from public.action_plans where is_active) and (select is_active from public.action_plans where id = '30000000-0000-0000-0000-000000000002'), 'ny slagplan aktiveres, og den gamle beholdes som tidligere plan');
select t.ok((select count(*) = 2 from public.action_plans), 'tidligere slagplan er ikke slettet');
commit;

-- ───────── Sletting av egen konto ─────────
begin;
select t.as_user('00000000-0000-0000-0000-0000000000b2');
select public.delete_my_account();
commit;
select t.ok((select count(*) = 0 from auth.users where id = '00000000-0000-0000-0000-0000000000b2'), 'brukeren kan slette sin egen konto');
select t.ok((select count(*) from public.notes where user_id = '00000000-0000-0000-0000-0000000000b2') = 0
  and (select count(*) from public.analyses where user_id = '00000000-0000-0000-0000-0000000000b2') = 0
  and (select count(*) from public.profiles where id = '00000000-0000-0000-0000-0000000000b2') = 0, 'alle data for slettet konto er fjernet');
select t.ok((select count(*) = 3 from public.profiles), 'andre brukeres data er urørt etter kontosletting');

\echo 'ALLE RLS-TESTER BESTÅTT'
