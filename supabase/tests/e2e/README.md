# Ende-til-ende-test av skymodus (lokalt)

Tester appens **ekte** datalag (supabase-js) mot migrasjonen og RLS-reglene i en lokal
PostgreSQL via PostgREST. Kun Google-innloggingen erstattes: testen legger en lokalt
signert JWT-økt i nettleseren, slik Supabase Auth gjør etter innlogging. Alt her er
**kun for lokal testing** og brukes aldri i produksjon. JWT-hemmeligheten er en
testverdi uten betydning utenfor denne testen.

Testbrukerne er fiktive (`@eksempel.no`), og testen legger `mentor@eksempel.no` i
mentorlisten i testdatabasen.

## Fremgangsmåte
1. Lag databasen `hjerteakademi_e2e`: `00_stub_supabase.sql` + migrasjonene, og legg til
   `insert into mentor_allowlist values ('mentor@eksempel.no','admin');`. Kjør så `reset.sh`.
2. Start PostgREST (v12) med `pgrst.conf`.
3. Lag en anon-nøkkel: `node -e "import('./jwt.mjs').then(m=>console.log(m.sign({role:'anon',exp:2000000000})))"`.
4. Bygg frontend med `REACT_APP_SUPABASE_URL=http://localhost:8787` og
   `REACT_APP_SUPABASE_ANON_KEY=<nøkkelen>`, og start `node proxy.mjs <byggmappe>`
   (serverer appen og videresender `/rest/v1` til PostgREST på samme origin).
5. `ANON_KEY=<nøkkelen> PW_FROM=<mappe der playwright kan require-es>/ node cloud.e2e.mjs`
6. Muhāsabah: kjør `reset.sh` på nytt, deretter
   `ANON_KEY=<nøkkelen> PW_FROM=<…>/ node muhasabah.e2e.mjs`

Testen dekker: overføring av gjestedata ved innlogging, lagring av all fremgang,
synkronisering til en ny enhet, at nye analyser ikke overskriver gamle, at vanlige
brukere ikke når mentorpanelet eller andres data (heller ikke direkte mot API-et),
at mentoren bare ser samtykkede kategorier og aldri private notater, at tilbaketrukket
samtykke virker umiddelbart, og at sletting av konto fjerner alle data.

`muhasabah.e2e.mjs` dekker: gjestemodus (kun `sessionStorage`, ingenting i databasen),
eget samtykke før lagring, overføring av gjesterefleksjoner, kort/grundig/fri modus,
flere nafs-situasjoner, sykdomskort, intensjoner som blir mål, autolagring av utkast,
redigering og sletting, kalender, ukentlig refleksjon, mål (utsatt/gjennomført), Min reise,
ny enhet, kontoseparasjon direkte mot API-et, at generelt mentorsamtykke ikke gir tilgang,
eksplisitt deling og tilbaketrekking, at utkast ikke kan deles, mobil uten horisontal
rulling, etiketter på skjemafelt, tilbaketrukket samtykke (sletter alt) og at ingen
refleksjonstekst ligger igjen etter utlogging.
