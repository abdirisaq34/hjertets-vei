// Innhold for Muhāsabah – spørsmål, pedagogiske tekster og koblinger til eksisterende moduler.
// Religiøse kilder hentes fra sources.js. Koranen 59:18 er lagt til her og er merket for
// faglig kontroll i CLAUDE.md. Ingen hadither er brukt eller konstruert.
import { QURAN } from "./sources";
import { DISEASE_MODULES } from "./index";

// Koranen 59:18 – norsk betydningsgjengivelse. BØR KONTROLLERES faglig (se CLAUDE.md).
export const Q59_18 = {
  ar: "يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَلْتَنظُرْ نَفْسٌ مَّا قَدَّمَتْ لِغَدٍ ۖ وَاتَّقُوا اللَّهَ ۚ إِنَّ اللَّهَ خَبِيرٌ بِمَا تَعْمَلُونَ",
  no: "Dere som tror! Frykt Allah, og la hver sjel se etter hva den har sendt i forveien for morgendagen. Frykt Allah! Allah er fullt underrettet om det dere gjør.",
  ref: "Koranen, kapittel 59 (al-Hashr), vers 18",
};

export const HERO = {
  title: "Muhāsabah – En reise innover",
  sub: "Stans opp, reflekter over dine handlinger og vend hjertet tilbake til Allah.",
};

// ───────── Introduksjon ─────────
export const INTRO = [
  { h: "Hva betyr Muhāsabah?", p: [
    "Muhāsabah (مُحَاسَبَة) kommer av den arabiske roten ḥ-s-b, som handler om å regne, gjøre opp og ta stilling. I den islamske tradisjonen brukes ordet om å gå i seg selv: å se ærlig på egne handlinger, ord og intensjoner – med mål om å vende tilbake til Allah og bli et bedre menneske.",
    "Det er ikke en dom over seg selv, men en samtale med seg selv. Muhāsabah handler om å legge merke til, forstå og velge et neste steg.",
  ] },
  { h: "Hvorfor selvrefleksjon er viktig i islam", p: [
    "Koranen oppfordrer de troende til å se på hva de har sendt i forveien. Livet går fort, og uten pauser kan vaner og reaksjoner styre oss uten at vi merker det. Selvrefleksjon hjelper oss å stanse opp, takke for det gode, rette opp det som kan rettes, og fornye intensjonen.",
  ], verse: "q59_18" },
  { h: "Muhāsabah og Tazkiyah al-Nafs", p: [
    "Tazkiyah al-Nafs – renselsen av sjelen – er akademiets røde tråd. Undervisningen gir kunnskap om hjertet, nafsen og hjertets sykdommer. Muhāsabah er stedet der denne kunnskapen blir praksis: Hvor møtte jeg dette i dag? Hva hjalp meg? Hva vil jeg gjøre annerledes?",
  ], link: { to: "/moduler/hjertet/hva-er-tazkiyah", label: "Les leksjonen «Hva er Tazkiyah al-Nafs?»" } },
  { h: "Niyyah – intensjonen", p: [
    "Intensjonen gir handlingene retning. Muhāsabah kan hjelpe oss å fornye intensjonen og søke Allahs velbehag i det vi gjør. Det betyr ikke at vi skal granske hver eneste ufrivillige tanke – det er nok å se på det vi faktisk valgte og legge merke til hva som drev oss.",
  ], verse: "q98_5" },
  { h: "Selvrefleksjon, tawbah og forbedring", p: [
    "Når vi ser noe vi angrer på, er døren til tawbah – å vende om – alltid åpen. Selvrefleksjon er ikke ment å skape skyld som lammer, men en vei til anger, håp og et konkret bedre valg neste gang. Allahs barmhjertighet er større enn våre feil.",
  ], verse: "q39_53" },
  { h: "Sunn selvrefleksjon – ikke destruktiv selvkritikk", p: [
    "Sunn muhāsabah er ærlig, rolig og barmhjertig. Den ser både det gode og det som kan bli bedre, og den ender i et lite, gjennomførbart steg.",
    "Destruktiv selvkritikk er hard, endeløs og fortvilet. Den analyserer hver tanke, finner aldri hvile og kan føre til waswas eller håpløshet. Merker du at refleksjonen gjør deg tung eller engstelig, er det helt riktig å ta en pause, gjøre dhikr og snakke med noen du har tillit til.",
  ], verse: "q2_286" },
];

