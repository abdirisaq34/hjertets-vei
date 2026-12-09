# Dawah Teamets Hjerteakademi – PRD

## Originalt problem
Hjerteakademiet – Tazkiyah al-Nafs: eksklusiv islamsk læringsplattform på norsk bokmål. 11 moduler (introduksjon + 10 hjertesykdommer), undervisningssider, 30 kurer, interaktive diagrammer, 110 quizspørsmål, ressursbank med 4 PDF-lenker. Ingen backend/innlogging i v1. Lavt credit-forbruk.

## Arkitektur (v1)
- Ren React-frontend (CRA), HashRouter, innhold i `frontend/src/data/*.js`
- Gjenbrukbare maler: ModulePage, LessonPage (blokkrenderer), QuizPage
- SVG/CSS-diagrammer: sammenhengsdiagram, nafs-tilstander, hjertets tilstander, hjertemodell, tazkiyah, prinsipper, utviklingstrinn, kur-kart
- Bilder: Unsplash med gull/grønn tone, samlet i `data/images.js`

## Implementert
- 2026-12: Hele v1 levert (11 moduler, 10 leksjoner i modul 1, 13 deler × 10 moduler, 30 kurer, 110 quizspørsmål med forklaringer og beståttgrense 5/10, søk, sidepanel, brødsmulesti, forrige/neste, ressursbank, om-side, README)
- 2026-12: Identitet endret fra Halden Moské til «Dawah Teamets Hjerteakademi» (header, footer, forside, om-side, tittel)

- 2026-12: Hjerteanalyse ferdigstilt: intro, 50 utsagn med fremdrift/navigasjon/lagring, rapport (radar, tabell, prioriteringer, dybdeanalyse, sammenhenger, refleksjon, anbefalinger), 30-dagers slagplan med ukefaner og avkrysning, utskrift/PDF/HTML-eksport. Svar lagres kun lokalt. PostHog- og Emergent-skript fjernet fra index.html av personvernhensyn.

## Kjente begrensninger
- PDF-bøkene ga 403 ved automatisk henting – ingen sidetall; tilskrivelser merket for faglig kontroll
- Enkelte hadithgrader merket «bør kontrolleres»
- Undervisningsdelene er kortere enn 400–700 ord i mange sykdomsmoduler

## Backlog (forespurt v2 – IKKE påbegynt)
- P0: Ekte Google-innlogging (Emergent-administrert), backend + MongoDB, brukerkontoer
- P1: Min reise-dashboard, studieprogresjon, lagrede quizresultater, tidligere analyser og sammenligning
- P1: Samtykke, sletting/eksport av data, personvernerklæring, gjestemodus
