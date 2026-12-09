import { getModule } from "./index";

export const VERSION = "1.0";
export const SCALE = ["Aldri eller nesten aldri", "Sjelden", "Av og til", "Ofte", "Svært ofte eller nesten alltid"];
export const CATS = ["riya", "kibr", "hasad", "ujb", "sumah", "jah", "hiqd", "dhann", "bukhl", "ghaflah"];

// Undertemaer: tittel, praktisk råd og relevant undervisningsdel.
export const SUBS = {
  "riya.privat": ["Ulik innsats offentlig og privat", "Gjør én skjult god gjerning i uken, og la den private tilbedelsen få samme omsorg som den synlige.", "kur-2"],
  "riya.ros": ["Behov for ros", "Når du merker ønsket om ros, forny intensjonen med en kort bønn og fortsett handlingen.", "kur-1"],
  "riya.bilde": ["Ønske om å fremstå religiøs", "Øv på å la andre ha sitt bilde av deg; Allahs kunnskap om deg er nok.", "kur-3"],
  "kibr.kritikk": ["Vansker med å ta imot kritikk", "Si «du har rett» høyt når det er sant – særlig til yngre eller mindre erfarne.", "kur-2"],
  "kibr.status": ["Holdning til mennesker med lavere status", "Hils først og tjen dem du vanligvis overser.", "kur-2"],
  "kibr.feil": ["Å innrømme feil", "Reflekter over at alt du har, er en gave, og at innrømmelse er styrke.", "kur-1"],
  "hasad.suksess": ["Reaksjoner på andres suksess", "Gratuler oppriktig og be om barakah for den det gjelder.", "kur-2"],
  "hasad.sammenligning": ["Sammenligning og sosiale medier", "Se på dem som har mindre enn deg, og rydd i hva du følger.", "kur-3"],
  "hasad.glede": ["Glede over andres tap", "Minn deg selv på at misunnelse skader deg selv mest.", "kur-1"],
  "ujb.selv": ["Å tilskrive seg selv det gode", "Si «alhamdulillah» bevisst ved hver suksess.", "kur-1"],
  "ujb.ferdig": ["Følelsen av å være ferdig", "Sett et nytt læringsmål der du føler deg trygg.", "kur-3"],
  "ujb.feil": ["Blindhet for egne svakheter", "Ha en ukentlig, mild muhasabah med én styrke og ett forbedringsområde.", "kur-2"],
  "sumah.fortelle": ["Trang til å fortelle om gode gjerninger", "Vent 24 timer før du forteller, og spør om hensikten.", "kur-1"],
  "sumah.aere": ["Å hente æren tilbake", "Gi bevisst æren til andre for felles arbeid.", "kur-2"],
  "sumah.digitalt": ["Deling på sosiale medier", "Still tre spørsmål før du deler noe religiøst.", "kur-3"],
  "jah.posisjon": ["Ønske om posisjon og innflytelse", "Påta deg én oppgave uten tittel eller synlighet.", "kur-2"],
  "jah.andre": ["Vansker med å støtte andres initiativ", "Løft frem en yngre person og støtt et initiativ du ikke leder.", "kur-2"],
  "jah.aktelse": ["Avhengighet av andres aktelse", "Når du blir oversett, si «hasbiyallah» og vent med å svare.", "kur-3"],
  "hiqd.gammelt": ["Gamle konflikter som lever videre", "Be bønnen fra kapittel 59, vers 10 daglig.", "kur-2"],
  "hiqd.sinne": ["Uløst sinne", "Bruk de profetiske metodene mot sinne, og ta saken opp når du er rolig.", "kur-1"],
  "hiqd.forsoning": ["Forsoning og første steg", "Send en hilsen der det er trygt – den beste hilser først.", "kur-3"],
  "dhann.tolkning": ["Negative tolkninger som standard", "Finn tre alternative forklaringer før du konkluderer.", "kur-1"],
  "dhann.rykter": ["Rykter og videredeling", "Skill mellom kunnskap og antakelse, og del ikke uten å sjekke.", "kur-2"],
  "dhann.grupper": ["Mistro mot enkelte mennesker eller grupper", "Si noe positivt om én person hver dag.", "kur-3"],
  "bukhl.penger": ["Tilknytning til penger", "Sett opp en fast, liten månedlig donasjon.", "kur-2"],
  "bukhl.tid": ["Gjerrighet med tid og hjelp", "Gi av tid eller kunnskap til én person hver uke.", "kur-2"],
  "bukhl.frykt": ["Frykt for ikke å ha nok", "Reflekter over kapittel 34, vers 39 og gi likevel – om enn lite.", "kur-1"],
  "ghaflah.bonn": ["Fravær av nærvær i bønnen", "Sitt to minutter med tasbih og stillhet etter hver bønn.", "kur-1"],
  "ghaflah.skjerm": ["Distraksjoner og skjermtid", "Innfør 15 minutter skjermfri tid hver dag.", "kur-3"],
  "ghaflah.doden": ["Glemsel av døden og livets retning", "Skriv ned hva du ville prioritert med ett år igjen.", "kur-2"],
};

