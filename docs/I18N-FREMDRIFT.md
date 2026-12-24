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
| B – Brukergrensesnitt (en, so) | ✅ Ferdig: 1 158 nøkler per språk, alle sider, menyer, feil- og aria-tekster |
| C – Undervisningsinnhold | ✅ Ferdig: modulnavn, struktur, ressursbank, 72 koranvers, 48 hadither, modul 1 og alle ti sykdomsmoduler |
| D – Quizer | ✅ Ferdig: 11 × 10 spørsmål, 440 svaralternativer og 110 forklaringer på begge språk |
| E – Hjerteanalyse og slagplan | ✅ Ferdig: motortekster, sider, utskrift, eksport og modultekster i planen |
| F – Muhāsabah | ✅ Ferdig: innhold, sider, modell, eksport, meldinger og sykdomskort |
| G – Min reise, mentorpanel, profil, samtykke, ressursbank | ✅ Ferdig (kontrollert i demomodus som elev og mentor) |
| H – Automatisert kontroll og funksjonstesting | ✅ Ferdig: dekning 100 %, Jest 37/37, bygg og nettlesertester (se under) |
| I – Dokumentasjon og klargjøring for kvalitetssikring | ✅ Ferdig: denne filen, `I18N-KVALITETSSIKRING.md`, `I18N-DEKNING.md`, CLAUDE.md |

## Kontrollpunkt – status

Sist oppdatert 24.12.2026 etter fase I. **All egenprodusert tekst er oversatt til engelsk og somali.** Neste steg er menneskelig kvalitetssikring (se `I18N-KVALITETSSIKRING.md`) og eierens godkjenning av PR-en.

- **Dekning (`I18N_FULL=1`):** 3 435 av 3 435 tekstfelt på begge språk. Det gjelder 1 158 grensesnittnøkler og 2 277 innholdsfelt. Ingen endrede ID-er, ingen avvik i kildenummer og ingen norsk tekst funnet i andre språk.
- **Jest:** 37/37 (`src/i18n src/data src/journey src/muhasabah`). Analysetesten bekrefter at identiske svar gir identisk resultat på alle tre språk.
- **Produksjonsbygg:** kompilerer uten advarsler, både vanlig og i demomodus.
- **Nettlesertester (Playwright, utenfor repoet), en og so:**
  - Alle 33 ruter og alle 151 modulsider (deler og kunnskapstester) er uten norsk grensesnittekst og uten sidefeil, og `<html lang>` er riktig.
  - Hjerteanalysen: 50 svar → rapport og alle fire ukefaner i slagplanen, uten norsk tekst.
  - Muhāsabah: alle sju sider. Ved språkbytte midt i en refleksjon beholdes adresse, tekst og utkast.
  - Mobil (iPhone 13, 390 px): ingen horisontal rulling, menyknappen er synlig, og språkvalget ligger i mobilmenyen. Testen fant at språkvelgeren i toppfeltet skjøv menyknappen ut av skjermen. Det er rettet i `Layout.jsx`: velgeren vises fra `sm` og oppover, og logoteksten kan forkortes. På norsk og på brede skjermer ser alt ut som før.
  - Søk (en/so) finner treff på valgt språk. Utskriftssiden for rapporten er fullt oversatt.
  - Demomodus som elev og mentor: Min reise (alle faner), konto, historikk og mentorpanel. Det eneste norske er fiktiv *brukertekst* i demodataene, som med vilje ikke oversettes.
- **Arbeidsflyt for rettelser:** rediger `frontend/src/i18n/content/<språk>/…` eller `frontend/src/i18n/ui/<språk>/…`, kjør `yarn i18n:sjekk` (skriver `I18N-DEKNING.md`) og testene.
