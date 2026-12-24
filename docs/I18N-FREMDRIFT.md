# Hjerteakademiet 4.0 – flerspråklig plattform: fremdrift

Språk: **nb** (norsk bokmål, original), **en** (britisk engelsk), **so** (standard skriftlig somalisk).
Engelsk og somalisk oversettes begge **direkte fra norsk**. Faktisk dekning måles automatisk:
`cd frontend && yarn i18n:sjekk` skriver [`I18N-DEKNING.md`](I18N-DEKNING.md).

Branch: `claude/focused-sagan-8wnihn` (fra `main` etter PR #5, `b99e6d2`).

## Arkitektur (fase A)

| Del | Fil | Prinsipp |
|---|---|---|
| Språkkjerne | `frontend/src/i18n/core.js` | Valgt språk i `localStorage` (`hjerteakademi:sprak:v1`), standard `nb`. `t("navnerom.nøkkel", {variabler})`, flertall via `Intl.PluralRules`, dato/tall via `Intl` (`nb-NO`, `en-GB`, `so-SO`). Oppdaterer `<html lang>`, tittel og beskrivelse. |
| React | `frontend/src/i18n/index.js` | `useI18n()` (tekster og formatering) og `useContent()` (undervisningsinnhold). Språkbytte tegner bare visningen på nytt – ingen tilstand eller data nullstilles. |
| Grensesnittekster | `frontend/src/i18n/ui/<språk>/<navnerom>.js` | Ett navnerom per område, samme nøkler på alle språk. |
| Undervisningsinnhold | `frontend/src/i18n/content/<språk>/` | Speiler den norske originalen (`data/`): `meta`, `structure`, `module01`, `diseases/<slug>.js` (én fil per modul), `sources`, `books`. |
| Fletting | `frontend/src/i18n/merge.js` | Struktur, ID-er, slugger, riktige svar, tall, lenker og arabisk tekst hentes **alltid** fra originalen; bare tekst fra oversettelsen. |
| Moduler per språk | `frontend/src/i18n/content.js` + `data/index.js` (`buildDataset`) | Samme byggefunksjon for alle språk. Norsk utdata er byte-identisk med før (kontrollert mot øyeblikksbilde). |
| Kontroll | `frontend/src/i18n/check.js`, `i18n.test.js` | Manglende/tomme nøkler, ukjente nøkler, variabler, endrede ID-er, kildenummer, norsk tekst i andre språk, dekning per modul og quiz. |
| Språkvelger | `frontend/src/components/LanguageSwitcher.jsx` | 🇳🇴 Norsk · 🇬🇧 English · 🇸🇴 Soomaali, i toppmenyen og mobilmenyen. |

**Hvorfor ikke i18next:** `yarn add` krever full installasjon, som feiler på de blokkerte
Emergent-pakkene, og innholdet er allerede strukturerte data som best oversettes ved å speile
strukturen. En egen kjerne på ~100 linjer gir full kontroll over manglende oversettelser.

**Manglende oversettelser:** Produksjon viser norsk som trygg fallback. I utvikling og test
meldes hver mangel som feil i konsollen og registreres (`missingTranslations()`), og
dekningsrapporten teller dem. Et språk regnes ikke som ferdig før rapporten viser 100 %
(`I18N_FULL=1`).

**Hjerteanalysen og slagplanen:** `data/analysis.js` er låst og uendret. Beregningen kjøres
alltid på originalen; bare teksten i resultatet oversettes etterpå (ordbok + maler), så
identiske svar gir identiske resultater på alle språk. Slagplaner lagres aldri som tekst –
de beregnes fra den lagrede analysen og kan derfor vises på alle språk uten å endre data.

**Brukerdata:** Notater, refleksjoner, mål og dagbok vises alltid på språket brukeren skrev
dem på. Ingenting sendes til eksterne oversettelses- eller AI-tjenester. Ingen databaseendringer.

## Kartlegging (fase A)

| Kilde | Omfang |
|---|---|
| Undervisningsinnhold (`data/`) | 2 281 tekstfelt: modulmeta 33, modul 1 254, ti sykdomsmoduler 154–180 hver, koranvers 144, hadither 192, bøker 12, struktur 20 |
| Quizer | 11 × 10 spørsmål, 440 svaralternativer, 110 forklaringer (inngår i tallene over) |
| Hjerteanalysen (`data/analysis.js`) | 50 spørsmål, skala, nivåer, 30 undertemaer, mønstre, refleksjoner, anbefalinger, slagplanmaler |
| Muhāsabah (`data/muhasabah.js`) | intro, 10 områder, korte og ukentlige spørsmål, nafs-modellen, nafs-kort |
| Grensesnitt (sider/komponenter/modeller) | ca. 900 hardkodede strenger i 40 filer (anslag fra skanning; nøyaktig tall i dekningsrapporten etter uttrekk) |
| Demodata (`journey/demo.js`, `muhasabah/demo.js`) | Fiktive *brukertekster* – behandles som brukerdata og oversettes ikke (vises bare i den private forhåndsvisningen) |

## Fremdrift

| Fase | Status |
|---|---|
| A – Kartlegging og språkarkitektur | ✅ Ferdig |
| B – Brukergrensesnitt (en, so) | ⏳ Nesten ferdig: alle sider og providermeldinger. Gjenstår: siste gjennomgang av `App.js` og restfunn fra `scan.py` |
| C – Undervisningsinnhold | ⏳ Ferdig: modulnavn, struktur, ressursbank, koranvers og hadither, riya, kibr, hasad. Gjenstår: modul 1 og sju sykdomsmoduler |
| D – Quizer | ⏳ Følger modulene (riya, kibr og hasad ferdig) |
| E – Hjerteanalyse og slagplan | ✅ Motortekster, sider, utskrift og eksport. Tekst fra modulene (kurer, øvelser, deltitler) følger fase C |
| F – Muhāsabah | ✅ Innhold, sider, modell, eksport og meldinger. Sykdomskort og koranvers fra `sources.js` følger fase C–D |
| G – Min reise, mentorpanel, profil, samtykke, ressursbank | ⬜ |
| H – Automatisert kontroll og funksjonstesting | ⬜ |
| I – Dokumentasjon og klargjøring for kvalitetssikring | ⬜ |

## Kontrollpunkt – her fortsetter arbeidet

Sist oppdatert etter fase F.

- **Fase E (ferdig):** Analysemotoren er låst og uendret. `i18n/analysis/` oversetter resultatet etter beregningen, og `planView(s, id, lang)` gir planen på valgt språk. Testen ligger i `i18n/analysis.test.js`.
- **Fase F (ferdig):**
  - Innholdet: `i18n/muhasabah.js` slår sammen `data/muhasabah.js` med `i18n/content/{en,so}/muhasabah.js`. Felles ID-sett `MU_IDS` sørger for at nøkler, ID-er, lenker og vers-ID-er er identiske. Lagrede refleksjoner virker dermed på alle språk.
  - Sykdomskortene bygges fra modulinnholdet på valgt språk. De blir derfor helt oversatt når fase C er ferdig.
  - Modellen: `KINDS` og `STATUS` lagres fortsatt på norsk som interne verdier. Visningen bruker `kindLabel` og `statusText`. Eksport (`entriesHtml`) har `lang` og datoer på valgt språk.
  - Sidene bruker navnerommene `mucomp`, `mupage`, `mur`, `mu` og `muprov`.
  - Feilmeldinger fra innlogging og synkronisering lagres som nøkler og oversettes ved visning med `errText` fra `i18n/core.js`.
  - Brukerens egen tekst oversettes aldri.
  - Testen ligger i `i18n/muhasabah.test.js`.
  - Røyktest (en/so): alle sju Muhāsabah-sider er uten norsk UI-tekst. Ved språkbytte midt i en refleksjon beholdes adresse, tekst og utkast, og `lang` oppdateres. Det var ingen sidefeil.
- **Fase C–D (pågår):** én fil per modul i `i18n/content/<språk>/diseases/<slug>.js`. `null` står for blokker som bare har ID-er (vers, hadith, diagram, bok).
  - Arbeidsflyt: `node scratchpad/dz/skel.mjs <slug>` gir et tekstskjelett. Deretter skrives en- og so-filen, `mkidx.sh` lager `index.js`, og `chk.sh` kjører kontrollen, som skal vise x/x.
  - Ferdig: alle ti sykdomsmodulene (riya, kibr, hasad, ujb, sumah, jah, hiqd, dhann, bukhl, ghaflah). Neste: modul 1 (`hjertet`).
- **Gjenstår i fase C–D:**
  - Innholdet i `i18n/content/<språk>/` (meta, struktur, modul 1, sykdomsmodulene, kilder, bøker og quizer).
  - Sjekkskriptet skal vise 100 %.
- **Etter hver fil:** `CI=true yarn test --watchAll=false src/i18n src/data src/journey src/muhasabah` og `CI=false yarn build`.

## Unntak utenfor vår kontroll

- Googles innloggingsside og samtykkeskjerm vises på Googles språkvalg.
- Netlify og Supabase sine egne sider og feilmeldinger.
- Eksterne PDF-bøker i ressursbanken (oversettes ikke; språket oppgis).