const Q = {
  riya: [
    ["riya.privat", "Når du har muligheten til å utføre en god gjerning som ingen andre vil få vite om, hvor ofte velger du å la være fordi du ikke får den samme anerkjennelsen som ved en synlig god gjerning?"],
    ["riya.privat", "Hvor ofte merker du at bønnen din blir lengre, roligere eller vakrere når andre ser på, enn når du ber alene hjemme?"],
    ["riya.ros", "Når en god gjerning du har gjort, ikke blir lagt merke til, hvor ofte kjenner du en skuffelse som gjør at du får mindre lyst til å gjøre den igjen?"],
    ["riya.bilde", "Hvor ofte tilpasser du bevisst ordvalg, klær eller oppførsel i religiøse sammenhenger for at andre skal oppfatte deg som mer from enn du selv opplever deg?"],
    ["riya.ros", "I frivillig arbeid eller i moskeen: Hvor ofte opplever du at motivasjonen faller merkbart når oppgaven er usynlig og ingen takker for den?"],
  ],
  kibr: [
    ["kibr.kritikk", "Når en person med mindre erfaring eller status enn deg påpeker en feil du har gjort, hvor ofte avviser du en berettiget kritikk fordi du har vanskelig for å akseptere hvem den kommer fra?"],
    ["kibr.status", "Hvor ofte velger du å overse, avbryte eller snakke nedlatende til mennesker du opplever har lavere utdanning, inntekt eller sosial posisjon enn deg?"],
    ["kibr.feil", "Når du innser at du tok feil i en diskusjon, hvor ofte unngår du å innrømme det fordi det føles som et nederlag?"],
    ["kibr.kritikk", "Når forslagene dine blir avvist i en gruppe, hvor ofte trekker du deg tilbake eller blir avvisende mot gruppen i stedet for å vurdere argumentene?"],
    ["kibr.status", "Hvor ofte føler du deg for god til praktiske oppgaver, som å rydde, vaske eller bære, når du er med på et felles arrangement?"],
  ],
  hasad: [
    ["hasad.suksess", "Når en person du kjenner oppnår noe du selv lenge har ønsket deg, hvor ofte merker du at du aktivt nedvurderer vedkommendes prestasjon fremfor å anerkjenne den?"],
    ["hasad.sammenligning", "Etter å ha sett andres liv på sosiale medier, hvor ofte sitter du igjen med en vedvarende misnøye med ditt eget liv?"],
    ["hasad.glede", "Når det går dårlig for noen du har konkurrert med eller sammenlignet deg med, hvor ofte kjenner du en stille tilfredshet du ikke prøver å motarbeide?"],
    ["hasad.suksess", "Hvor ofte har du vanskelig for å gratulere oppriktig når et søsken, en venn eller en kollega får noe godt?"],
    ["hasad.sammenligning", "Hvor ofte velger du å holde tilbake hjelp, råd eller informasjon fordi du ikke ønsker at en annen skal gjøre det bedre enn deg?"],
  ],
  ujb: [
    ["ujb.selv", "Når du lykkes med noe, hvor ofte tenker du at det først og fremst skyldes dine egne evner, uten å tenke på at det er en gave fra Allah?"],
    ["ujb.ferdig", "Etter perioder med mye tilbedelse, som Ramadan, hvor ofte opplever du at du har «gjort nok» og senker innsatsen markant?"],
    ["ujb.feil", "Når en påminnelse eller forelesning handler om en svakhet, hvor ofte tenker du at den passer bedre for andre enn for deg?"],
    ["ujb.selv", "Hvor ofte går du tilbake og gleder deg over egne prestasjoner, innlegg eller ros på en måte som gjør deg mer opptatt av deg selv?"],
    ["ujb.feil", "Når noen påpeker en feil ved noe du regner deg som flink til, hvor ofte blir du støtt i stedet for nysgjerrig?"],
  ],
  sumah: [
    ["sumah.fortelle", "Etter at du har gjort en god gjerning i det stille, hvor ofte finner du en grunn til å nevne den for andre uten at det egentlig er nødvendig?"],
    ["sumah.aere", "Når du har bidratt til et godt resultat, men en annen person får anerkjennelsen, hvor ofte forsøker du å trekke oppmerksomheten tilbake til din egen innsats selv når det ikke er nødvendig?"],
    ["sumah.digitalt", "Hvor ofte deler du religiøse handlinger, veldedighet eller umrah på sosiale medier og følger deretter nøye med på hvor mange som reagerer?"],
    ["sumah.fortelle", "Hvor ofte minner du familie eller venner om hva du har gjort for dem, særlig i uenigheter?"],
    ["sumah.aere", "Hvor ofte blir du skuffet når innsatsen din ikke blir nevnt i en tale, takk eller oppsummering?"],
  ],
  jah: [
    ["jah.andre", "Når du får en viktig rolle i et fellesskap, hvor ofte blir det vanskelig å støtte gode initiativer dersom de ledes av andre og ikke gir deg innflytelse?"],
    ["jah.posisjon", "Hvor ofte velger du oppgaver, verv eller prosjekter først og fremst ut fra hvor synlige eller prestisjefylte de er?"],
    ["jah.aktelse", "Når du ikke blir spurt om råd i en sak du mener du burde vært spurt om, hvor ofte føler du deg krenket over lengre tid?"],
    ["jah.posisjon", "Hvor ofte tier du om noe du mener er rett, fordi du er redd for å miste respekt eller posisjon?"],
    ["jah.andre", "Når en yngre eller ny person får ansvar du selv har hatt, hvor ofte kjenner du motstand mot å gi slipp?"],
  ],
  hiqd: [
    ["hiqd.gammelt", "Når noen tidligere har behandlet deg dårlig, hvor ofte lar du den gamle konflikten føre til at du tolker vedkommendes nåværende handlinger negativt uten tilstrekkelig grunnlag?"],
    ["hiqd.sinne", "Hvor ofte går du og bærer på sinne etter en konflikt i flere dager uten å ta det opp eller forsøke å løse det?"],
    ["hiqd.forsoning", "Når det har vært brudd mellom deg og et familiemedlem eller en venn, hvor ofte venter du bevisst på at den andre skal ta det første steget?"],
    ["hiqd.gammelt", "Hvor ofte spiller du av gamle krenkelser i tankene, slik at de føles like sterke som da de skjedde?"],
    ["hiqd.forsoning", "Hvor ofte merker du at du ikke klarer å be oppriktig for en person som har såret deg?"],
  ],
  dhann: [
    ["dhann.tolkning", "Når en venn ikke svarer på meldinger eller hilser kort, hvor ofte konkluderer du med at vedkommende har noe imot deg, uten å vite det?"],
    ["dhann.rykter", "Hvor ofte deler du videre noe negativt du har hørt om en person, uten å ha sjekket om det stemmer?"],
    ["dhann.tolkning", "Når noen gjør en god gjerning, hvor ofte tenker du at de egentlig har skjulte, egoistiske motiver?"],
    ["dhann.grupper", "Hvor ofte møter du visse mennesker eller grupper med mistro før du har blitt kjent med dem?"],
    ["dhann.rykter", "Hvor ofte trekker du konklusjoner om en person ut fra et kort klipp, skjermbilde eller én enkelt hendelse?"],
  ],
  bukhl: [
    ["bukhl.penger", "Når det er innsamling til et godt formål og du har råd til å gi, hvor ofte tenker du «noen andre gir sikkert» og lar være?"],
    ["bukhl.frykt", "Hvor ofte holder frykten for ikke å ha nok i fremtiden deg tilbake fra å gi, selv når økonomien din er stabil?"],
    ["bukhl.tid", "Når noen ber deg om hjelp som koster deg tid, men som du har mulighet til å gi, hvor ofte finner du en unnskyldning for å slippe?"],
    ["bukhl.penger", "Hvor ofte gir du det minste mulige – til familie, gaver eller veldedighet – selv når du kunne gitt mer uten å skade deg selv?"],
    ["bukhl.tid", "Hvor ofte er du sparsom med ros, hilsener eller oppmuntring overfor mennesker rundt deg?"],
  ],
  ghaflah: [
    ["ghaflah.bonn", "Hvor ofte fullfører du en bønn uten å huske noe av det du har sagt eller lest?"],
    ["ghaflah.skjerm", "Hvor ofte bruker du fritid på skjerm og underholdning i timevis, og sitter igjen med en følelse av at tiden forsvant?"],
    ["ghaflah.doden", "Hvor ofte går det uker uten at du tenker over døden, det hinsidige eller hva du ønsker at livet ditt skal ha betydd?"],
    ["ghaflah.bonn", "Hvor ofte utsetter du bønnen til siste liten fordi du er opptatt med ting som egentlig kunne ventet?"],
    ["ghaflah.skjerm", "Hvor ofte griper du etter telefonen i stedet for å være i stillhet, dhikr eller refleksjon når du har et ledig øyeblikk?"],
  ],
};

