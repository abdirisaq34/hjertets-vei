#!/usr/bin/env bash
set -e
export PGHOST=/var/tmp/pgtest PGPORT=54329 PGUSER=postgres
psql -q -d hjerteakademi_e2e <<'SQL'
delete from auth.users;
insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111','mentor@eksempel.no',now(),'{"full_name":"Test Mentor"}'),
 ('22222222-2222-2222-2222-222222222222','elev.a@eksempel.no',now(),'{"full_name":"Elev Amina"}'),
 ('33333333-3333-3333-3333-333333333333','elev.b@eksempel.no',now(),'{"full_name":"Elev Bilal"}');
SQL
