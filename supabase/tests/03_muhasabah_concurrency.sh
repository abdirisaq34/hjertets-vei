#!/usr/bin/env bash
# Samtidighet: lagring (flere faner/enheter) mot tilbaketrekking av samtykke.
# Kjøres av run.sh etter SQL-testene, med to samtidige databaseøkter per scenario.
# Den som starter først, holder transaksjonen åpen i 2 sekunder. Det er lengre enn
# PostgreSQL sin deadlock_timeout (1 s), så en eventuell deadlock ville blitt
# oppdaget og rapportert som feil.
set -uo pipefail
DB="$1"
U=00000000-0000-0000-0000-0000000000c1
M=00000000-0000-0000-0000-0000000000e1
E=00000000-0000-0000-0000-0000000000c9
T=$(mktemp -d)
FAIL=0
q() { psql -X -q -tA -v ON_ERROR_STOP=1 -d "$DB" -c "$1"; }
as_user() {
  psql -X -q -tA -v ON_ERROR_STOP=1 -d "$DB" >"$2" 2>&1 <<SQL
set role authenticated;
set request.jwt.claim.sub = '$U';
$1
SQL
}
ok() { if [ "$1" = "1" ]; then echo "  OK  $2"; else echo "  FEIL: $2"; FAIL=1; fi; }
reset() {
  q "delete from public.muhasabah_entries where user_id = '$U'; delete from public.muhasabah_goals where user_id = '$U';
     update public.user_state set muhasabah_consent_at = now(), last_module = null where user_id = '$U';
     insert into public.muhasabah_entries (id, user_id, entry_date, kind, status, title) values ('$E', '$U', current_date, 'fri', 'ferdig', 'E');
     insert into public.muhasabah_shares (entry_id, mentor_id, user_id) values ('$E', '$M', '$U');"
}
# $1 = første økt (holder låsen), $2 = andre økt (starter 0,7 s senere)
race() {
  as_user "$1" "$T/a" & local pa=$!
  sleep 0.7
  as_user "$2" "$T/b"; RB=$?
  wait $pa; RA=$?
  if grep -qi deadlock "$T/a" "$T/b"; then DL=1; else DL=0; fi
}
count() { q "select (select count(*) from public.muhasabah_entries where user_id = '$U') + (select count(*) from public.muhasabah_goals where user_id = '$U') + (select count(*) from public.muhasabah_shares where user_id = '$U')"; }

q "insert into auth.users (id, email, email_confirmed_at) values ('$U', 'mu.samtidig@example.org', now()) on conflict do nothing;
   insert into public.user_state (user_id) values ('$U') on conflict do nothing;" >/dev/null

WITHDRAW_DIRECT="begin; update public.user_state set muhasabah_consent_at = null where user_id = '$U'; select pg_sleep(2); commit;"
WITHDRAW_RPC="begin; select public.muhasabah_withdraw(); select pg_sleep(2); commit;"
INSERT_NEW="insert into public.muhasabah_entries (user_id, entry_date, kind, title) values ('$U', current_date, 'fri', 'Ny fane');"
UPSERT_E="insert into public.muhasabah_entries (id, user_id, entry_date, kind, status, title) values ('$E', '$U', current_date, 'fri', 'ferdig', 'Autolagret') on conflict (id) do update set title = excluded.title;"
GOAL_UPSERT="insert into public.muhasabah_goals (id, user_id, title) values ('00000000-0000-0000-0000-0000000000c8', '$U', 'Mål') on conflict (id) do update set title = excluded.title;"

echo "── Muhāsabah: samtidighet ──"
reset; race "$WITHDRAW_DIRECT" "$INSERT_NEW"
ok $(( RA == 0 && RB != 0 && DL == 0 )) "direkte tilbaketrekking først: samtidig ny refleksjon venter og avvises (ingen deadlock)"
ok $(( $(count) == 0 )) "  … ingen refleksjoner, mål eller delinger blir liggende"

reset; race "$WITHDRAW_RPC" "$UPSERT_E"
ok $(( RA == 0 && RB != 0 && DL == 0 )) "muhasabah_withdraw() først: samtidig autolagring (upsert av eksisterende) avvises (ingen deadlock)"
ok $(( $(count) == 0 )) "  … alt er slettet"

reset; race "begin; $UPSERT_E select pg_sleep(2); commit;" "update public.user_state set muhasabah_consent_at = null where user_id = '$U';"
ok $(( RA == 0 && RB == 0 && DL == 0 )) "autolagring først (upsert holder raden): tilbaketrekking venter og lykkes (ingen deadlock)"
ok $(( $(count) == 0 )) "  … også den nettopp lagrede refleksjonen er slettet"

reset; race "begin; update public.muhasabah_entries set title = 'PATCH' where id = '$E'; select pg_sleep(2); commit;" "select public.muhasabah_withdraw();"
ok $(( RA == 0 && RB == 0 && DL == 0 )) "PATCH av refleksjon først: tilbaketrekking venter og lykkes (ingen deadlock)"
ok $(( $(count) == 0 )) "  … alt er slettet"

reset; race "begin; $GOAL_UPSERT select pg_sleep(2); commit;" "select public.muhasabah_withdraw();"
ok $(( RA == 0 && RB == 0 && DL == 0 )) "lagring av mål først: tilbaketrekking venter og lykkes (ingen deadlock)"
ok $(( $(count) == 0 )) "  … målet er slettet"

reset; race "begin; $UPSERT_E select pg_sleep(2); commit;" "$INSERT_NEW"
ok $(( RA == 0 && RB == 0 && DL == 0 )) "to faner lagrer samtidig: begge lykkes"
ok $(( $(count) == 3 )) "  … begge refleksjonene og delingen er lagret"

reset; race "begin; $UPSERT_E select pg_sleep(2); commit;" "update public.user_state set last_module = 'riya' where user_id = '$U';"
ok $(( RA == 0 && RB == 0 && DL == 0 )) "vanlig user_state-oppdatering (siste leksjon) samtidig med lagring: begge lykkes"
ok $(( $(count) == 2 )) "  … Muhāsabah-data er urørt"
ok $( [ "$(q "select last_module from public.user_state where user_id = '$U'")" = "riya" ] && echo 1 || echo 0 ) "  … user_state er oppdatert"

q "delete from auth.users where id = '$U'" >/dev/null
rm -rf "$T"
if [ "$FAIL" = 0 ]; then echo "ALLE MUHĀSABAH-SAMTIDIGHETSTESTER BESTÅTT"; else echo "SAMTIDIGHETSTESTER FEILET"; exit 1; fi
