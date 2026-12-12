# CLAUDE.md – Dawah Teamets Hjerteakademi

Prosjektkontekst og faste beslutninger for videreutvikling. Les dette før du endrer noe.

## Prosjektet
- **Navn og eier:** «Dawah Teamets Hjerteakademi – Tazkiyah al-Nafs». Akademiet tilhører **Dawah Teamet**, ikke Halden Moské.
- **Språk:** Hele brukergrensesnittet er på norsk bokmål. Svar eieren på norsk.
- **Opprinnelse:** Bygget i Emergent og eksportert til GitHub. Det kjører nå uavhengig av Emergent.

## Arbeidsregler
- **Ikke endre** design, undervisningsinnhold eller funksjonalitet uten at det er bedt om det. Ikke redesign.
- **Ikke rediger undervisningsteksten** (moduler, leksjoner, quizer, koranvers, hadither) på eget initiativ. Hadither merket «bør kontrolleres» skal verifiseres faglig, ikke omskrives.
- **Git:** Arbeid på en `claude/*`-branch, og lag Pull Request mot `main`. Push aldri direkte til `main`, og merge aldri selv.
- **Tjenester:** Ikke aktiver betalte tjenester, og ikke publiser offentlig.
- **Ikke implementert ennå** (står i backloggen, gjøres bare på forespørsel): Google-innlogging, database, backend, administrasjonspanel og «Min reise»-dashbord.

## Arkitektur
- **Frontend:** React 19 med Create React App og craco, Tailwind og `HashRouter`. Adressene har formen `/#/moduler`.
- **Innhold:** Alt ligger som data i `frontend/src/data/`.
  - `meta.js` og `module01.js`.
  - `diseasesA/B/C.js` med de ti sykdomsmodulene.
  - `sources.js` med koranvers og hadither.
  - `books.js` og `images.js`.
  - `analysis.js` med hjerteanalysen.
- **Sidemaler:** Ligger i `frontend/src/pages/`, og gjenbrukbare komponenter ligger i `frontend/src/components/`.
- **`backend/` er ikke i bruk.** Det er Emergents FastAPI- og MongoDB-mal, og frontend kaller den aldri. Den trengte `MONGO_URL` og `DB_NAME`, men `.env` ble ikke med i eksporten.
- **Omfang:** 167 sider og 11 moduler.
  - Modul 1 har 10 leksjoner. Modulene 2–11 har 13 deler hver, og 30 kurer til sammen.
  - Det er 11 kunnskapstester med 10 spørsmål hver, og beståttgrensen er 5 av 10.
  - I tillegg kommer hjerteanalysens 5 ruter.

## Kjøring, test og bygg
```bash
cd frontend && yarn install
yarn start                                  # http://localhost:3000
CI=true yarn test --watchAll=false src/data # tester for analysemotoren
CI=false yarn build
```
- **`yarn install` kan feile** fordi `@emergentbase/overlay` og `@emergentbase/visual-edits` (devDependencies) lastes fra `assets.emergent.sh`. Den adressen er blokkert i skymiljøet.
  - `craco.config.js` tåler at pakkene mangler.
  - Kjør i så fall en kopi utenfor repoet der de to pakkene er fjernet fra `package.json`. Ikke commit den endringen uten avtale.
- **Bilder:** Alle illustrasjonene kommer fra `images.unsplash.com`, via `data/images.js`. Skymiljøet «hjertets-vei» tillater den adressen.

## Personvern (fast beslutning)
- `public/index.html` skal **ikke** inneholde sporingsskript. PostHog, som tok opp økter til `ap.emergent.sh`, og `emergent-main.js` er fjernet med vilje. Ikke legg dem tilbake.
- **Analysesvarene forlater aldri nettleseren.** De lagres bare i `localStorage`, og ingenting sendes til eksterne tjenester.

## Hjerteanalysen
- **Ruter:** `/hjerteanalyse` (intro), `/sporsmal`, `/rapport`, `/slagplan` og `/utskrift`, alle under `/hjerteanalyse`.
- **Filer:**
  - `data/analysis.js` er motoren, og `data/analysis.test.js` har testene.
  - `pages/Analysis.jsx` inneholder introen og egenvurderingen.
  - `pages/AnalysisReport.jsx` inneholder rapporten, slagplanen, utskriften og eksporten.
  - `components/AnalysisViz.jsx` inneholder radar, tabell, prioriteringer og hjerteillustrasjonen.
