// FIKTIVE DEMONSTRASJONSDATA – brukes bare i den private forhåndsvisningen
// (bygget med REACT_APP_DEMO_MODE=true). Ingen ekte personer, kontoer eller
// databaser er involvert. Demomodusen finnes ikke i et vanlig produksjonsbygg.
import { QUESTIONS } from "../data/analysis";
import { CATALOG, emptyState } from "./model";

const DAY = 864e5;
const ago = (d, h = 10) => new Date(Date.now() - d * DAY - (24 - h) * 36e5 + 12 * 36e5).toISOString();

// Lager deterministiske svar ut fra et ønsket nivå per område (1–5).
function answersFor(levels, seed = 1) {
  const a = {};
  QUESTIONS.forEach((q, i) => {
    const base = levels[q.cat] || 2;
    const wobble = ((i * 7 + seed * 3) % 5) - 2; // -2..2
    const v = Math.max(1, Math.min(5, Math.round(base + wobble * 0.5)));
    a[q.id] = (i + seed) % 23 === 0 ? "u" : v;
  });
  return a;
}

function lessonsFor(spec, startDaysAgo) {
  const out = {};
  let t = startDaysAgo;
  Object.entries(spec).forEach(([mid, n]) => {
    const m = CATALOG.find((x) => x.id === mid);
    out[mid] = {};
    m.lessons.slice(0, n).forEach((l) => { out[mid][l.id] = ago(Math.max(0, Math.round(t)), 9 + (t % 8)); t -= 0.7; });
  });
  return out;
}

const checksFor = (n, startDaysAgo) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`d${i + 1}`, ago(Math.max(0, startDaysAgo - i), 20)]));

export function demoStudent() {
  const s = emptyState();
  s.lessons = lessonsFor({ hjertet: 10, riya: 8, kibr: 4 }, 34);
  s.last = { path: "/moduler/riya/kur-2", moduleId: "riya", lessonId: "kur-2", at: ago(0, 9) };
  s.quizzes = [
    { id: "demo-q1", moduleId: "hjertet", score: 4, total: 10, percent: 40, passed: false, at: ago(27) },
    { id: "demo-q2", moduleId: "hjertet", score: 8, total: 10, percent: 80, passed: true, at: ago(26) },
    { id: "demo-q3", moduleId: "riya", score: 7, total: 10, percent: 70, passed: true, at: ago(3) },
  ];
  s.notes = [
    { id: "demo-n1", moduleId: "riya", lessonId: "kur-1", title: "Ikhlas i det skjulte", body: "## Det jeg tar med meg\n- Gjør én god handling i det skjulte hver dag.\n- Spør meg selv: **for hvem** gjør jeg dette?\n\n*Påminnelse:* intensjonen kan fornyes underveis.", private: false, createdAt: ago(5), updatedAt: ago(1) },
    { id: "demo-n2", moduleId: "riya", lessonId: "arsaker", title: "Røtter jeg kjenner igjen", body: "Behovet for anerkjennelse på jobb. Skriv mer om dette senere.", private: true, createdAt: ago(8), updatedAt: ago(8) },
    { id: "demo-n3", moduleId: "hjertet", lessonId: null, title: "Oppsummering av modul 1", body: "Hjertet som konge over lemmene. **Tazkiyah** er en livslang prosess.", private: false, createdAt: ago(25), updatedAt: ago(24) },
    { id: "demo-n4", moduleId: "kibr", lessonId: "introduksjon", title: "Spørsmål til mentor", body: "Hvordan skiller jeg selvtillit fra kibr?", private: false, createdAt: ago(2), updatedAt: ago(2) },
  ];
  s.bookmarks = [
    { path: "/moduler/riya/kur-1", title: "Kur 1 – Riya", moduleId: "riya", at: ago(6) },
    { path: "/moduler/hjertet", title: "Modul 01 – Hjertet og Tazkiyah al-Nafs", moduleId: "hjertet", at: ago(20) },
    { path: "/moduler/kibr/kjennetegn", title: "Tegn og kjennetegn – Kibr", moduleId: "kibr", at: ago(2) },
  ];
  const a1 = { id: "demo-a1", answers: answersFor({ riya: 4.4, sumah: 4, hasad: 3.8, jah: 3.2, kibr: 2.8, ujb: 2.6, hiqd: 2, dhann: 2.4, bukhl: 1.8, ghaflah: 3 }, 2), date: ago(40) };
  const a2 = { id: "demo-a2", answers: answersFor({ riya: 3.6, sumah: 3.4, hasad: 3.2, jah: 2.8, kibr: 2.6, ujb: 2.2, hiqd: 1.8, dhann: 2.2, bukhl: 1.6, ghaflah: 2.6 }, 3), date: ago(11) };
  s.analyses = [a1, a2];
  s.plans = [
    { id: "demo-p1", analysisId: "demo-a1", startedAt: a1.date, active: false, checks: checksFor(24, 39), reflections: { d1: { body: "Jeg merket hvor ofte jeg tenker på hva andre synes.", at: ago(39) } } },
    { id: "demo-p2", analysisId: "demo-a2", startedAt: a2.date, active: true, checks: checksFor(11, 11), reflections: { d1: { body: "Startet med å fornye intensjonen før jobb.", at: ago(11) }, d3: { body: "Vanskelig, men verdt det.", at: ago(9) } } },
  ];
  s.consent = { enabled: true, progress: true, quizzes: true, notes: true, analyses: true, plans: false, consentedAt: ago(30), updatedAt: ago(30) };
  return s;
}

