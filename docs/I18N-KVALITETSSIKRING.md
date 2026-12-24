# Kvalitetssikring av oversettelsene (Hjerteakademiet 4.0)

Engelsk (britisk) og somali er oversatt direkte fra den norske originalen, uten betalte oversettelsestjenester og uten ekstern AI i appen. Oversettelsene er et utkast som **må gjennomgås språklig og faglig** før akademiet tas i bruk på disse språkene. Dette dokumentet viser hva som må kontrolleres. Status 24.12.2026: all egenprodusert tekst er oversatt (teknisk dekning 100 % på begge språk, se `I18N-DEKNING.md`), men ingenting er kvalitetssikret av mennesker ennå.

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
| Koranvers | `i18n/content/{en,so}/sources.js` (`quran`) | Alle 72 betydningsgjengivelser på engelsk og somali. De er laget for akademiet fra den norske gjengivelsen og vises med merknaden «gjengivelse av betydningen – ikke en autoritativ koranoversettelse» (`blocks.meaningLabel`). Bør sammenholdes med anerkjente oversettelser (f.eks. Saheeh International på engelsk og en etablert somalisk tafsir/oversettelse). |
| Hadither | `i18n/content/{en,so}/sources.js` (`hadith`) | Oversettelsen av hadithteksten. Rapportør, samling, nummer og grad er uendret fra originalen. To hadither er allerede merket «bør kontrolleres» i originalen, og merknaden er ført videre: `h_khatta` (at-Tirmidhi 2499, grad) og `h_asghar` (Musnad Ahmad, nummer og grad). |
| Modul 1 | `i18n/content/{en,so}/module01.js` | De ti leksjonene, sitatene fra Ibn al-Qayyim (parafrase), framstillingen av nafs/ruh/qalb og forklaringene i kunnskapstesten. Utsagnet tilskrevet Umar (leksjon 9) er merket som «utbredt tilskrivning» i alle språk. |
| Sykdomsmodulene | `i18n/content/{en,so}/diseases/<slug>.js` | Alle ti moduler (13 deler hver): definisjoner, årsaker, tegn, kurer, øvelser, refleksjonsspørsmål og kunnskapstester. Særlig formuleringer om fiqh-nære spørsmål (f.eks. når omtale er tillatt, zakat/sadaqah i bukhl, ghibtah mot hasad). |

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
| kunnskapstest | imtixaan aqooneed / imtixaanka cutubka | |
| ressursbank | kaydka ilaha | |
| øvelse | layli | |
| selvransakelse (muhāsabah) | muxaasabo / is-baadhis | I Muhāsabah-delen brukes den translittererte formen «Muhāsabah». |
| riya (å vise seg frem) | is-muujin | |
| kibr (arroganse) | kibir, isla-weyni | |
| hasad (misunnelse) | xasad | «xaasidnimo» brukes som forklaring. |
| ujb (selvbeundring) | is-bogaadin | |
| sum'ah (å søke omtale) | raadinta sumcad | |
| hubb al-jah (kjærlighet til status) | jacaylka maqaamka | |
| hiqd (nag og bitterhet) | xiqdi, ciil, qadhaadh | «ciil» brukes i løpende tekst om vedvarende nag. |
| su' adh-dhann (negative antakelser) | male xun | |
| bukhl (gjerrighet) | bakhaylnimo | |
| ghaflah (åndelig glemsel) | halmaan ruuxi ah | Brukes konsekvent med «halmaan»; formen «halmaam» er fjernet. |
| ghibtah (sunn beundring) | ghibtah (la-dhacsanaan caafimaad qabta) | |

Usikre formuleringer i somali:
- **Religiøse fagord:** Arabiske termer er dels beholdt i translitterasjon (riya, kibr, ujb, tazkiyah), dels gitt somalisk form (dikri, salaadda, toobad/tawbad, muxaasabo). En lærd med somalisk som morsmål bør avgjøre hvilken form som er mest kjent for målgruppen.
- **Toobad / tawbad:** Modulene bruker «toobad» (vanlig i somalisk tale og skrift), Muhāsabah-terminologien nevner «tawbad». Bør samkjøres etter gjennomgang.
- **Lange sammensatte uttrykk** i modul 1 og sykdomsmodulene (f.eks. «is-milicsi», «is-xakameyn», «dembi-dareen xad-dhaaf ah») er nydannelser som bør lese naturlig for en morsmålsbruker.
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
| qalb salim (det sunne hjertet) | the sound heart | qalbiga nabadda qaba | قَلْبٌ سَلِيم |
| nafs al-ammarah | the soul that commands evil | nafta xumaanta amarta | النَّفْسُ الْأَمَّارَة |
| nafs al-lawwamah | the self-reproaching soul | nafta is-canaanata | النَّفْسُ اللَّوَّامَة |
| nafs al-mutma'innah | the soul at peace | nafta raalliga ah ee xasilloon | النَّفْسُ الْمُطْمَئِنَّة |
| ikhlas | sincerity | daacadnimo (ikhlaas) | إِخْلَاص |
| riya | showing off | is-muujin | رِيَاء |
| sum'ah | seeking reputation | raadinta sumcad | سُمْعَة |
| kibr | arrogance | kibir | كِبْر |
| ujb | self-admiration | is-bogaadin | عُجْب |
| hasad | envy | xasad | حَسَد |
| hiqd | rancour and bitterness | xiqdi / ciil | حِقْد |
| su' adh-dhann | negative assumptions | male xun | سُوءُ الظَّنّ |
| bukhl | miserliness | bakhaylnimo | بُخْل |
| hubb al-jah | love of status | jacaylka maqaamka | حُبُّ الْجَاه |
| ghaflah | spiritual heedlessness | halmaan ruuxi ah | غَفْلَة |
| sabr | patience | samir (sabr) | صَبْر |
| tawakkul | trust in Allah | tawakkul (kalsoonida Allah) | تَوَكُّل |
| mujahadah | striving against the self | is-xakameyn (mujaahadah) | مُجَاهَدَة |

## Slik kontrollerer du

1. Velg språk i språkvelgeren (🇬🇧 / 🇸🇴). Valget lagres i nettleseren.
2. Gå gjennom sidene i tabellen over, og noter rettelser med fil og nøkkel.
3. Rettelser gjøres i `frontend/src/i18n/content/<språk>/…` eller `frontend/src/i18n/ui/<språk>/…`. Strukturen må være lik den norske, og testene (`CI=true yarn test --watchAll=false src/i18n`) viser om noe mangler.
