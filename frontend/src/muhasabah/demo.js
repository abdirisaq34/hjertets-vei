// FIKTIVE DEMONSTRASJONSDATA for Muhāsabah – bare i den private forhåndsvisningen
// (REACT_APP_DEMO_MODE=true). Ingen ekte personer eller refleksjoner.
import { addDays, today, mondayOf, emptyMu } from "./model";

export const DEMO_MENTORS = [{ id: "demo-mentor", name: "Demo-mentor" }];

const at = (day, h = 21) => `${day}T${String(h).padStart(2, "0")}:15:00.000Z`;
const E = (id, daysAgo, kind, status, title, answers, themes = [], moduleIds = []) => {
  const d = addDays(today(), -daysAgo);
  return { id, date: d, kind, status, title, answers, themes, moduleIds, createdAt: at(d), updatedAt: at(d, 22) };
};

export function demoMu() {
  const s = emptyMu();
  const t = today();
  s.consentAt = at(addDays(t, -30), 12);
  s.entries = [
    E("demo-m1", 0, "grundig", "utkast", "", {
      niyyah: { fornye: "Jeg vil minne meg selv på hvorfor jeg studerer før jeg begynner i morgen." },
      allah: { husket: "Etter fajr og på vei til jobb." },
      nafs: { situasjoner: [{ situasjon: "En kollega kritiserte arbeidet mitt i et møte.", impuls: "Jeg ønsket å forsvare meg med en gang.", valg: "Jeg lyttet ferdig før jeg svarte.", laerdom: "Jeg trenger ikke alltid å forsvare meg.", neste: "Spørre hva som kan gjøres bedre før jeg svarer." }] },
    }, ["nafs", "niyyah"]),
    E("demo-m2", 1, "grundig", "ferdig", "Selvkritikk og tålmodighet", {
      nafs: { impulser: "Utålmodighet i køen og irritasjon på telefonen.", laere: "Tålmodighet gir klarhet. Når jeg tar et steg tilbake og husker Allah, blir det lettere å reagere med visdom.", situasjoner: [{ situasjon: "Jeg opplevde en misforståelse med en venn.", impuls: "Svare raskt og skarpt.", valg: "Jeg ventet til jeg var roligere.", laerdom: "Pausen hjalp meg å høre hva han egentlig mente.", neste: "Ta en pust før jeg svarer på meldinger som irriterer meg." }] },
      shukr: { velsignelser: "Helse, familien og en rolig kveld." },
      intensjon: { mal: ["Lytte ferdig før jeg svarer på kritikk.", "Sette av ti minutter til Koranen."], goalIds: ["demo-g1", "demo-g2"] },
    }, ["nafs", "shukr", "akhlaq"], ["hjertet"]),
    E("demo-m3", 4, "kort", "ferdig", "Min intensjon i dag", {
      kort: { takk: "At jeg rakk fajr i tide.", nafs: "Jeg lot være å kommentere noe jeg ikke visste nok om.", dhikr: "Morgen-adhkar på bussen.", laerte: "Jeg blir lettere irritert når jeg er sliten.", imorgen: "Legge meg tidligere." },
    }, ["niyyah", "vaner"]),
    E("demo-m4", 7, "grundig", "ferdig", "Håndtering av nafsen", {
      sykdommer: { valgt: ["riya"], notater: { riya: "Jeg merket at jeg ville fortelle om frivillig arbeid. Jeg lot være." } },
      tawbah: { bedre: "Holde gode gjerninger for meg selv denne uken." },
    }, ["sykdommer", "tawbah"], ["riya"]),
    E("demo-m5", 9, "fri", "utkast", "Takknemlighet", { fri: { tekst: "Små ting i dag: en hyggelig samtale, sol på vei hjem og et godt måltid med familien." } }, ["shukr"]),
    E("demo-m6", 12, "kort", "ferdig", "Lærdom fra uken", {
      kort: { takk: "Gode brødre i moskeen.", laerte: "Jeg trenger faste rutiner for å holde fokus.", imorgen: "Slå av varsler etter isha." },
    }, ["laerdom", "vaner"]),
    E("demo-m7", 15, "fri", "ferdig", "En påminnelse om tålmodighet", { fri: { tekst: "I dag ble jeg testet på tålmodigheten min, og jeg lærte hvor viktig det er å vende tilbake til Allah når noe går imot meg." } }, ["nafs"]),
    { ...E("demo-w1", 0, "ukentlig", "utkast", "", { uke: { laerte: "At faste rutiner hjelper meg.", hjalp: "Fajr i tide og kort Koran-lesing etter bønnen.", modul: "riya" } }), date: mondayOf(addDays(t, -7)) },
  ];
  s.goals = [
    { id: "demo-g1", title: "Lytte ferdig før jeg svarer på kritikk.", cadence: "dag", status: "aktiv", targetDate: t, reflection: "", moduleId: null, sourceEntryId: "demo-m2", completedAt: null, createdAt: at(addDays(t, -1)), updatedAt: at(addDays(t, -1)) },
    { id: "demo-g2", title: "Sette av ti minutter til Koranen.", cadence: "dag", status: "fullfort", targetDate: t, reflection: "Etter maghrib.", moduleId: null, sourceEntryId: "demo-m2", completedAt: at(t, 18), createdAt: at(addDays(t, -1)), updatedAt: at(t, 18) },
    { id: "demo-g3", title: "Gjøre en god gjerning i det skjulte", cadence: "uke", status: "aktiv", targetDate: null, reflection: "", moduleId: "riya", sourceEntryId: null, completedAt: null, createdAt: at(addDays(t, -6)), updatedAt: at(addDays(t, -6)) },
    { id: "demo-g4", title: "Redusere skjermtid på sosiale medier", cadence: "uke", status: "fullfort", targetDate: addDays(t, -8), reflection: "Gikk bedre enn ventet.", moduleId: "ghaflah", sourceEntryId: null, completedAt: at(addDays(t, -8)), createdAt: at(addDays(t, -14)), updatedAt: at(addDays(t, -8)) },
    { id: "demo-g5", title: "Stå opp til fajr uten snooze", cadence: "dag", status: "utsatt", targetDate: addDays(t, 2), reflection: "", moduleId: null, sourceEntryId: null, completedAt: null, createdAt: at(addDays(t, -5)), updatedAt: at(addDays(t, -2)) },
    { id: "demo-g6", title: "Fullføre modulen om Kibr", cadence: "ingen", status: "avsluttet", targetDate: null, reflection: "Byttet til Riya først.", moduleId: "kibr", sourceEntryId: null, completedAt: null, createdAt: at(addDays(t, -20)), updatedAt: at(addDays(t, -10)) },
  ];
  s.shares = [{ entryId: "demo-m7", mentorId: "demo-mentor", mentorName: "Demo-mentor", at: at(addDays(t, -14)) }];
  return s;
}

