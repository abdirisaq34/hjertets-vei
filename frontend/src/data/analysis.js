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

export const LEVELS = [[1.8, "Lite selvrapportert utfordring", "#2f7a5a"], [2.6, "Noe selvrapportert utfordring", "#8fa04a"], [3.4, "Moderat selvrapportert utfordring", "#C9A45C"], [4.2, "Betydelig selvrapportert utfordring", "#c98a4a"], [5.01, "Høy selvrapportert utfordring", "#a8553f"]];
export const levelOf = (m) => LEVELS.find(([max]) => m < max);

export function analyze(answers) {
  const results = CATS.map((cat) => {
    const qs = QUESTIONS.filter((q) => q.cat === cat);
    const vals = qs.map((q) => answers[q.id]).filter((v) => v >= 1 && v <= 5);
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const subs = [...new Set(qs.filter((q) => answers[q.id] >= 4).map((q) => q.sub))];
    return { cat, n: vals.length, mean, ok: vals.length >= 4, level: mean ? levelOf(mean) : null, subs, high: qs.filter((q) => answers[q.id] >= 4) };
  });
  const priorities = results.filter((r) => r.ok && r.mean >= 2.6).sort((a, b) => b.mean - a.mean || b.subs.length - a.subs.length).slice(0, 3);
  const strong = results.filter((r) => r.ok && r.mean < 1.8);
  const answered = Object.values(answers).filter((v) => v >= 1 && v <= 5).length;
  return { version: VERSION, date: new Date().toISOString(), answered, results, priorities: priorities.map((p) => p.cat), strong: strong.map((s) => s.cat) };
}

const T = (id, text, to) => ({ id, text, to });
export function buildPlan(an) {
  const [p, ...sec] = an.priorities;
  if (!p) return null;
  const m = getModule(p), r = an.results.find((x) => x.cat === p);
  const base = `/moduler/${p}`;
  const subTips = r.subs.map((s, i) => T(`s${i}`, `${SUBS[s][0]}: ${SUBS[s][1]}`, `${base}/${SUBS[s][2]}`));
  const weeks = [
    { t: "Uke 1 – Kunnskap og bevissthet", goal: `Forstå ${m.name} – ${m.short.toLowerCase()} – og dens kjennetegn og røtter.`, tasks: [T("w1a", `Les «Introduksjon og definisjon» i modulen om ${m.name}.`, `${base}/introduksjon`), T("w1b", "Les «Tegn og kjennetegn» og «Årsaker og røtter».", `${base}/kjennetegn`), T("w1c", `Reflekter: ${m.selfQ[0]}`, `${base}/selvrefleksjon`), T("w1d", `Reflekter: ${m.selfQ[1]}`, `${base}/selvrefleksjon`)] },
    { t: "Uke 2 – Arbeid med underliggende årsaker", goal: `Arbeid med kur 1: ${m.cures[0].t}.`, tasks: [T("w2a", `Les «Kur 1 – ${m.cures[0].t}».`, `${base}/kur-1`), ...m.cures[0].ex.map((e, i) => T(`w2e${i}`, e)), ...subTips.slice(0, 2)] },
    { t: "Uke 3 – Utvikling av gode egenskaper", goal: `Praktiser kur 2 og 3: ${m.cures[1].t} og ${m.cures[2].t}.`, tasks: [T("w3a", `Les «Kur 2 – ${m.cures[1].t}».`, `${base}/kur-2`), ...m.cures[1].ex.slice(0, 2).map((e, i) => T(`w3e${i}`, e)), T("w3b", `Les «Kur 3 – ${m.cures[2].t}».`, `${base}/kur-3`), T("w3c", m.cures[2].ex[0]), ...subTips.slice(2)] },
    { t: "Uke 4 – Vedlikehold og videre utvikling", goal: "Oppsummer erfaringer og viderefør gode vaner.", tasks: [T("w4a", "Les «Oppsummering og refleksjon».", `${base}/oppsummering`), T("w4b", "Ta modulens kunnskapstest.", `${base}/kunnskapstest`), T("w4c", "Les «Sammenheng med andre hjertesykdommer».", `${base}/sammenhenger`), ...m.plan.slice(2, 4).map((e, i) => T(`w4p${i}`, e))] },
    { t: "Dag 29 og 30 – Oppsummering og veien videre", goal: "Velg realistiske vaner å videreføre og lag en enkel plan for neste måned.", tasks: [...m.sumQ.map((q, i) => T(`d${i}`, `Reflekter: ${q}`)), T("dn", "Skriv ned to vaner du vil videreføre neste måned.")] },
  ];
  sec.forEach((s, j) => { const sm = getModule(s); weeks[j + 1].tasks.push(T(`sec${j}a`, `Sekundært område – ${sm.name}: les «Kur 1 – ${sm.cures[0].t}».`, `/moduler/${s}/kur-1`), T(`sec${j}b`, `${sm.name}: ${sm.cures[0].ex[0]}`)); weeks[3].tasks.push(T(`sec${j}c`, `${sm.name}: ${sm.cures[2].ex[0]}`)); });
  return { primary: p, secondary: sec, weeks };
}
