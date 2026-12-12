# Hjerteakademiet – Tazkiyah al-Nafs

Et digitalt undervisningstilbud fra Dawah Teamet. React-frontend med valgfri Google-innlogging og database via Supabase. Uten oppsett fungerer alt i gjestemodus.

## Struktur
- `frontend/src/data/` – alt undervisningsinnhold (moduler, leksjoner, quizer, koranvers, hadither, bøker, bilder)
  - `meta.js` – de elleve modulene
  - `module01.js` – introduksjonsmodulen (10 leksjoner + quiz)
  - `diseasesA/B/C.js` – de ti hjertesykdommene (13 deler, 3 kurer og 10 quizspørsmål hver)
  - `sources.js` – koranvers og hadither (gjenbrukes på tvers av moduler)
  - `books.js` – de fire bøkene med PDF-lenker
  - `images.js` – alle illustrasjoner (bytt URL her for å erstatte bilder)
  - `analysis.js` – hjerteanalysen: 50 utsagn, analysemotor, sammenhenger, anbefalinger og 30-dagers slagplan (test: `analysis.test.js`)
- `frontend/src/components/` – gjenbrukbare komponenter (meny, sidepanel, sitatfelt, diagrammer, quiz)
- `frontend/src/pages/` – felles sidemaler

## Hjerteanalyse
Menypunktet «Hjerteanalyse» (`/#/hjerteanalyse`) gir en egenvurdering med 50 utsagn (skala 1–5 og «usikker / ikke relevant»), en personlig rapport (hjertekart, resultater, prioriterte områder, sammenhenger, refleksjonsspørsmål, anbefalinger) og en 30-dagers slagplan med avkrysning. Rapport og plan kan skrives ut, lagres som PDF eller lastes ned som HTML-fil.

For gjester lagres svarene kun i brukerens egen nettleser og sendes ingen steder. Innloggede brukere får analysene lagret i sin egen konto, med analysehistorikk, sammenligning og flere slagplaner.

## Min reise, innlogging og mentor (2.0)
- **Min reise** (`/#/min-reise`): personlig oversikt med progresjon per modul og leksjon, testhistorikk, notatbok, bokmerker, analysehistorikk, slagplan og utvikling over tid.
- **Innlogging** (`/#/logg-inn`) med Google via Supabase er valgfri – akademiet kan brukes fullt ut som gjest.
- **Mentorpanel** (`/#/mentorpanel`): kun for administrator, med lesetilgang til det brukerne selv har samtykket til å dele.
- Oppsett: `docs/SUPABASE-OPPSETT.md`. Database og sikkerhetsregler: `supabase/migrations/`. Tester: `supabase/tests/`.

## Lokal kjøring
```
cd frontend
yarn install
yarn start
```

## Bygg for statisk hosting
```
cd frontend
yarn build
```
Last opp innholdet i `frontend/build/` til en hvilken som helst statisk vert (Netlify, Vercel, GitHub Pages, webhotell). Appen bruker hash-ruting (`/#/moduler`), så ingen serverkonfigurasjon trengs.

## Faglig kontroll
Innholdet er originale norske undervisningstekster og bør gjennomgås av en kvalifisert lærer før offisiell publisering. Hadither markert «bør kontrolleres» skal verifiseres særskilt. PDF-filene kunne ikke åpnes automatisk under utviklingen; derfor oppgis ingen sidetall.