export const QUESTIONS = [0, 1, 2, 3, 4].flatMap((i) => CATS.map((c, k) => ({ id: `${c}-${i + 1}`, cat: c, sub: Q[c][i][0], t: Q[c][i][1], o: (i * 3 + k) % 10 })))
  .sort((a, b) => a.o - b.o || a.id.localeCompare(b.id));

// [øvre grense, navn, søylefarge, tekstfarge]
export const LEVELS = [[1.8, "Lite selvrapportert utfordring", "#2f7a5a", "#24654a"], [2.6, "Noe selvrapportert utfordring", "#7d9a3c", "#55702a"], [3.4, "Moderat selvrapportert utfordring", "#d29a2e", "#9a6a12"], [4.2, "Betydelig selvrapportert utfordring", "#c4602f", "#a4481c"], [5.01, "Høy selvrapportert utfordring", "#a8322a", "#962a22"]];
export const levelOf = (m) => LEVELS.find(([max]) => m < max);

export const levelIndex = (m) => LEVELS.findIndex(([max]) => m < max);
export const TOTAL = QUESTIONS.length;
export const ELEVATED = 2.6; // fra «Moderat» og oppover regnes et område som prioritert

// Hva hvert nivå kan bety – formulert som mulige tendenser, aldri som diagnose.
export const LEVEL_TEXT = [
  "Svarene dine tyder på at dette sjelden oppleves som en utfordring for deg nå. Takk Allah for det, og vær likevel årvåken: hjertesykdommer kan vokse stille.",
  "Svarene dine tyder på at dette kan dukke opp i enkelte situasjoner. Det er menneskelig, og det kan være nyttig å legge merke til når det skjer.",
  "Svarene dine tyder på at dette viser seg i flere situasjoner. Det kan være et godt område å arbeide bevisst med over tid.",
  "Svarene dine tyder på at dette ofte preger tanker eller handlinger. Det kan være et naturlig sted å begynne arbeidet med hjertet.",
  "Svarene dine tyder på at dette svært ofte preger hverdagen din. Ta det som en invitasjon til forbedring med håp – ikke som en dom over deg eller din tro.",
];