export const HEALTHY = [
  ["Sunn selvrefleksjon", ["Ærlig og rolig", "Ser både det gode og det som kan bli bedre", "Ender i et lite, konkret steg", "Bygger håp og nærhet til Allah"]],
  ["Destruktiv selvkritikk", ["Hard og dømmende", "Analyserer hver tanke uten ende", "Fører til fortvilelse eller waswas", "Glemmer Allahs barmhjertighet"]],
];

// ───────── Kort muhāsabah (ca. 3–5 minutter) ─────────
export const SHORT_QUESTIONS = [
  { id: "takk", q: "Hva er jeg takknemlig for i dag?" },
  { id: "nafs", q: "Hvordan håndterte jeg nafsen min?" },
  { id: "dhikr", q: "Hvordan husket jeg Allah i dag?" },
  { id: "laerte", q: "Hva lærte jeg om meg selv?" },
  { id: "imorgen", q: "Hva ønsker jeg å forbedre i morgen?" },
];

// ───────── Grundig muhāsabah: ti områder ─────────
export const NAFS_STEPS = [
  { key: "situasjon", label: "Situasjon", prompt: "Hva skjedde?", example: "Jeg mottok kritikk." },
  { key: "impuls", label: "Impuls", prompt: "Hva kjente jeg på? Hva fristet meg til å gjøre?", example: "Jeg ønsket å forsvare meg umiddelbart." },
  { key: "valg", label: "Mitt valg", prompt: "Hvordan valgte jeg å handle?", example: "Jeg lyttet før jeg svarte." },
  { key: "laerdom", label: "Lærdom", prompt: "Hva lærte jeg av dette?", example: "Jeg trenger ikke alltid å forsvare meg." },
  { key: "neste", label: "Neste handling", prompt: "Hva vil jeg gjøre neste gang i en lignende situasjon?", example: "Neste gang skal jeg forsøke å forstå kritikken før jeg reagerer." },
];

export const NAFS_CARDS = [
  { key: "ammarah", name: "An-nafs al-ammārah", ar: "النَّفْسُ الأَمَّارَة", d: "Sjelen som oppfordrer til det onde – impulsene som drar oss mot det lette og skadelige.", verse: "q12_53", to: "/moduler/hjertet/nafs-al-ammarah" },
  { key: "lawwamah", name: "An-nafs al-lawwāmah", ar: "النَّفْسُ اللَّوَّامَة", d: "Den selvbebreidende sjelen – samvittigheten som reagerer når vi har gjort feil, og som vil tilbake.", verse: "q75_2", to: "/moduler/hjertet/nafs-al-lawwamah" },
  { key: "mutmainnah", name: "An-nafs al-muṭmaʾinnah", ar: "النَّفْسُ الْمُطْمَئِنَّة", d: "Den rolige og tilfredse sjelen – hjertet som finner ro i Allah.", verse: "q89_27_30", to: "/moduler/hjertet/nafs-al-mutmainnah" },
];

