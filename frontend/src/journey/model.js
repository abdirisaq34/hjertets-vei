// Brukerens læringsreise: én felles datamodell for gjest, innlogget bruker og demo.
// Alt her er rene funksjoner uten sideeffekter, slik at de kan testes og gjenbrukes
// av «Min reise», notatboken, analysehistorikken og mentorpanelet.
import { pad, label } from "../data";
import { getContent } from "../i18n/content";
import { getLang, t } from "../i18n/core";
import { analyze, buildPlan } from "../data/analysis";
import { localizePlan } from "../i18n/analysis";

// ───────── Katalog (stabile identifikatorer fra eksisterende datastruktur) ─────────
// Modul-id = modulens slug (f.eks. «riya»). Leksjons-id = delens slug (f.eks. «kur-2»).
// Katalogen finnes per språk (titler og navn); ID-er, rekkefølge og antall er like på alle språk.
const catalogs = {};
function catalogFor(lang) {
  if (!catalogs[lang]) {
    catalogs[lang] = getContent(lang).MODULES.map((m) => ({
      id: m.slug,
      num: m.num,
      code: pad(m.num),
      name: m.name,
      short: m.short,
      title: label(m),
      img: m.img,
      isLesson: m.num === 1,
      unit: t(m.num === 1 ? "model.lesson" : "model.part", null, lang),
      hasQuiz: Array.isArray(m.quiz) && m.quiz.length > 0,
      lessons: m.parts.map((p, i) => ({ id: p.slug, title: p.title, n: i + 1 })),
    }));
  }
  return catalogs[lang];
}
export const CATALOG = catalogFor("nb"); // brukes til ID-er og antall (språkuavhengig)
export const getCatalog = () => catalogFor(getLang());
export const MODULE_IDS = CATALOG.map((m) => m.id);
export const TOTAL_LESSONS = CATALOG.reduce((s, m) => s + m.lessons.length, 0);
export const TOTAL_MODULES = CATALOG.length;
export const TOTAL_TESTS = CATALOG.filter((m) => m.hasQuiz).length;
export const QUIZ_PASS = 5; // uendret beståttgrense: minst 5 av 10