// Grupper av hjertesykdommer med felles rot (brukes til å beskrive sammenhenger i svarmønsteret).
const GROUPS = [
  { id: "blikk", cats: ["riya", "sumah", "jah", "ujb"], t: "Menneskers blikk og anerkjennelse", d: "Flere av områdene der du rapporterer utfordringer, handler om hvordan du blir sett av andre. Riya, sum'ah, kjærlighet til status og selvbeundring har ofte en felles rot: at hjertet søker sin verdi hos mennesker i stedet for hos Allah. Arbeid med ikhlas – oppriktig intensjon – kan derfor virke på flere områder samtidig." },
  { id: "andre", cats: ["kibr", "hasad", "hiqd", "dhann"], t: "Forholdet til andre mennesker", d: "Flere av områdene du rapporterer utfordringer i, handler om hvordan du ser på og møter andre: arroganse, misunnelse, nag og negative antakelser. Disse forsterker ofte hverandre. En felles inngang er å øve på å se andre med barmhjertighet, og på å ønske for andre det du ønsker for deg selv." },
  { id: "dunya", cats: ["bukhl", "ghaflah", "jah"], t: "Tilknytning til det dennesidige", d: "Svarene dine peker mot en mulig felles tendens: at hjertet holdes fast av det dennesidige – penger, tid, status eller distraksjoner – på bekostning av bevisstheten om Allah og det hinsidige. Påminnelse om døden og regelmessig dhikr er klassiske midler som berører alle disse områdene." },
];

// Mønstre på tvers av undertemaer.
const SUB_PATTERNS = [
  { subs: ["hasad.sammenligning", "sumah.digitalt", "ghaflah.skjerm"], t: "Den digitale hverdagen", d: "Flere av svarene dine knytter utfordringene til skjerm og sosiale medier – sammenligning, deling eller tid som forsvinner. Det kan være verdt å se på den digitale hverdagen som ett samlet arbeidsområde, for eksempel med faste skjermfrie perioder og en gjennomgang av hva du følger." },
  { subs: ["kibr.kritikk", "kibr.feil", "ujb.feil"], t: "Å se og innrømme egne feil", d: "Flere svar tyder på at det kan være krevende å ta imot kritikk eller innrømme feil. Både kibr og ujb kan gjøre det vanskelig å se egne svakheter. En mild, ukentlig selvransakelse (muhasabah) og øvelse i å si «du har rett» kan hjelpe på begge områder." },
  { subs: ["hiqd.gammelt", "hiqd.sinne", "dhann.tolkning"], t: "Gamle sår og negative tolkninger", d: "Svarene dine tyder på at tidligere konflikter og uløst sinne kan farge hvordan du tolker andre i dag. Nag og negative antakelser henger ofte sammen: det ene gir næring til det andre. Å søke forsoning der det er trygt, og å lete etter gode forklaringer på andres handlinger, kan bryte sirkelen." },
  { subs: ["riya.ros", "sumah.aere", "jah.aktelse"], t: "Behov for å bli lagt merke til", d: "Flere svar handler om skuffelse når innsatsen din ikke blir sett eller nevnt. Dette behovet er menneskelig, men kan over tid svekke oppriktigheten. Skjulte gode gjerninger og bevisst å gi æren til andre er konkrete motvekter." },
  { subs: ["bukhl.frykt", "bukhl.penger", "hasad.suksess"], t: "Frykt for å ha for lite", d: "Svarene dine kan tyde på en underliggende uro for ikke å ha nok – enten penger eller suksess sammenlignet med andre. Tillit til Allahs forsørgelse (tawakkul) og takknemlighet for det man har, er felles kurer for denne uroen." },
];