export const DEMO_PROFILES = {
  student: { id: "demo-student", name: "Demo-student", email: "demo.student@eksempel.no", avatar: null, roles: [], createdAt: ago(45), demo: true },
  mentor: { id: "demo-mentor", name: "Demo-mentor", email: "demo.mentor@eksempel.no", avatar: null, roles: ["admin"], createdAt: ago(90), demo: true },
};

function user(id, name, email, daysReg, lastSeen, consent, spec) {
  const s = emptyState();
  s.lessons = lessonsFor(spec.lessons || {}, daysReg - 2);
  s.quizzes = (spec.quizzes || []).map(([m, score, d], i) => ({ id: `${id}-q${i}`, moduleId: m, score, total: 10, percent: score * 10, passed: score >= 5, at: ago(d) }));
  s.notes = (spec.notes || []).map(([m, l, t, b, d, priv], i) => ({ id: `${id}-n${i}`, moduleId: m, lessonId: l, title: t, body: b, private: !!priv, createdAt: ago(d), updatedAt: ago(d) }));
  if (spec.analyses) {
    s.analyses = spec.analyses.map(([lv, d], i) => ({ id: `${id}-a${i}`, answers: answersFor(lv, i + id.length), date: ago(d) }));
    const last = s.analyses[s.analyses.length - 1];
    s.plans = [{ id: `${id}-p`, analysisId: last.id, startedAt: last.date, active: true, checks: checksFor(spec.planDays || 0, Math.round((Date.now() - Date.parse(last.date)) / DAY)), reflections: spec.planDays ? { d1: { body: "Første dag: jeg skrev ned intensjonen min.", at: last.date } } : {} }];
  }
  if (spec.last) s.last = { path: `/moduler/${spec.last[0]}/${spec.last[1]}`, moduleId: spec.last[0], lessonId: spec.last[1], at: ago(lastSeen) };
  s.consent = consent;
  return { id, name, email, avatar: null, createdAt: ago(daysReg), lastSeen: ago(lastSeen), state: s, demo: true };
}

const ALL = { enabled: true, progress: true, quizzes: true, notes: true, analyses: true, plans: true, consentedAt: ago(20), updatedAt: ago(20) };
const NONE = { enabled: false, progress: false, quizzes: false, notes: false, analyses: false, plans: false, consentedAt: null, updatedAt: ago(30) };

