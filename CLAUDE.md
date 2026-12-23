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
- **Hjerteakademiet 2.0** (Google-innlogging, Supabase-database, «Min reise», notatbok, analysehistorikk, mentorsamtykke og mentorpanel) er implementert – se «Brukersystem» nedenfor.
- **Utenfor omfang (skal ikke bygges):** chat/meldinger/video mellom mentor og elev, CMS for innhold, språkvelger/oversettelser, administrasjon av flere mentorer i UI.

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
CI=true yarn test --watchAll=false src/data src/journey # analysemotoren + reise-modellen
CI=false yarn build
```
- **`yarn install` kan feile** fordi `@emergentbase/overlay` og `@emergentbase/visual-edits` (devDependencies) lastes fra `assets.emergent.sh`. Den adressen er blokkert i skymiljøet.
  - `craco.config.js` tåler at pakkene mangler.
  - Kjør i så fall en kopi utenfor repoet der de to pakkene er fjernet fra `package.json`. Ikke commit den endringen uten avtale.
- **Bilder:** Alle illustrasjonene kommer fra `images.unsplash.com`, via `data/images.js`. Skymiljøet «hjertets-vei» tillater den adressen.

## Personvern (fast beslutning)
- `public/index.html` skal **ikke** inneholde sporingsskript. PostHog, som tok opp økter til `ap.emergent.sh`, og `emergent-main.js` er fjernet med vilje. Ikke legg dem tilbake.
- **Gjester:** Analysesvarene og alt annet forlater aldri nettleseren. Ingenting om gjester lagres i databasen.
- **Innloggede brukere:** Dataene lagres i brukerens egen konto i Supabase, beskyttet av RLS. Mentoren ser bare kategorier brukeren har samtykket til, aldri private notater eller bokmerker.
- **Hemmeligheter:** Bare Supabase-URL og anon-nøkkel i frontend (`frontend/.env.local`, ignorert av git). Service-role-nøkkel og Google-hemmelighet skal aldri i frontend eller GitHub.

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
- **localStorage-nøkler:** `hjerteanalyse:v1` (`{draft, submitted}`) og `hjerteanalyse:plan:v1` (avkrysninger). **Ikke gi dem nytt navn.** Endres formatet, må eksisterende data konverteres. I 2.0 leses de fortsatt (konverteres til analyse + aktiv plan i gjestemodus), og siste analyse/utkast/avkrysninger speiles tilbake dit, så eldre data aldri går tapt.
- **Algoritmen er låst:** `data/analysis.js` (spørsmål, skala, beregning, terskler, prioritering, `buildPlan`) skal ikke endres. Historikk, flere planer og refleksjoner ligger i reise-laget rundt den.
- **Utskrift:** `window.print()` brukes. I tillegg kan rapporten lastes ned som frittstående HTML-fil, og der brukes `claude.use("downloads")` når siden kjører som claude.ai-artefakt.
- **Designfasit:** Eierens referansebilder (intro, spørsmål, rapport, slagplan) ble brukt som visuell fasit.

## Brukersystem (Hjerteakademiet 2.0)
- **Oppsett:** `docs/SUPABASE-OPPSETT.md` (Supabase gratisplan + Google OAuth). Miljøvariabler: `frontend/env.example` → `frontend/.env.local`.
- **Tre moduser** (`frontend/src/journey/config.js`):
  - *Gjest* (ingen konfigurasjon eller ikke innlogget): full tilgang, midlertidig lagring i `sessionStorage` (`hjerteakademi:gjest:v1`). Innlogging tvinges aldri. Ved innlogging tilbys overføring til kontoen (ingenting overskrives).
  - *Sky* (`REACT_APP_SUPABASE_URL` + `REACT_APP_SUPABASE_ANON_KEY`): Google via Supabase Auth (PKCE). Alle endringer lagres som operasjoner i en kø med nye forsøk (`journey/cloud.js`).
  - *Demo* (`REACT_APP_DEMO_MODE=true`): **kun** for den private forhåndsvisningen. Fiktive brukere, simulert innlogging, tydelig banner, ingen databaseforbindelse (`sessionStorage` `hjerteakademi:demo:v1`). Skal aldri settes i en ekte publisering.
- **Datamodell:** `journey/model.js` – én tilstand og rene operasjoner (`apply`) + selektorer (progresjon, statistikk, planvisning, delt visning). Modul/leksjons-ID-er er slugene i dataene; antall leksjoner beregnes fra dataene (140), aldri hardkodet.
- **Progresjon:** En leksjon er fullført bare når brukeren markerer den. En modul er fullført når alle leksjoner er markert **og** kunnskapstesten er bestått (≥ 5/10).
- **Ruter:** `/logg-inn`, `/min-reise` (+ `/moduler`, `/tester`, `/notater`, `/bokmerker`, `/utvikling`), `/konto`, `/hjerteanalyse/historikk`, `/mentorpanel` (`?bruker=<id>`).
- **Database:** `supabase/migrations/20261212000000_hjerteakademi_brukersystem.sql`. Tabeller: `profiles`, `mentor_allowlist`, `user_roles`, `mentor_consent`, `user_state`, `lesson_progress`, `quiz_attempts`, `notes`, `bookmarks`, `analyses`, `action_plans`, `plan_reflections`. RLS på alle.
- **Roller:** Administrator/mentor avgjøres i databasen (`mentor_allowlist` → `user_roles` via trigger, bare med bekreftet e-post; `is_mentor()`, `mentor_can()`). Frontend viser bare menyvalget; tilgangen håndheves av RLS. Eneste admin i v1 er eierens Google-konto (står i migrasjonen). Flere mentorer: legg til rader i `mentor_allowlist`.
- **Samtykke:** Kategoriene `progress`, `quizzes`, `notes`, `analyses`, `plans` er av som standard. Mentoren har kun lesetilgang.
- **Tester:**
  - RLS (55 påstander): `PGHOST=… PGPORT=… PGUSER=postgres supabase/tests/run.sh` (lokal PostgreSQL; kjøres både med og uten Supabase sin automatiske API-tilgang; `00_stub_supabase.sql` etterligner Supabase og kjøres aldri i Supabase).
  - Skymodus gjennom appen mot PostgREST: `supabase/tests/e2e/README.md`.
- **API-rettigheter:** Migrasjonen gir eksplisitte `grant`-er til `authenticated` per tabell og er ikke avhengig av automatisk API-tilgang (slått av i prosjektet `hjerteakademiet-dev`). Nye tabeller må få egne `grant`-er og RLS.

## Prosjektstatus (per 23.12.2026)
- **GitHub:** Hjerteakademiet 2.0 er merget til `main` (PR #3, `fcbccc2`, 16.12.2026). Repoet er **offentlig**.
- **Supabase:** Prosjektet `hjerteakademiet-dev` (gratisplan, automatisk API-tilgang av, automatisk RLS på). Migrasjonen i `supabase/migrations/` er den eneste databaseendringen. Endringer gjort direkte i Supabase-dashbordet må også legges inn som en ny migrasjonsfil.
- **Netlify:** Eieren har en fungerende utviklingsversjon. Byggeinnstillinger og miljøvariabler ligger i Netlify, ikke i repoet (ingen `netlify.toml`). Hvilken commit som er publisert, kan bare kontrolleres i Netlify under «Deploys».
- **Implementert:** alt i «Hjerteanalysen» og «Brukersystem» over. Det gjelder gjestemodus, Google-innlogging, Min reise, progresjon, testhistorikk, notatbok, bokmerker, analysehistorikk, flere slagplaner med refleksjoner, mentorsamtykke, mentorpanel og kontoinnstillinger.
- **Automatiske tester:** Siste kjøring 23.12.2026.
  - Jest: 14/14 består.
  - RLS: 55 påstander består, både med og uten automatisk API-tilgang.
  - Skymodus e2e mot PostgREST: 55/55 består.
  - Produksjonsbygg: kompilerer.
  - Gjest- og demotestene i nettleseren (Playwright) ligger utenfor repoet. En ustabil notatsjekk skyldtes testen, som skrev før det nye notatet var tegnet opp. Testen venter nå på det tomme notatet og består 12/12.
- **Manuelle tester:** Eierens manuelle tester mot Netlify og `hjerteakademiet-dev`, for eksempel ekte Google-innlogging, er ikke dokumentert her ennå. Før dem inn når de er gjennomført.

## Gjenværende sikkerhetsoppgaver
1. **Offentlig repo:** Eierens e-post står i migrasjonen og i `supabase/tests/01_rls_test.sql`, og historikken inneholder Emergents gamle `.env`-filer og PostHog-nøkkelen. `.env`-filene har bare `localhost` uten passord og en forhåndsvisningsadresse, og PostHog-nøkkelen er en offentlig klientnøkkel. Vurder å gjøre repoet privat. Eventuell sletting fra historikken krever omskriving og avtale med eieren.
2. **Supabase:** Bekreft at migrasjonen med eksplisitte `grant`-er (commit `562d904`) er den som er kjørt, og gå gjennom «Advisors → Security».
3. **Netlify:** Bare `REACT_APP_SUPABASE_URL` og `REACT_APP_SUPABASE_ANON_KEY` skal være satt. `REACT_APP_DEMO_MODE` skal aldri settes der. Netlify-adressen må stå i Supabase sine redirect-URL-er og i Googles «Authorized JavaScript origins».
4. **Google OAuth:** Samtykkeskjermen står i «Testing» til appen skal brukes av andre. Client secret skal bare ligge i Supabase.
5. **Testhemmeligheten** i `supabase/tests/e2e/` er en lokal testverdi og ikke en ekte nøkkel.

## Neste fase
- **Muhāsabah:** Startes på en ny `claude/*`-branch fra oppdatert `main`.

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
- **Forhåndsvisningen bygges i demomodus** (`REACT_APP_DEMO_MODE=true`), siden ekte Google-innlogging ikke kan kjøre i artefaktvisningen.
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
