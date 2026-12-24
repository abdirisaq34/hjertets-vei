#!/usr/bin/env bash
# Kjører migrasjonen og RLS-testene mot en tom, lokal PostgreSQL-database,
# både med og uten Supabase sin automatiske API-tilgang til nye tabeller.
# Bruk: PGHOST=... PGPORT=... PGUSER=postgres supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DB="${TEST_DB:-hjerteakademi_test}"
for AUTO in off on; do
  echo "── Automatisk API-tilgang: $AUTO ──"
  psql -q -v ON_ERROR_STOP=1 -d postgres -c "drop database if exists $DB" -c "create database $DB"
  psql -q -v ON_ERROR_STOP=1 -v auto_grants=$AUTO -d "$DB" -f tests/00_stub_supabase.sql
  for f in migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
  for t in tests/0[1-9]_*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$t" 2>&1 | sed "s/^psql:[^ ]* NOTICE:  /  /"; done
  for t in tests/0[1-9]_*.sh; do bash "$t" "$DB"; done
done