export const UNSURE = "u"; // «Usikker / ikke relevant» – teller som besvart, men inngår ikke i beregningen
export const ANSWER_LABEL = (v) => (v === UNSURE ? "Usikker / ikke relevant" : SCALE[v - 1]);
export const fmtMean = (m) => (m == null ? "–" : m.toFixed(1).replace(".", ","));
const isNum = (v) => v >= 1 && v <= 5;

function linkWhy(a, b) {
  const ma = getModule(a), mb = getModule(b);
  const l = ma.links.find((x) => x.to === b) || mb.links.find((x) => x.to === a);
  return l ? l.why : null;
}

export function countAnswered(answers) {
  return QUESTIONS.filter((q) => answers[q.id] === UNSURE || isNum(answers[q.id])).length;
}

export function analyze(answers, date = new Date().toISOString()) {
  const results = CATS.map((cat) => {
    const qs = QUESTIONS.filter((q) => q.cat === cat);
    const vals = qs.map((q) => answers[q.id]).filter(isNum);
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const high = qs.filter((q) => isNum(answers[q.id]) && answers[q.id] >= 4);
    const unsure = qs.filter((q) => answers[q.id] === UNSURE).length;
    const subs = [...new Set(high.map((q) => q.sub))];
    const ok = vals.length >= 3; // minst tre av fem utsagn må være besvart på skalaen
    const li = ok ? levelIndex(mean) : -1;
    return { cat, n: vals.length, unsure, mean, li, ok, level: ok ? levelOf(mean) : null, subs, high };
  });
  const byMean = (a, b) => b.mean - a.mean || b.high.length - a.high.length || CATS.indexOf(a.cat) - CATS.indexOf(b.cat);
  const elevated = results.filter((r) => r.ok && r.mean >= ELEVATED).sort(byMean);
  // Uten forhøyede områder lager vi en plan for vedlikehold og styrking ut fra området med høyest gjennomsnitt.
  const maintenance = elevated.length === 0;
  const priorities = (maintenance ? results.filter((r) => r.ok).sort(byMean).slice(0, 1) : elevated.slice(0, 3)).map((r) => r.cat);
  const strong = results.filter((r) => r.ok && r.mean < 1.8).map((r) => r.cat);
  const answered = countAnswered(answers);
  const values = QUESTIONS.map((q) => answers[q.id]).filter(isNum);
  const uniform = values.length >= 40 && new Set(values).size === 1;
  return { version: VERSION, date, answers, answered, results, priorities, maintenance, strong, uniform, elevated: elevated.map((r) => r.cat) };
}

// Sammenhenger mellom svarmønstre – kun basert på brukerens faktiske svar.
export function patterns(an) {
  const out = [];
  const el = an.elevated;
  const highSubs = new Set(an.results.flatMap((r) => r.subs));
  GROUPS.forEach((g) => {
    const hit = g.cats.filter((c) => el.includes(c));
    if (hit.length >= 2) out.push({ kind: "group", t: g.t, d: g.d, cats: hit });
  });
  for (let i = 0; i < el.length; i++) for (let j = i + 1; j < el.length; j++) {
    const why = linkWhy(el[i], el[j]);
    if (why && out.filter((p) => p.kind === "link").length < 4) out.push({ kind: "link", t: `${getModule(el[i]).name} og ${getModule(el[j]).name}`, d: why, cats: [el[i], el[j]] });
  }
  SUB_PATTERNS.forEach((p) => {
    const hit = p.subs.filter((s) => highSubs.has(s));
    if (hit.length >= 2) out.push({ kind: "sub", t: p.t, d: p.d, cats: [...new Set(hit.map((s) => s.split(".")[0]))], subs: hit });
  });
  if (el.length === 1) out.push({ kind: "single", t: "Ett tydelig område", d: `Svarene dine peker særlig mot ${getModule(el[0]).name}, mens de andre områdene ligger lavere. Det gir et klart utgangspunkt: Å arbeide grundig med ett område om gangen er ofte mer virkningsfullt enn å forsøke alt samtidig.`, cats: el });
  if (el.length >= 6) out.push({ kind: "broad", t: "Mange områder samtidig", d: "Svarene dine viser utfordringer på mange områder samtidig. Det kan skyldes en krevende periode, høy selvkritikk eller at du har vært svært ærlig med deg selv – alt dette er forståelig. Begynn med de prioriterte områdene og la resten vente. Små, faste steg er bedre enn store planer som blir for tunge.", cats: [] });
  if (an.maintenance) out.push({ kind: "calm", t: "Ingen områder skiller seg tydelig ut", d: "Ingen av de ti områdene ligger på moderat nivå eller høyere i dine svar. Det kan bety at du er kommet langt, men det kan også være vanskelig å se seg selv tydelig. Bruk planen som vedlikehold, og vurder å ta analysen på nytt om noen måneder.", cats: [] });
  return out;
}

