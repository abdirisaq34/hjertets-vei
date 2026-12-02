# Hjerteakademiet – Tazkiyah al-Nafs

Et digitalt undervisningstilbud tilknyttet Halden Moské. Ren frontend (React), uten backend, database eller innlogging.

## Struktur
- `frontend/src/data/` – alt undervisningsinnhold (moduler, leksjoner, quizer, koranvers, hadither, bøker, bilder)
  - `meta.js` – de elleve modulene
  - `module01.js` – introduksjonsmodulen (10 leksjoner + quiz)
  - `diseasesA/B/C.js` – de ti hjertesykdommene (13 deler, 3 kurer og 10 quizspørsmål hver)
  - `sources.js` – koranvers og hadither (gjenbrukes på tvers av moduler)
  - `books.js` – de fire bøkene med PDF-lenker
  - `images.js` – alle illustrasjoner (bytt URL her for å erstatte bilder)
- `frontend/src/components/` – gjenbrukbare komponenter (meny, sidepanel, sitatfelt, diagrammer, quiz)
- `frontend/src/pages/` – felles sidemaler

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