export const getCatalogModule = (id) => getCatalog().find((m) => m.id === id);
export const getLesson = (moduleId, lessonId) => {
  const m = getCatalogModule(moduleId);
  return m ? m.lessons.find((l) => l.id === lessonId) : undefined;
};
// Bokmerkets tittel vises på valgt språk når det peker på en modul eller leksjon;
// ellers vises den lagrede tittelen uendret.
export function bookmarkTitle(b) {
  const m = /^\/moduler\/([^/]+)(?:\/([^/?#]+))?/.exec(b.path || "");
  const mod = m && getCatalogModule(m[1]);
  if (!mod) return b.title;
  if (!m[2]) return mod.title;
  if (m[2] === "kunnskapstest") return `${t("common.quiz")} – ${mod.name}`;
  const l = mod.lessons.find((x) => x.id === m[2]);
  return l ? `${l.title} – ${mod.name}` : b.title;
}
export const lessonPath = (moduleId, lessonId) => (lessonId ? `/moduler/${moduleId}/${lessonId}` : `/moduler/${moduleId}`);

export const uid = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  const h = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
  return `${h()}${h()}-${h()}-4${h().slice(1)}-${(8 + Math.floor(Math.random() * 4)).toString(16)}${h().slice(1)}-${h()}${h()}${h()}`;
};
export const now = () => new Date().toISOString();

// ───────── Tom tilstand ─────────
export const EMPTY_CONSENT = { enabled: false, progress: false, quizzes: false, notes: false, analyses: false, plans: false, consentedAt: null, updatedAt: null };
export const CONSENT_KEYS = ["progress", "quizzes", "notes", "analyses", "plans"];
// [nøkkel, navn, beskrivelse] på valgt språk. Samme kategorier og betydning på alle språk.
export const consentCats = (lang = getLang()) => CONSENT_KEYS.map((k) => [k, t(`model.consent_${k}`, null, lang), t(`model.consent_${k}_d`, null, lang)]);
export const CONSENT_CATS = consentCats("nb");

export function emptyState() {
  return {
    lessons: {},       // { [moduleId]: { [lessonId]: isoDato } }
    last: null,        // { path, moduleId, lessonId, at }
    quizzes: [],       // [{ id, moduleId, score, total, percent, passed, at }]
    notes: [],         // [{ id, moduleId, lessonId, title, body, private, createdAt, updatedAt }]
    bookmarks: [],     // [{ path, title, moduleId, at }]
    analyses: [],      // [{ id, answers, date }]
    draft: null,       // { answers, index } – påbegynt hjerteanalyse
    plans: [],         // [{ id, analysisId, startedAt, active, checks: { [dagId]: isoDato }, reflections: { [dagId]: { body, at } } }]
    consent: { ...EMPTY_CONSENT },
  };
}

export const hasData = (s) => !!s && (
  Object.values(s.lessons || {}).some((m) => Object.keys(m).length > 0)
  || (s.quizzes || []).length > 0 || (s.notes || []).length > 0 || (s.bookmarks || []).length > 0
  || (s.analyses || []).length > 0 || (s.draft && Object.keys(s.draft.answers || {}).length > 0)
);

// ───────── Operasjoner (redusering) ─────────
// Hver operasjon er et rent objekt { type, ... } som både oppdaterer tilstanden her
// og lagres av riktig lagringslag (økt, database eller demo).
export function apply(s, op) {
  switch (op.type) {
    case "lesson/set": {
      const mod = { ...(s.lessons[op.moduleId] || {}) };
      if (op.done) mod[op.lessonId] = op.at || now(); else delete mod[op.lessonId];
      return { ...s, lessons: { ...s.lessons, [op.moduleId]: mod } };
    }
    case "last/set":
      return { ...s, last: { path: op.path, moduleId: op.moduleId, lessonId: op.lessonId || null, at: op.at || now() } };
    case "quiz/add":
      return { ...s, quizzes: [...s.quizzes, op.attempt] };
    case "note/save": {
      const exists = s.notes.some((n) => n.id === op.note.id);
      return { ...s, notes: exists ? s.notes.map((n) => (n.id === op.note.id ? op.note : n)) : [op.note, ...s.notes] };
    }
    case "note/delete":
      return { ...s, notes: s.notes.filter((n) => n.id !== op.id) };
    case "bookmark/add":
      return s.bookmarks.some((b) => b.path === op.bookmark.path) ? s : { ...s, bookmarks: [op.bookmark, ...s.bookmarks] };
    case "bookmark/remove":
      return { ...s, bookmarks: s.bookmarks.filter((b) => b.path !== op.path) };
    case "draft/set":
      return { ...s, draft: op.draft };
    case "analysis/add": {
      // En ny analyse overskriver aldri tidligere analyser. Den nye slagplanen blir aktiv,
      // mens tidligere slagplaner beholdes.
      const plans = op.plan && op.plan.active ? s.plans.map((p) => (p.active ? { ...p, active: false } : p)) : s.plans;
      return { ...s, analyses: [...s.analyses, op.analysis], plans: op.plan ? [...plans, op.plan] : plans };
    }
    case "analysis/delete":
      return { ...s, analyses: s.analyses.filter((a) => a.id !== op.id), plans: s.plans.filter((p) => p.analysisId !== op.id) };
    case "plan/check":
      return { ...s, plans: s.plans.map((p) => {
        if (p.id !== op.planId) return p;
        const checks = { ...p.checks };
        if (op.on) checks[op.dayId] = op.at || now(); else delete checks[op.dayId];
        return { ...p, checks };
      }) };
    case "plan/reflect":
      return { ...s, plans: s.plans.map((p) => {
        if (p.id !== op.planId) return p;
        const reflections = { ...p.reflections };
        if (op.body && op.body.trim()) reflections[op.dayId] = { body: op.body, at: op.at || now() }; else delete reflections[op.dayId];
        return { ...p, reflections };
      }) };
    case "plan/activate":
      return { ...s, plans: s.plans.map((p) => ({ ...p, active: p.id === op.planId })) };
    case "consent/set":
      return { ...s, consent: { ...s.consent, ...op.consent } };
    case "state/replace":
      return op.state;
    default:
      return s;
  }
}

// ───────── Hjelpere for å lage operasjoner ─────────
export const ops = {
  lesson: (moduleId, lessonId, done) => ({ type: "lesson/set", moduleId, lessonId, done, at: now() }),
  last: (moduleId, lessonId) => ({ type: "last/set", moduleId, lessonId, path: lessonPath(moduleId, lessonId), at: now() }),
  quiz: (moduleId, score, total) => ({ type: "quiz/add", attempt: { id: uid(), moduleId, score, total, percent: Math.round((score / total) * 100), passed: score >= QUIZ_PASS, at: now() } }),
  newNote: (moduleId, lessonId, title = "", body = "") => { const t = now(); return { id: uid(), moduleId, lessonId: lessonId || null, title, body, private: false, createdAt: t, updatedAt: t }; },
  saveNote: (note) => ({ type: "note/save", note: { ...note, updatedAt: now() } }),
  deleteNote: (id) => ({ type: "note/delete", id }),
  addBookmark: (path, title, moduleId) => ({ type: "bookmark/add", bookmark: { path, title, moduleId: moduleId || null, at: now() } }),
  removeBookmark: (path) => ({ type: "bookmark/remove", path }),
  draft: (draft) => ({ type: "draft/set", draft }),
  submitAnalysis: (answers, date = now()) => {
    const analysis = { id: uid(), answers: { ...answers }, date };
    return { type: "analysis/add", analysis, plan: { id: uid(), analysisId: analysis.id, startedAt: date, active: true, checks: {}, reflections: {} } };
  },
  deleteAnalysis: (id) => ({ type: "analysis/delete", id }),
  check: (planId, dayId, on) => ({ type: "plan/check", planId, dayId, on, at: now() }),
  reflect: (planId, dayId, body) => ({ type: "plan/reflect", planId, dayId, body, at: now() }),
  activatePlan: (planId) => ({ type: "plan/activate", planId }),
  consent: (consent) => ({ type: "consent/set", consent: { ...consent, updatedAt: now() } }),
};

// ───────── Utvalg og beregninger ─────────
const byDateDesc = (k) => (a, b) => String(b[k]).localeCompare(String(a[k]));

export function quizInfo(s, moduleId) {
  const attempts = s.quizzes.filter((q) => q.moduleId === moduleId).sort(byDateDesc("at"));
  const best = attempts.reduce((b, q) => (!b || q.score > b.score ? q : b), null);
  return { attempts, best, passed: attempts.some((q) => q.passed), last: attempts[0] || null };
}

export function moduleProgress(s, moduleId) {
  const m = getCatalogModule(moduleId);
  if (!m) return null;
  const doneMap = s.lessons[moduleId] || {};
  const done = m.lessons.filter((l) => doneMap[l.id]).length;
  const total = m.lessons.length;
  const q = quizInfo(s, moduleId);
  const quizUnit = m.hasQuiz ? 1 : 0;
  const pct = Math.round(((done + (q.passed ? 1 : 0)) / (total + quizUnit)) * 100);
  // En modul er fullført når alle leksjoner er markert som fullført OG testen er bestått.
  const completed = done === total && (!m.hasQuiz || q.passed);
  const started = done > 0 || q.attempts.length > 0 || (s.last && s.last.moduleId === moduleId);
  const status = completed ? "fullfort" : started ? "pagar" : "ikke-startet";
  const nextLesson = m.lessons.find((l) => !doneMap[l.id]) || null;
  return { module: m, done, total, pct, quiz: q, completed, started: !!started, status, nextLesson, doneMap };
}

export const STATUS_LABEL = { fullfort: "Fullført", pagar: "Påbegynt", "ikke-startet": "Ikke startet" };
export const statusLabel = (k) => t(`model.status_${k.replace("-", "_")}`);

export const allProgress = (s) => getCatalog().map((m) => moduleProgress(s, m.id));

export function activePlan(s) {
  const p = s.plans.find((x) => x.active) || null;
  if (!p) return null;
  const a = s.analyses.find((x) => x.id === p.analysisId);
  return a ? { ...p, analysis: a } : null;
}

// Beregner analyse og slagplan med den uendrede motoren. Teksten i planen vises på
// valgt språk (oversettes etter beregningen); dager, ID-er og avkrysninger er de samme.
export function planView(s, planId, lang = getLang()) {
  const p = planId ? s.plans.find((x) => x.id === planId) : activePlan(s);
  if (!p) return null;
  const a = s.analyses.find((x) => x.id === p.analysisId);
  if (!a) return null;
  const an = analyze(a.answers, a.date);
  const plan = localizePlan(buildPlan(an), lang);
  const done = plan.days.filter((d) => p.checks[d.id]).length;
  const current = (plan.days.find((d) => !p.checks[d.id]) || plan.days[plan.days.length - 1]);
  return { record: p, analysis: a, an, plan, done, pct: Math.round((done / plan.days.length) * 100), current };
}

export const sortedAnalyses = (s) => [...s.analyses].sort(byDateDesc("date"));
export const latestAnalysis = (s) => sortedAnalyses(s)[0] || null;

export function stats(s) {
  const prog = allProgress(s);
  const pv = planView(s);
  return {
    modulesDone: prog.filter((p) => p.completed).length,
    modulesStarted: prog.filter((p) => p.started).length,
    modulesTotal: TOTAL_MODULES,
    lessonsDone: prog.reduce((t, p) => t + p.done, 0),
    lessonsTotal: TOTAL_LESSONS,
    testsPassed: prog.filter((p) => p.quiz.passed).length,
    testsTotal: TOTAL_TESTS,
    analyses: s.analyses.length,
    planDays: pv ? pv.done : 0,
    planTotal: pv ? pv.plan.days.length : 30,
    notes: s.notes.length,
    bookmarks: s.bookmarks.length,
    overallPct: Math.round(((prog.reduce((t, p) => t + p.done, 0) + prog.filter((p) => p.quiz.passed).length) / (TOTAL_LESSONS + TOTAL_TESTS)) * 100),
  };
}

// Hvor skal brukeren fortsette?
export function continueTarget(s) {
  if (s.last && getCatalogModule(s.last.moduleId)) {
    const p = moduleProgress(s, s.last.moduleId);
    const lesson = s.last.lessonId ? getLesson(s.last.moduleId, s.last.lessonId) : null;
    return { progress: p, lesson, path: s.last.path || lessonPath(s.last.moduleId, s.last.lessonId), at: s.last.at, fromLast: true };
  }
  const prog = allProgress(s);
  const p = prog.find((x) => x.started && !x.completed) || prog.find((x) => !x.completed) || prog[0];
  const lesson = p.nextLesson || p.module.lessons[0];
  return { progress: p, lesson, path: lessonPath(p.module.id, lesson.id), at: null, fromLast: false };
}

// Siste aktivitet, utledet fra tidsstemplene i dataene.
export function recentActivity(s, limit = 8) {
  const ev = [];
  Object.entries(s.lessons).forEach(([mid, ls]) => Object.entries(ls).forEach(([lid, at]) => {
    const m = getCatalogModule(mid), l = getLesson(mid, lid);
    if (m && l) ev.push({ kind: "lesson", at, text: t("model.evLesson", { unit: m.unit.toLowerCase(), name: m.name, title: l.title }), to: lessonPath(mid, lid) });
  }));
  s.quizzes.forEach((q) => { const m = getCatalogModule(q.moduleId); if (m) ev.push({ kind: q.passed ? "quiz-pass" : "quiz", at: q.at, text: t(q.passed ? "model.evQuizPass" : "model.evQuiz", { code: m.code, name: m.name, score: q.score, total: q.total }), to: `/moduler/${m.id}/kunnskapstest` }); });
  s.notes.forEach((n) => ev.push({ kind: "note", at: n.updatedAt || n.createdAt, text: t(n.updatedAt && n.updatedAt !== n.createdAt ? "model.evNoteEdit" : "model.evNoteNew", { title: n.title || t("lesson.untitled") }), to: `/min-reise/notater?notat=${n.id}` }));
  s.analyses.forEach((a) => ev.push({ kind: "analysis", at: a.date, text: t("model.evAnalysis"), to: `/hjerteanalyse/rapport?id=${a.id}` }));
  s.bookmarks.forEach((b) => ev.push({ kind: "bookmark", at: b.at, text: t("model.evBookmark", { title: bookmarkTitle(b) }), to: b.path }));
  s.plans.forEach((p) => {
    const order = Object.entries(p.checks).sort((a, b) => a[1].localeCompare(b[1]));
    order.forEach(([dayId, at]) => { const n = Number(String(dayId).replace(/\D/g, "")) || dayId; ev.push({ kind: "plan", at, text: t("model.evPlan", { n }), to: `/hjerteanalyse/slagplan?id=${p.id}` }); });
  });
  return ev.filter((e) => e.at).sort(byDateDesc("at")).slice(0, limit);
}

// Kumulativ læringsprogresjon over tid (antall fullførte leksjoner).
export function learningTimeline(s) {
  const dates = [];
  Object.entries(s.lessons).forEach(([mid, ls]) => Object.entries(ls).forEach(([lid, at]) => { if (getLesson(mid, lid)) dates.push(at.slice(0, 10)); }));
  dates.sort();
  const out = [];
  dates.forEach((d, i) => { if (out.length && out[out.length - 1].date === d) out[out.length - 1].value = i + 1; else out.push({ date: d, value: i + 1 }); });
  return out;
}

// Utvikling i hjerteanalysene: snitt per område for hver analyse (eldste først).
export function analysisSeries(s) {
  return [...s.analyses].sort((a, b) => a.date.localeCompare(b.date)).map((a) => ({ id: a.id, date: a.date, an: analyze(a.answers, a.date) }));
}

// Notater: søk og filtrering.
export function filterNotes(notes, { q = "", moduleId = "", lessonId = "" } = {}) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return notes
    .filter((n) => (!moduleId || n.moduleId === moduleId) && (!lessonId || (lessonId === "_modul" ? !n.lessonId : n.lessonId === lessonId)))
    .filter((n) => words.every((w) => `${n.title} ${n.body}`.toLowerCase().includes(w)))
    .sort(byDateDesc("updatedAt"));
}

// Det mentoren får se, filtrert etter samtykke (brukes i demo; i databasen gjør RLS dette).
export function sharedView(s) {
  const c = s.consent || EMPTY_CONSENT;
  const on = (k) => c.enabled && c[k];
  return {
    ...emptyState(),
    consent: c,
    lessons: on("progress") ? s.lessons : {},
    last: on("progress") ? s.last : null,
    quizzes: on("quizzes") ? s.quizzes : [],
    notes: on("notes") ? s.notes.filter((n) => !n.private) : [],
    analyses: on("analyses") || on("plans") ? s.analyses.filter((a) => on("analyses") || s.plans.some((p) => p.analysisId === a.id)) : [],
    plans: on("plans") ? s.plans : [],
  };
}

// Data til eksport (egne data som JSON).
export function exportBundle(s, profile) {
  return {
    format: "hjerteakademi-eksport",
    versjon: 1,
    eksportert: now(),
    profil: profile ? { navn: profile.name, epost: profile.email } : null,
    data: s,
  };
}