// Fiktive brukere til mentorpanelet i demomodus.
export function demoUsers() {
  const lv = (r) => ({ riya: r, sumah: r - 0.4, hasad: 3, jah: 2.6, kibr: 2.4, ujb: 2.2, hiqd: 1.8, dhann: 2.6, bukhl: 1.6, ghaflah: 3.2 });
  return [
    user("demo-u1", "Ahmad M. (demo)", "ahmad.demo@eksempel.no", 60, 0, ALL, {
      lessons: { hjertet: 10, riya: 13, kibr: 13, hasad: 13, ujb: 13, sumah: 13, jah: 13, hiqd: 9 },
      quizzes: [["hjertet", 8, 50], ["riya", 7, 44], ["kibr", 9, 38], ["hasad", 4, 33], ["hasad", 7, 32], ["ujb", 8, 25], ["sumah", 6, 18], ["jah", 9, 10]],
      notes: [["hiqd", "kur-1", "Tilgivelse", "Ringe søsteren min denne uken.", 1], ["riya", null, "Privat", "Dette er privat.", 3, true]],
      analyses: [[lv(4.2), 70], [lv(3.4), 35], [lv(2.6), 3]], planDays: 2, last: ["hiqd", "kur-2"],
    }),
    user("demo-u2", "Fadumo A. (demo)", "fadumo.demo@eksempel.no", 45, 1, { ...ALL, notes: false }, {
      lessons: { hjertet: 10, riya: 13, kibr: 13, hasad: 13, ujb: 6 },
      quizzes: [["hjertet", 9, 40], ["riya", 6, 30], ["kibr", 8, 22], ["hasad", 7, 12]],
      notes: [["riya", "kur-1", "Skjult notat", "Skal ikke vises.", 4]],
      analyses: [[lv(3.8), 30]], planDays: 17, last: ["ujb", "konsekvenser"],
    }),
    user("demo-u3", "Yusuf H. (demo)", "yusuf.demo@eksempel.no", 30, 2, NONE, {
      lessons: { hjertet: 10, riya: 13, kibr: 5 }, quizzes: [["hjertet", 7, 20]], analyses: [[lv(3), 12]], planDays: 5,
    }),
    user("demo-u4", "Aisha S. (demo)", "aisha.demo@eksempel.no", 120, 0, ALL, {
      lessons: Object.fromEntries(CATALOG.map((m) => [m.id, m.lessons.length])),
      quizzes: CATALOG.map((m, i) => [m.id, 7 + (i % 4), 100 - i * 8]),
      notes: [["ghaflah", "oppsummering", "Avslutning", "Alhamdulillah – ferdig med alle modulene.", 0]],
      analyses: [[lv(3.6), 110], [lv(2.4), 40], [lv(1.8), 2]], planDays: 30, last: ["ghaflah", "kilder"],
    }),
    user("demo-u5", "Mohamed K. (demo)", "mohamed.demo@eksempel.no", 20, 4, NONE, {
      lessons: { hjertet: 10, riya: 4 }, quizzes: [["hjertet", 6, 14]],
    }),
    user("demo-u6", "Hodan N. (demo)", "hodan.demo@eksempel.no", 75, 0, { ...ALL, analyses: false, plans: false }, {
      lessons: { hjertet: 10, riya: 13, kibr: 13, hasad: 13, ujb: 13, sumah: 13, jah: 8 },
      quizzes: [["hjertet", 7, 60], ["riya", 8, 50], ["kibr", 5, 40], ["hasad", 9, 30], ["ujb", 6, 20], ["sumah", 7, 9]],
      notes: [["jah", "introduksjon", "Status på jobb", "Hvordan påvirker tittelen min intensjonen?", 2]],
      analyses: [[lv(3.2), 50]], planDays: 21, last: ["jah", "kur-1"],
    }),
    user("demo-u7", "Ibrahim J. (demo)", "ibrahim.demo@eksempel.no", 8, 6, { ...NONE, enabled: false }, { lessons: { hjertet: 3 } }),
  ];
}
