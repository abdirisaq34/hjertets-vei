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
- **Hjerteakademiet 3.0 – Muhāsabah** er implementert på branchen `claude/muhasabah` – se «Muhāsabah» nedenfor.
- **Hjerteakademiet 4.0 – flerspråklig** (nb/en/so) er implementert på `claude/focused-sagan-8wnihn` – se «Flerspråklighet» nedenfor.
- **Utenfor omfang (skal ikke bygges):** chat/meldinger/video mellom mentor og elev, CMS for innhold, administrasjon av flere mentorer i UI.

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
CI=true yarn test --watchAll=false src/i18n src/data src/journey src/muhasabah # i18n, analysemotoren, reise- og muhāsabah-modellen
yarn i18n:sjekk                             # oversettelsesdekning → docs/I18N-DEKNING.md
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

## Muhāsabah (Hjerteakademiet 3.0)
- **Formål:** Praktisk selvrefleksjon med håp, ansvar, takknemlighet, tawbah og gradvis forbedring. Verktøyet vurderer **aldri** tro, iman, spiritualitet eller hjertets tilstand, og stiller ingen diagnose. Ingen poeng, streaks, rangering, belønninger eller røde «tapte» dager. Ingen ekstern AI.
- **Ruter:** `/muhasabah` (oversikt + hero), `/om`, `/dagens` (`?id`, `?dato`, `?modus=kort|grundig|fri`), `/dagbok` (`?id`), `/kalender` (`?dag`), `/ukentlig` (`?uke`), `/mal`. Alle ligger under `/muhasabah`. Menyvalg i hovedmenyen og i Min reise, og et kort på Min reise-oversikten.
- **Filer:**
  - `data/muhasabah.js`: innhold (10 områder med spørsmålene eieren ga, 5 korte og 7 ukentlige spørsmål, nafs-modellen, nafs-kort og intro). Sykdomskortene bygges fra eksisterende moduldata (`intro`, `selfQ`, kurer).
  - `muhasabah/model.js`: rene operasjoner og selektorer. Testene ligger i `model.test.js`.
  - `muhasabah/store.js` (gjest/demo/Supabase), `muhasabah/MuhasabahProvider.jsx`, `muhasabah/demo.js` (fiktive data).
  - `components/Muhasabah.jsx` og `pages/Muhasabah.jsx` + `pages/MuhasabahReflect.jsx`.
- **Moduser:** Kort (5 spørsmål), Grundig (10 områder, nafs-modellen Situasjon → Impuls → Mitt valg → Lærdom → Neste handling med flere situasjoner, sykdomskort, opptil 3 intensjoner som blir daglige mål for neste dag når refleksjonen fullføres) og Fri. Alle spørsmål er frivillige, og utkast autolagres.
- **Slagplanen:** `PlanFocus` leser aktiv plan via `planView` (ingen kopi av data, ingen endring i algoritmen). Muhāsabah virker uten hjerteanalyse.
- **Lagring:**
  - *Gjest:* bare `sessionStorage` (`hjerteakademi:muhasabah:gjest:v1`), aldri `localStorage` eller databasen. Ved innlogging tilbys overføring, men først etter samtykke.
  - *Innlogget:* lagres bare etter **eget samtykke** (`user_state.muhasabah_consent_at`), atskilt fra mentorsamtykket. Uten samtykke finnes teksten bare i minnet. Tilbaketrekking (`muhasabah_withdraw()`) sletter alle refleksjoner, mål og delinger.
  - *Demo:* `sessionStorage` `hjerteakademi:muhasabah:demo:v1`.
  - Ved utlogging eller kontobytte tømmes tilstanden og gjeste- og demonøklene.
  - Mangler migrasjonen i skyen, vises «ikke aktivert i databasen», og ingenting lagres permanent.