// Delte refleksjoner som Demo-mentor ser hos de fiktive brukerne (per bruker-id).
export function demoSharedForMentor() {
  const t = today();
  return {
    "demo-u1": [
      { id: "demo-s1", date: addDays(t, -2), kind: "grundig", status: "ferdig", title: "Riya på jobb", themes: ["sykdommer", "niyyah"], moduleIds: ["riya"], createdAt: at(addDays(t, -2)), updatedAt: at(addDays(t, -2)),
        answers: { niyyah: { anerkjennelse: "Ja – jeg ville at sjefen skulle se innsatsen." }, sykdommer: { valgt: ["riya"], notater: { riya: "Jeg vil øve på å gjøre noe godt uten å nevne det." } }, intensjon: { mal: ["Gjøre én oppgave godt uten å nevne den."] } } },
    ],
    "demo-u3": [
      { id: "demo-s2", date: addDays(t, -5), kind: "kort", status: "ferdig", title: "Takknemlig for fellesskapet", themes: ["shukr"], moduleIds: [], createdAt: at(addDays(t, -5)), updatedAt: at(addDays(t, -5)),
        answers: { kort: { takk: "Studiegruppen og familien.", laerte: "Jeg trenger pauser for å være til stede.", imorgen: "Ringe moren min." } } },
    ],
  };
}