// Personlige refleksjonsspørsmål knyttet til de konkrete utsagnene brukeren svarte høyest på.
export function reflections(an) {
  const out = [];
  an.priorities.forEach((cat) => {
    const r = an.results.find((x) => x.cat === cat), m = getModule(cat);
    const prompts = ["Tenk på en konkret situasjon der dette skjedde. Hva følte du i øyeblikket, og hva var det du egentlig ønsket deg?", "Hva tror du ligger under dette mønsteret – og hvordan ville du ønsket å reagere neste gang?"];
    [...r.high].sort((a, b) => (an.answers[b.id] || 0) - (an.answers[a.id] || 0)).slice(0, 2).forEach((q, i) => out.push({ cat, quote: q.t, v: an.answers[q.id], prompt: prompts[i] }));
    m.selfQ.slice(0, r.high.length ? 2 : 3).forEach((q) => out.push({ cat, prompt: q }));
  });
  out.push({ cat: null, prompt: "Hvilket av funnene i denne rapporten kjenner du deg mest igjen i – og hvilket overrasket deg?" });
  out.push({ cat: null, prompt: "Hva er ett lite steg du kan ta allerede i dag, og hvem kan støtte deg i det?" });
  return out;
}

// Praktiske anbefalinger fra undertemaene brukeren svarte høyt på, supplert med modulens kurer.
export function recommendations(an) {
  const out = [];
  an.priorities.forEach((cat) => {
    const r = an.results.find((x) => x.cat === cat), m = getModule(cat);
    r.subs.forEach((s) => out.push({ cat, t: SUBS[s][0], d: SUBS[s][1], to: `/moduler/${cat}/${SUBS[s][2]}` }));
    if (r.subs.length < 2) m.cures.slice(0, 2 - r.subs.length).forEach((c, i) => out.push({ cat, t: `Kur ${i + 1}: ${c.t}`, d: c.ex[0], to: `/moduler/${cat}/kur-${i + 1}` }));
  });
  an.results.filter((r) => !an.priorities.includes(r.cat)).flatMap((r) => r.subs.map((s) => ({ r, s }))).slice(0, 4)
    .forEach(({ r, s }) => out.push({ cat: r.cat, t: SUBS[s][0], d: SUBS[s][1], to: `/moduler/${r.cat}/${SUBS[s][2]}`, minor: true }));
  return out;
}

// Anbefalte undervisningsdeler: prioriterte moduler med målrettede deler.
export function recommendedModules(an) {
  return an.priorities.map((cat) => {
    const r = an.results.find((x) => x.cat === cat), m = getModule(cat);
    const partSlugs = [...new Set(["introduksjon", ...r.subs.map((s) => SUBS[s][2]), "selvrefleksjon"])];
    const parts = partSlugs.map((p) => m.parts.find((x) => x.slug === p)).filter(Boolean).map((p) => ({ title: p.title, to: `/moduler/${cat}/${p.slug}` }));
    return { cat, parts };
  });
}

const stripWeek = (t) => t.replace(/^(Uke|Dag) [\d–-]+( og \d+)?:\s*/, "");
const T = (id, text, to) => ({ id, text, to });