export const AREAS = [
  { key: "niyyah", n: 1, title: "Niyyah", sub: "Min intensjon", icon: "Compass",
    lead: "Intensjonen er hjertets retning. Her ser du på hva som drev handlingene dine i dag, og fornyer intensjonen om å søke Allahs velbehag. Det er ikke nødvendig å analysere hver ufrivillig tanke – se på det du faktisk valgte.",
    verse: "q98_5",
    questions: [
      { id: "oppna", q: "Hva ønsket jeg å oppnå gjennom handlingene mine i dag?" },
      { id: "anerkjennelse", q: "Var det situasjoner hvor jeg søkte menneskers anerkjennelse?" },
      { id: "fornye", q: "Hvordan kan jeg fornye intensjonen min?" },
      { id: "skjult", q: "Gjorde jeg noe godt uten å forvente ros?" },
    ] },
  { key: "allah", n: 2, title: "Allah", sub: "Mitt forhold til Allah", icon: "Moon",
    lead: "Her er det ingen karakterer for bønn eller tro. Spørsmålene hjelper deg å legge merke til øyeblikk av nærhet, og hva som kan gi mer plass til Koranen, dhikr og duʿā i morgen.",
    verse: "q13_28",
    questions: [
      { id: "husket", q: "Når husket jeg Allah i løpet av dagen?" },
      { id: "tilstede", q: "Hva hjalp meg med å være mer til stede i tilbedelsen?" },
      { id: "distraherte", q: "Hva distraherte meg?" },
      { id: "plass", q: "Hvordan kan jeg gi mer plass til Koranen, dhikr og duʿā i morgen?" },
    ] },
  { key: "nafs", n: 3, title: "Nafs", sub: "Hvordan håndterte jeg nafsen min i dag?", icon: "Scale",
    lead: "Reflekter over situasjoner der du møtte fristelser, impulser eller indre kamp. Bruk gjerne modellen Situasjon → Impuls → Mitt valg → Lærdom → Neste handling. Dette er ikke en diagnose av deg – det er en måte å lære av hverdagen på.",
    questions: [
      { id: "impulser", q: "Hvilke impulser eller fristelser møtte jeg?" },
      { id: "riktig", q: "Når valgte jeg det riktige fremfor det letteste?" },
      { id: "sinne", q: "Hvordan håndterte jeg sinne, stolthet, latskap eller ønsket om anerkjennelse?" },
      { id: "utloste", q: "Hva utløste reaksjonene mine?" },
      { id: "selvkontroll", q: "Hva hjalp meg med å utvise selvkontroll?" },
      { id: "laere", q: "Hva kan jeg lære av situasjonen?" },
    ] },
  { key: "sykdommer", n: 4, title: "Hjertesykdommer", sub: "Hjertets sykdommer", icon: "HeartPulse",
    lead: "Velg frivillig et tema du ønsker å reflektere over. Ingen poeng beregnes, og refleksjonen er ikke en vurdering av hjertet ditt – den er en invitasjon til å koble undervisningen til din egen hverdag.",
    questions: [] },
  { key: "akhlaq", n: 5, title: "Akhlaq", sub: "Min karakter", icon: "Users",
    lead: "God karakter viser seg i møte med andre mennesker – særlig når det er krevende. Se på dagen med vennlige øyne og finn ett område å vokse i.",
    questions: [
      { id: "behandlet", q: "Hvordan behandlet jeg andre mennesker i dag?" },
      { id: "irritert", q: "Hvordan reagerte jeg da jeg ble irritert?" },
      { id: "aerlig", q: "Var jeg ærlig i mine ord og handlinger?" },
      { id: "uenighet", q: "Hvordan håndterte jeg uenighet?" },
      { id: "forbedre", q: "Hva kan jeg gjøre for å forbedre karakteren min?" },
    ] },
  { key: "vaner", n: 6, title: "Vaner", sub: "Selvdisiplin og vaner", icon: "Hourglass",
    lead: "Små, gjennomførbare steg er bedre enn store planer. Se på hvordan tiden ble brukt, uten krav om perfeksjon.",
    questions: [
      { id: "tiden", q: "Hvordan brukte jeg tiden min?" },
      { id: "hjalp", q: "Hvilke vaner hjalp meg?" },
      { id: "distraherte", q: "Hva distraherte meg fra viktige oppgaver?" },
      { id: "vane", q: "Hvilken konkret vane ønsker jeg å forbedre?" },
    ] },
  { key: "shukr", n: 7, title: "Shukr", sub: "Takknemlighet", icon: "Sun",
    lead: "Takknemlighet åpner hjertet. Skriv ned det du er takknemlig for – store og små ting.",
    verse: "q14_7",
    questions: [
      { id: "velsignelser", q: "Hvilke velsignelser har jeg mottatt i dag?" },
      { id: "forgitt", q: "Hva tar jeg ofte for gitt?" },
      { id: "mennesker", q: "Hvilke mennesker har hjulpet meg?" },
      { id: "handling", q: "Hvordan kan jeg uttrykke takknemlighet gjennom handling?" },
    ] },
  { key: "tawbah", n: 8, title: "Tawbah", sub: "Tawbah og forbedring", icon: "RefreshCw",
    lead: "Allahs barmhjertighet er større enn våre feil, og døren til tawbah er alltid åpen. Du trenger ikke skrive ned detaljer om synder – det holder å skrive generelt, eller bare tenke gjennom spørsmålene.",
    verse: "q39_53",
    questions: [
      { id: "rette", q: "Er det noe jeg ønsker å rette opp?" },
      { id: "forlate", q: "Er det en handling eller vane jeg ønsker å forlate?" },
      { id: "bedre", q: "Hvordan kan jeg gjøre et bedre valg neste gang?" },
      { id: "reparere", q: "Er det noe jeg kan reparere i forholdet til andre?" },
    ] },
  { key: "laerdom", n: 9, title: "Lærdom", sub: "Dagens lærdom", icon: "Lightbulb",
    lead: "Samle det viktigste fra dagen – det du vil ta med deg videre.",
    questions: [
      { id: "meg", q: "Hva lærte jeg om meg selv?" },
      { id: "hjertet", q: "Hva lærte jeg om hjertet eller nafs?" },
      { id: "innsikt", q: "Hvilken situasjon ga meg en viktig innsikt?" },
      { id: "videre", q: "Hva ønsker jeg å ta med meg videre?" },
    ] },
  { key: "intensjon", n: 10, title: "Intensjon", sub: "Morgendagens intensjon", icon: "Target",
    lead: "Sett opptil tre små, konkrete og frivillige mål for i morgen. Du finner dem igjen neste dag under «Mine mål». Det gis ingen poeng og ingen negative markeringer.",
    examples: ["Lytte ferdig før jeg svarer på kritikk.", "Sette av tid til Koranen.", "Gjøre en god handling uten å fortelle andre om den.", "Være mer tålmodig i en vanskelig situasjon."],
    questions: [] },
];
export const AREA_KEYS = AREAS.map((a) => a.key);
export const getArea = (key) => AREAS.find((a) => a.key === key);