- **Mentordeling:** Eleven kan dele én bestemt **ferdig** refleksjon med én autorisert mentor (`muhasabah_shares`). Dialogen viser hvilken refleksjon og hvilket innhold som deles, hvilken mentor som får tilgang (navn, aldri e-post), at tilgangen er kun lesing, og at delingen kan trekkes tilbake. Den sier også at innhold som allerede er lest eller kopiert, ikke kan hentes tilbake. Mentorpanelet har fanen «Muhāsabah (delt)».
- **Database:** `supabase/migrations/20261223000000_muhasabah.sql` (første versjon, kjørt i `hjerteakademiet-dev`) + `20261223120000_muhasabah_samtykke_samtidighet.sql` (rettelsene under; idempotent) + `20261224000000_muhasabah_samtykke_personvern.sql` (idempotent). Nye installasjoner kjører alle tre i rekkefølge; dev-prosjektet har kjørt de to første og trenger bare den tredje. Begge veier gir identisk skjema (testet med `pg_dump`). **En migrasjonsfil som er kjørt, endres aldri – nye endringer får ny fil.**
  - Tabeller: `muhasabah_entries`, `muhasabah_goals`, `muhasabah_shares`, pluss kolonnen `user_state.muhasabah_consent_at`.
  - RLS: bare eieren. Skriving krever samtykke. Mentoren kan bare `select` en delt, ferdig refleksjon, og bare mens rollen, delingen og eierens samtykke finnes. Administratorrollen gir ingen tilgang. Anon har ingen tilgang. Utkast mister delingen automatisk (trigger).
  - **Tilbaketrekking:** Settes `muhasabah_consent_at` til `null` – via `muhasabah_withdraw()` eller direkte gjennom API-et – sletter triggeren `user_state_muhasabah_withdrawn` alle refleksjoner, mål og delinger i samme transaksjon.
  - **Samtidighet:** All lagring tar en `FOR SHARE`-lås på brukerens `user_state`-rad (setningstrigger `muhasabah_lock_consent` + `muhasabah_consented()`) før noen refleksjons- eller målrad låses. Tilbaketrekking låser samme rad eksklusivt. Fast låserekkefølge `user_state` → rader gir ingen deadlock, og lagring som venter på en tilbaketrekking, avvises.
  - **Samtykkestatus er privat:** `muhasabah_has_consent(uid)` svarer bare sant for eieren selv eller en mentor eieren har delt med, ellers alltid `false`, så den kan ikke brukes som RPC til å kartlegge andre. `touch_updated_at()` har fast, tom `search_path`.
  - Alle filene har `begin;`/`commit;` og kan limes rett inn i Supabase SQL Editor.
  - Eksplisitte `grant`-er.
- **Tester:**
  - `supabase/tests/02_muhasabah_rls_test.sql` (52 påstander) og `supabase/tests/03_muhasabah_concurrency.sh` (15 påstander med samtidige økter: tilbaketrekking mot autolagring fra flere faner, deadlock-kontroll). Begge kjøres av `run.sh`.
  - `supabase/tests/e2e/muhasabah.e2e.mjs` (68 påstander gjennom appen og direkte mot API-et).
- **Må kontrolleres faglig:** den norske betydningsgjengivelsen av Koranen 59:18 i `data/muhasabah.js` (`Q59_18`), som ikke fantes i `sources.js` fra før. Det gjelder også de nye pedagogiske tekstene i `INTRO`, i områdenes `lead` og i `NAFS_CARDS.d`. Ingen hadither er brukt.