- **Spørsmålene:** De 50 spørsmålene fra Emergent er beholdt ordrett. Hver sykdom har 5 utsagn, og hvert utsagn har et undertema (`SUBS`).
- **Svarskala:** 1–5 pluss «Usikker / ikke relevant» (`UNSURE = "u"`). Usikre svar teller som besvart, men holdes utenfor beregningen. Et område trenger minst 3 tallsvar.
- **Nivåer:** Fem nivåer fra `LEVELS` (Lite → Høy). Fra snitt 2,6 regnes et område som prioritert, og høyst 3 prioriteres.
  - Uten forhøyede områder lages en plan for vedlikehold.
  - Snittet vises med én desimal, slik referansebildene viser, merket som «gjennomsnittet av dine egne svar».
- **Forbehold er påkrevd:** Analysen er selvrefleksjon, ikke en vurdering av hjertets tilstand, tro eller forholdet til Allah. Unngå bastante diagnoser og falsk presisjon.
- **Slagplanen:** 30 dager fordelt på 4 ukefaner (1–7, 8–14, 15–21, 22–30). Hver dag har handling, refleksjon og eventuelt lesning, og ingen dag gjentar en tidligere (dette er testet). Sekundære områder er vevd inn i uke 2–4.
- **localStorage-nøkler:** `hjerteanalyse:v1` (`{draft, submitted}`) og `hjerteanalyse:plan:v1` (avkrysninger). **Ikke gi dem nytt navn.** Endres formatet, må eksisterende data konverteres.
- **Utskrift:** `window.print()` brukes. I tillegg kan rapporten lastes ned som frittstående HTML-fil, og der brukes `claude.use("downloads")` når siden kjører som claude.ai-artefakt.
- **Designfasit:** Eierens referansebilder (intro, spørsmål, rapport, slagplan) ble brukt som visuell fasit.

## Designidentitet
- **Farger:** Mørk smaragd `#062C24` og `#031C17`, gull `#C9A45C` og `#E8C77F`, krem `#FAF3E4` og `#F3E8D2`. Tokens finnes i `tailwind.config.js` og `index.css`.
- **Skrift:** Cormorant Garamond for titler, Alegreya for brødtekst og Amiri for arabisk (`.ar`, RTL).
- **Komponentklasser:** `card-parch`, `card-em`, `panel`, `btn-gold`, `btn-em`, `btn-line`, `btn-ghost`, `badge`, `eyebrow`, `goldline`, `tone`, `arch` og det geometriske mønsteret `--pat`.

## Privat forhåndsvisning (claude.ai-artefakt)
- **Lenke:** https://claude.ai/artifact/TLu6zfEbryedC3xpiNrNoV (slug `d554d8bb-f7ee-4209-9eab-b3ea4128e854`). Den er privat for eieren. Oppdater den på samme lenke, og ikke lag en ny.
- **Bygg forhåndsvisningen fra en kopi**, ikke i repoet:
  1. Kjør med `PUBLIC_URL=.`.
  2. I kopien skriver du om `u()` i `images.js` til `./img/<id>.jpg`, og legger de 15 Unsplash-bildene ved under `img/`. Artefakter kan ikke laste eksterne bilder.
  3. Legg til `<meta name="claude:search">` i `index.html`.
  4. Last opp `index.html`, `static/js/*.js`, `static/css/*.css` og `img/*.jpg` med `mode: replace`.
- **Kapabiliteten `downloads`** er deklarert. `window.print` er blokkert i visningen.

## Kjente svakheter (fra Emergents gjennomgang, ikke rettet)
Detaljer står i `.emergent/testing/shards/shard_review/run-report.json`.
- **Kort tekst:** Mange sykdomsmoduler har korte undervisningsdeler.
- **Søket:** Det finner ikke ord inne i koran- og hadith-sitater, og viser høyst 15 treff.
- **Mobil:** Sidemenyen forblir åpen etter at man har valgt en leksjon.
- **GitHub Pages:** Mangler `homepage`/`PUBLIC_URL` for publisering under en undermappe.
- **Kildelister:** De mangler referanser som bare står i brødteksten.
- **Om-siden:** Den kan blande sammen to lærde som begge heter Ibn Qudamah.
- **PDF-kildene:** De er ikke gjennomgått, og derfor oppgis ingen sidetall.