// Temaer brukeren frivillig kan knytte til en refleksjon (filtrering i dagboken).
const THEME_LABELS = { niyyah: "Niyyah", allah: "Forholdet til Allah", nafs: "Nafs", sykdommer: "Hjertesykdommer", akhlaq: "Akhlaq", vaner: "Vaner", shukr: "Takknemlighet", tawbah: "Tawbah", laerdom: "Lærdom", intensjon: "Intensjon" };
export const THEMES = AREAS.map((a) => ({ id: a.key, label: THEME_LABELS[a.key] }));
export const themeLabel = (id) => (THEMES.find((t) => t.id === id) || {}).label || id;

// ───────── Hjertesykdommer: bygger på eksisterende moduldata ─────────
const firstSentences = (s, n = 2) => (String(s || "").match(/[^.!?]+[.!?]+/g) || [s]).slice(0, n).join(" ").trim();
export const DISEASE_CARDS = DISEASE_MODULES.map((m) => ({
  slug: m.slug,
  name: m.name,
  ar: m.ar,
  short: m.short,
  img: m.img,
  text: firstSentences(m.intro, 2),
  questions: (m.selfQ || []).slice(0, 3),
  cures: (m.cures || []).map((c, i) => ({ label: `Kur ${i + 1} – ${c.t}`, to: `/moduler/${m.slug}/kur-${i + 1}` })),
  to: `/moduler/${m.slug}`,
}));
export const getDiseaseCard = (slug) => DISEASE_CARDS.find((d) => d.slug === slug);

// ───────── Ukentlig muhāsabah ─────────
export const WEEKLY_QUESTIONS = [
  { id: "laerte", q: "Hva lærte jeg denne uken?" },
  { id: "utfordringer", q: "Hvilke utfordringer møtte jeg flere ganger?" },
  { id: "nafs", q: "Hvordan håndterte jeg nafsen?" },
  { id: "hjalp", q: "Hvilke handlinger hjalp meg?" },
  { id: "omrader", q: "Hvilke områder ønsker jeg å arbeide videre med?" },
  { id: "modul", q: "Hvilken undervisningsmodul vil jeg fordype meg i?", module: true },
  { id: "mal", q: "Hva er mine viktigste mål for neste uke?" },
];

export const GOAL_CADENCE = { dag: "Daglig", uke: "Ukentlig", ingen: "Uten fast frist" };
export const GOAL_STATUS = { aktiv: "Aktiv", fullfort: "Gjennomført", utsatt: "Utsatt", avsluttet: "Avsluttet" };
export const GOAL_TIPS = ["Små, konkrete og realistiske mål er lettere å gjennomføre.", "Formuler målet som en handling: «Lese én side Koran etter fajr».", "Det er ingen poeng og ingen nederlag – bare et neste steg."];

export const REMINDERS = [
  "Dette er en personlig refleksjon.",
  "Du velger selv hvor mye du vil skrive.",
  "Fokuser på lærdom og forbedring.",
  "Vær barmhjertig mot deg selv.",
];

export const verse = (k) => (k === "q59_18" ? Q59_18 : QURAN[k]);