// Personlig 30-dagers slagplan: ukemål, daglige handlinger, lesning og refleksjon.
export function buildPlan(an) {
  const [p, ...sec] = an.priorities;
  if (!p) return null;
  const m = getModule(p), r = an.results.find((x) => x.cat === p);
  const base = `/moduler/${p}`;
  const read = (slug) => { const part = m.parts.find((x) => x.slug === slug); return part ? { label: part.title, to: `${base}/${slug}` } : null; };
  const tips = r.subs.map((s) => SUBS[s][1]);
  const ex = m.cures.map((c) => c.ex);
  const plan = m.plan.map(stripWeek);
  const selfQ = m.selfQ, sumQ = m.sumQ;
  const pick = (arr, i) => arr[i % arr.length];
  const D = (n, title, rd, action, reflect, extra) => ({ id: `d${n}`, n, title, read: rd, action, reflect, ...extra });

  const days = [
    D(1, "Intensjon og utgangspunkt", read("introduksjon"), `Skriv ned hvorfor du ønsker å arbeide med ${m.name} de neste 30 dagene, og be om Allahs hjelp.`, pick(selfQ, 0)),
    D(2, "Hva sier Koranen og Sunnah?", read("koran-og-hadith"), "Velg ett vers eller én hadith fra dagens lesning og les det morgen og kveld.", "Hvilket av tekstene berørte deg mest – og hvorfor?"),
    D(3, "Røttene", read("arsaker"), tips[0] || plan[0], pick(selfQ, 1)),
    D(4, "Kjennetegn i hverdagen", read("kjennetegn"), "Legg merke til – uten å dømme deg selv – én situasjon i dag der kjennetegnene kan vise seg.", pick(selfQ, 2)),
    D(5, "Ærlig selvrefleksjon", read("selvrefleksjon"), plan[0], pick(selfQ, 3)),
    D(6, "Konsekvenser", read("konsekvenser"), "Gjør én god gjerning i dag med en bevisst fornyet intensjon.", "Hva står på spill for meg hvis jeg ikke tar tak i dette?"),
    D(7, "Ukesoppsummering", null, "Sett av ti minutter til muhasabah: Hva har du lagt merke til denne uken?", "Hva har jeg lært om meg selv denne uken?", { review: true }),

    D(8, `Kur 1 – ${m.cures[0].t}`, read("kur-1"), pick(ex[0], 0), "Hvilken del av denne kuren tror jeg blir mest krevende for meg?"),
    D(9, "Praktiser kur 1", null, pick(ex[0], 1), pick(selfQ, 4)),
    D(10, "Praktiser kur 1", null, tips[1] || pick(ex[0], 2), "Når kjente jeg sist på dette – og hva utløste det?"),
    D(11, "Fordypning", read("utvikling"), pick(ex[0], 3), "Hvor i utviklingsforløpet kjenner jeg meg igjen?"),
    D(12, "Praktiser kur 1", null, plan[1] || pick(ex[0], 0), pick(sumQ, 0)),
    D(13, "Praktiser kur 1", null, pick(ex[0], 1), "Hva har blitt litt lettere siden dag 8?"),
    D(14, "Ukesoppsummering", null, "Muhasabah: Gå gjennom øvelsene fra uke 2 og velg én du vil fortsette med.", "Hva har fungert, og hva vil jeg justere?", { review: true }),

    D(15, `Kur 2 – ${m.cures[1].t}`, read("kur-2"), pick(ex[1], 0), "Hvordan kan denne kuren passe inn i min hverdag?"),
    D(16, "Praktiser kur 2", null, pick(ex[1], 1), pick(selfQ, 5)),
    D(17, "Praktiser kur 2", null, tips[2] || pick(ex[1], 2), "Hvilken god egenskap ønsker jeg å bygge i stedet?"),
    D(18, `Kur 3 – ${m.cures[2].t}`, read("kur-3"), pick(ex[2], 0), "Hva kan beskytte meg mot å falle tilbake?"),
    D(19, "Praktiser kur 3", null, pick(ex[2], 1), pick(sumQ, 1)),
    D(20, "Praktiser kur 3", null, plan[2] || pick(ex[2], 2), "Hvem har vist meg et godt eksempel på motsatt egenskap?"),
    D(21, "Ukesoppsummering", null, "Muhasabah: Hvilke av kurene har gitt mest ro i hjertet?", "Hva vil jeg takke Allah for etter denne uken?", { review: true }),

    D(22, "Sammenhenger", read("sammenhenger"), pick(ex[1], 3), "Hvilke andre hjertesykdommer henger sammen med dette hos meg?"),
    D(23, "Oppsummering", read("oppsummering"), plan[3] || pick(ex[2], 3), pick(sumQ, 2)),
    D(24, "Kunnskapstest", { label: "Ta modulens kunnskapstest", to: `${base}/kunnskapstest` }, pick(ex[0], 2), "Hva har jeg forstått bedre enn for en måned siden?"),
    D(25, "Viderefør det som virker", null, pick(ex[1], 0), "Hvilken vane vil jeg holde fast ved?"),
    D(26, "Viderefør det som virker", null, pick(ex[2], 0), pick(selfQ, 6)),
    D(27, "Viderefør det som virker", null, tips[3] || pick(ex[2], 1), "Hvordan kan jeg være barmhjertig med meg selv når jeg snubler?"),
    D(28, "Ukesoppsummering", null, "Muhasabah: Sammenlign hvordan du har det nå med dag 1.", "Hva har endret seg – i tanker, ord eller handlinger?", { review: true }),

    D(29, "Veien videre", null, "Skriv ned to vaner du vil videreføre neste måned.", pick(sumQ, 0)),
    D(30, "Takknemlighet og ny intensjon", null, "Be om at Allah tar imot innsatsen, og bestem når du vil ta hjerteanalysen på nytt.", "Hva vil jeg arbeide med neste måned?"),
  ];

  // Ingen dag skal gjenta nøyaktig samme handling eller refleksjon som en tidligere dag.
  const altActions = [
    "Gjenta den øvelsen fra denne uken som føltes mest krevende, og legg merke til hva som er annerledes nå.",
    "Les dagens eller gårsdagens undervisningsdel én gang til, og skriv ned én setning du vil ta med deg.",
    "Sett av fem minutter til dhikr etter en av dagens bønner, og be spesielt om hjelp med dette området.",
    "Be en du stoler på om en ærlig og vennlig tilbakemelding på hvordan du har det med dette.",
    "Legg merke til én situasjon i dag der du handlet bedre enn før, og takk Allah for det.",
    "Skriv ned én konkret situasjon som ofte utløser dette, og planlegg hvordan du vil møte den neste gang.",
    "Lær deg en kort du'a for et rent hjerte, og bruk den i dag.",
    "Gjør én god gjerning i dag uten å fortelle det til noen.",
    "Gå gjennom notatene dine fra de siste dagene og marker det som har hjulpet mest.",
    "Søk tilgivelse (istighfar) hundre ganger i løpet av dagen, med nærvær i hjertet.",
  ];
  const altReflect = [
    "Hva har jeg lagt merke til i hjertet mitt i dag?",
    "Hvilke tanker kom før handlingen – og kunne jeg ha stoppet dem tidligere?",
    "Hvordan ville jeg ønsket at Allah skulle se meg i dag?",
    "Hva gjorde det lettere – og hva gjorde det vanskeligere – i dag?",
    "Hvilken god egenskap vokste litt i meg i dag?",
  ];
  const seenA = new Set(), seenR = new Set();
  let ai = 0, ri = 0;
  days.forEach((d) => {
    while (seenA.has(d.action) && ai < altActions.length) d.action = altActions[ai++];
    while (seenR.has(d.reflect) && ri < altReflect.length) d.reflect = altReflect[ri++];
    seenA.add(d.action); seenR.add(d.reflect);
  });

  // Sekundære områder vevd inn i uke 2–4.
  sec.forEach((s, j) => {
    const sm = getModule(s), sr = an.results.find((x) => x.cat === s);
    const sTip = sr.subs[0] ? SUBS[sr.subs[0]][1] : sm.cures[0].ex[0];
    const slots = j === 0 ? [11, 18, 25] : [12, 19, 26];
    const items = [
      { area: s, text: `Les «Kur 1 – ${sm.cures[0].t}» i modulen om ${sm.name}.`, to: `/moduler/${s}/kur-1` },
      { area: s, text: sTip, to: sr.subs[0] ? `/moduler/${s}/${SUBS[sr.subs[0]][2]}` : `/moduler/${s}/kur-1` },
      { area: s, text: sm.cures[2].ex[0], to: `/moduler/${s}/kur-3` },
    ];
    slots.forEach((n, k) => { days[n - 1].extra = [...(days[n - 1].extra || []), items[k]]; });
  });

  const areas = [p, ...sec].map((c) => getModule(c).name);
  const areaText = areas.length > 1 ? `${areas.slice(0, -1).join(", ")} og ${areas[areas.length - 1]}` : areas[0];
  const weeks = [
    { tab: "Kunnskap", t: "Uke 1 – Kunnskap og bevissthet", goal: `Forstå hva ${m.name} er, hvor den kommer fra, og hvordan den kan vise seg hos deg.`, desc: `Denne uken bygger du kunnskap. Du leser de grunnleggende delene av modulen om ${m.name} og legger merke til – uten å dømme deg selv – hvordan det kan vise seg i hverdagen.`, days: [1, 7] },
    { tab: "Årsaker", t: "Uke 2 – Arbeid med underliggende årsaker", goal: `Praktiser kur 1: ${m.cures[0].t}.${sec[0] ? ` Begynn også på ${getModule(sec[0]).name}.` : ""}`, desc: `I denne uken fokuserer du på å identifisere og arbeide med røttene til de viktigste utfordringene dine: ${areaText}.`, days: [8, 14] },
    { tab: "Gode egenskaper", t: "Uke 3 – Utvikling av gode egenskaper", goal: `Praktiser kur 2 og 3: ${m.cures[1].t} og ${m.cures[2].t}.`, desc: "Nå erstatter du det skadelige med det gode. Kurene i denne uken handler om å bygge egenskaper som beskytter hjertet over tid.", days: [15, 21] },
    { tab: "Vedlikehold", t: "Uke 4 – Vedlikehold og veien videre", goal: "Se sammenhengene, test kunnskapen og gjør de gode vanene varige.", desc: "Den siste delen handler om å befeste det du har lært: se sammenhengene, test kunnskapen, velg vaner å videreføre og forny intensjonen.", days: [22, 30] },
  ];
  return { primary: p, secondary: sec, maintenance: an.maintenance, weeks, days };
}

// Lagring kun i brukerens egen nettleser. Ingenting sendes ut.
const KEY = "hjerteanalyse:v1", PLAN_KEY = "hjerteanalyse:plan:v1";
const safe = (fn, fb) => { try { return fn(); } catch { return fb; } };
export const store = {
  load: () => safe(() => JSON.parse(localStorage.getItem(KEY)) || null, null),
  save: (v) => safe(() => localStorage.setItem(KEY, JSON.stringify(v))),
  loadChecks: () => safe(() => JSON.parse(localStorage.getItem(PLAN_KEY)) || {}, {}),
  saveChecks: (v) => safe(() => localStorage.setItem(PLAN_KEY, JSON.stringify(v))),
  clear: () => safe(() => { localStorage.removeItem(KEY); localStorage.removeItem(PLAN_KEY); }),
};
