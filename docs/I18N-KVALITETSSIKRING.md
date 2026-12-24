# Kvalitetssikring av oversettelsene (Hjerteakademiet 4.0)

Engelsk (britisk) og somali er oversatt direkte fra den norske originalen, uten betalte oversettelsestjenester og uten ekstern AI i appen. Oversettelsene er et utkast som **må gjennomgås språklig og faglig** før akademiet tas i bruk på disse språkene. Dette dokumentet viser hva som må kontrolleres. Det oppdateres for hver fase.

## Faste prinsipper

- **Norsk er originalen.** Den norske teksten er ikke endret.
- **Kildene er de samme:**
  - Arabisk tekst, surah- og versnummer, hadithnummer, rapportører og autentisitetsgrader er kopiert uendret.
  - Testene kontrollerer at alle ID-er, lenker, vers-ID-er og arabisk tekst er identiske på alle språk.
- **Koranen:** Gjengivelsene på engelsk og somali er *betydningsgjengivelser* laget for akademiet. De er ikke autoritative koranoversettelser og skal merkes slik i grensesnittet.
- **Ingen nye kilder** er lagt til, og ingen sitater er funnet på.
- **Brukerens egen tekst** (refleksjoner, notater, mål) oversettes aldri.

## Må kontrolleres faglig (islamsk)

| Område | Fil | Hva |
|---|---|---|
| Muhāsabah | `i18n/content/{en,so}/muhasabah.js` | Betydningsgjengivelsen av Koranen 59:18 (`Q59_18`). Den norske versjonen er selv merket «må kontrolleres» i CLAUDE.md. |
| Muhāsabah | samme | De pedagogiske tekstene i `INTRO`, i områdenes `lead`, i `NAFS_CARDS.d` og i `HEALTHY`. Det gjelder særlig formuleringer om nafs, tawbah og håp. |
| Hjerteanalysen | `i18n/content/{en,so}/analysis.js` | Forbeholdene («selvrefleksjon, ikke vurdering av tro»), nivåtekstene og planens refleksjonsspørsmål. |
| Modulene (fase C–D) | `i18n/content/{en,so}/…` | Koranvers og hadither fra `sources.js` og forklaringene til dem. *Fylles ut når fasen er ferdig.* |

## Må kontrolleres språklig (somali)

Somalien er skrevet på standard somali (Af-Maxaa) med latinsk skrift. Disse valgene bør bekreftes av en morsmålsbruker:

| Norsk | Valgt somali | Merknad |
|---|---|---|
| modul | cutub | Brukes også om «kapittel». Alternativet «qaybta waxbarasho» er lengre. |
| leksjon | cashar | |
| del | qayb | |
| kur | daawo | |
| refleksjon | milicsi | Alternativet er «ka fikirid». |
| mentor | lataliye | |
| slagplan | qorshe ficil | |
| hjerteanalysen | falanqaynta qalbiga | |
| samtykke | oggolaansho | |
| gjest | marti | |
| dagbok | buugga xusuusta | |
| mål | yool | |
| utkast | qabyo | |
| Hjerteakademiet | Akadeemiyada Qalbiga ee Kooxda Dacwada | |

Usikre formuleringer i somali:
- **Flertall:** Somali bøyer sjelden substantivet etter tall («{n} milicsi»). Formene `one` og `other` er derfor ofte like.
- **Datoer og månedsnavn:** De kommer fra nettleserens `Intl` (`so-SO`). Noen nettlesere viser engelske månedsnavn for somali, så dette bør testes på mobilene som faktisk brukes.

## Terminologi (nb / en / so / ar)

| Norsk | Engelsk | Somali | Arabisk |
|---|---|---|---|
| Muhāsabah (selvransakelse) | Muhāsabah (self-accounting) | Muhāsabah (is-xisaabin) | مُحَاسَبَة |
| nafs | nafs (the self) | nafta | نَفْس |
| tawbah | tawbah (repentance) | tawbad | تَوْبَة |
| niyyah | niyyah (intention) | niyad | نِيَّة |
| shukr | shukr (gratitude) | shukri / mahadnaq | شُكْر |
| dhikr | dhikr | dikri | ذِكْر |
| Tazkiyah al-Nafs | Tazkiyah al-Nafs (purification of the soul) | Tazkiyatu Nafs (nadiifinta nafta) | تَزْكِيَةُ النَّفْس |
| hjertets sykdommer | diseases of the heart | cudurrada qalbiga | أَمْرَاضُ القُلُوب |

*Utvides i fase C–D med alle sykdommer og kurer.*

## Slik kontrollerer du

1. Velg språk i språkvelgeren (🇬🇧 / 🇸🇴). Valget lagres i nettleseren.
2. Gå gjennom sidene i tabellen over, og noter rettelser med fil og nøkkel.
3. Rettelser gjøres i `frontend/src/i18n/content/<språk>/…` eller `frontend/src/i18n/ui/<språk>/…`. Strukturen må være lik den norske, og testene (`CI=true yarn test --watchAll=false src/i18n`) viser om noe mangler.
