#!/usr/bin/env bash
# Kjører migrasjonen og RLS-testene mot en tom, lokal PostgreSQL-database.
# Bruk: PGHOST=... PGPORT=... PGUSER=postgres supabase/tests/run.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DB="${TEST_DB:-hjerteakademi_test}"
psql -q -v ON_ERROR_STOP=1 -d postgres -c "drop database if exists $DB" -c "create database $DB"
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f tests/00_stub_supabase.sql
for f in migrations/*.sql; do psql -q -v ON_ERROR_STOP=1 -d "$DB" -f "$f"; done
psql -q -v ON_ERROR_STOP=1 -d "$DB" -f tests/01_rls_test.sql 2>&1 | sed 's/^psql:[^ ]* NOTICE:  /  /'