## Prosjektstatus (per 23.12.2026)
- **GitHub:** Hjerteakademiet 2.0 er merget til `main` (PR #3, `fcbccc2`, 16.12.2026). Repoet er **offentlig**.
- **Supabase:** Prosjektet `hjerteakademiet-dev` (gratisplan, automatisk API-tilgang av, automatisk RLS på). Migrasjonen i `supabase/migrations/` er den eneste databaseendringen. Endringer gjort direkte i Supabase-dashbordet må også legges inn som en ny migrasjonsfil.
- **Netlify:** Eieren har en fungerende utviklingsversjon. Byggeinnstillinger og miljøvariabler ligger i Netlify, ikke i repoet (ingen `netlify.toml`). Hvilken commit som er publisert, kan bare kontrolleres i Netlify under «Deploys».
- **Implementert:** alt i «Hjerteanalysen» og «Brukersystem» over. Det gjelder gjestemodus, Google-innlogging, Min reise, progresjon, testhistorikk, notatbok, bokmerker, analysehistorikk, flere slagplaner med refleksjoner, mentorsamtykke, mentorpanel og kontoinnstillinger.
- **Automatiske tester:** Siste kjøring 23.12.2026.
  - Jest: 14/14 består.
  - Flerspråklig (24.12.2026, `claude/focused-sagan-8wnihn`): Jest 37/37, oversettelsesdekning 100 % (en og so), produksjonsbygg uten advarsler, og Playwright-gjennomgang av alle ruter og 151 modulsider på en/so uten norsk tekst eller sidefeil.
  - På `claude/muhasabah` (23.12.2026): Jest 24/24, RLS 55 + 36 påstander i begge modi, skytest 55/55, Muhāsabah-e2e 68/68 og produksjonsbygg uten advarsler.
  - Personvernretting (24.12.2026): Muhāsabah-RLS 52/52 og samtidighet 15/15 i begge modi, RLS 55/55, Muhāsabah-e2e 68/68, idempotent og uten dataendring.
  - Oppgraderingsvei (23.12.2026): gammel fil + oppgradering gir identisk skjema som den rettede versjonen, eksisterende data er uendret, og oppgraderingen kan kjøres to ganger. `run.sh` (som kjører filene i rekkefølge): RLS 55, Muhāsabah-RLS 43 og samtidighet 15, alle bestått i begge modi.
  - Etter rettingen av tilbaketrekking og samtidighet (23.12.2026): Muhāsabah-RLS 43/43 og samtidighet 15/15 i begge modi, RLS 55/55 og Muhāsabah-e2e 68/68. Samtidighetstesten feiler mot den gamle versjonen (`9aa3204`).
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
- **Muhāsabah** er implementert på `claude/muhasabah` (PR mot `main`). Første Muhāsabah-migrasjon er kjørt i `hjerteakademiet-dev` (23.12.2026, versjonen fra `9aa3204`). Oppgraderingen `20261223120000_muhasabah_samtykke_samtidighet.sql` er også kjørt der (bekreftet 23.12.2026: radantall uendret, 3/3 tabeller med RLS, 12 regler, 3 sikkerhetstriggere, anon uten kjøretilgang). Personvernrettingen `20261224000000_muhasabah_samtykke_personvern.sql` må kjøres manuelt etter godkjenning (se `docs/SUPABASE-OPPSETT.md`, 2b).
- **Security Advisor (hjerteakademiet-dev, 23.12.2026):** 0 feil. Etter personvernrettingen gjenstår bare aksepterte advarsler: SECURITY DEFINER på `delete_my_account`, `is_mentor`, `is_mentor_user`, `mentor_can`, `muhasabah_consented`, `muhasabah_has_consent` og `muhasabah_mentors` (nødvendige for RLS, fast `search_path`, ingen anon-tilgang, svarer bare om egne data eller bevisst offentlig mentorliste), og «Leaked Password Protection» (gjelder bare e-post/passord; e-postinnlogging skal være av).
- Engelsk og somalisk er oversatt (4.0, se «Flerspråklighet»). Gjenstår: menneskelig språklig og faglig kvalitetssikring.

## Flerspråklighet (Hjerteakademiet 4.0)
- **Språk:** `nb` (original, standard), `en` (britisk engelsk) og `so` (standard somali), begge oversatt direkte fra norsk. Ingen betalte API-er og ingen ekstern AI i appen.
- **Kjerne:** `frontend/src/i18n/` (egen kjerne, ingen nye avhengigheter). `core.js` (`t`, flertall, `fmtDate`/`fmtNum` via `Intl`, `errText`), `index.js` (`useI18n`, `useContent`), `merge.js`, `content.js`, `check.js`.
- **Språkvalg:** `localStorage` `hjerteakademi:sprak:v1`. **Ikke gi nøkkelen nytt navn.** Språkvelgeren (`components/LanguageSwitcher.jsx`) bytter bare visningen; adresse, tilstand, utkast og data beholdes. `<html lang>` oppdateres.
- **Tekster:** Grensesnitt i `i18n/ui/<språk>/<navnerom>.js`. Innhold i `i18n/content/<språk>/` speiler `data/` (`meta`, `structure`, `module01`, `diseases/<slug>.js`, `sources`, `books`, `analysis`, `muhasabah`). `null` betyr at blokken hentes uendret fra originalen.
- **Fletting:** Struktur, ID-er, slugger, riktige svar, tall, lenker, arabisk tekst, sure-/vers-/hadithnummer, rapportører og grader hentes **alltid** fra den norske originalen. Norsk utdata er byte-identisk med før.
- **Analysen:** `data/analysis.js` er uendret; beregningen kjøres på originalen og bare teksten oversettes etterpå. Identiske svar gir identiske resultater på alle språk (testet).
- **Brukertekst** (notater, refleksjoner, mål, dagbok, demodata) oversettes aldri.
- **Manglende oversettelse:** norsk fallback i produksjon, feil i utvikling/test. `yarn i18n:sjekk` skriver `docs/I18N-DEKNING.md`; `I18N_FULL=1` krever 100 % (per 24.12.2026: 3 435/3 435 på begge språk).
- **Koranen:** Engelske og somaliske gjengivelser er betydningsgjengivelser laget for akademiet og merkes «ikke en autoritativ koranoversettelse».
- **Dokumenter:** `docs/I18N-FREMDRIFT.md` (arkitektur og status), `docs/I18N-KVALITETSSIKRING.md` (hva som må kontrolleres, terminologi nb/en/so/ar), `docs/I18N-DEKNING.md` (generert).
- **Ingen databaseendringer** i 4.0.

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
