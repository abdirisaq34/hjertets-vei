import { apply, ops, emptyState, CATALOG, TOTAL_LESSONS, TOTAL_TESTS, moduleProgress, stats, planView, activePlan, sharedView, continueTarget, recentActivity, filterNotes, hasData, analysisSeries } from "./model";
import { loadGuest, saveGuest, clearGuest, readLegacy } from "./local";
import { importOps, rowsToState } from "./cloud";
import { demoStudent, demoUsers } from "./demo";
import { MODULES } from "../data";
import { QUESTIONS, analyze, buildPlan } from "../data/analysis";

const run = (s, list) => list.reduce(apply, s);
const answers = (v) => Object.fromEntries(QUESTIONS.map((q, i) => [q.id, typeof v === "function" ? v(q, i) : v]));

beforeEach(() => { sessionStorage.clear(); localStorage.clear(); });

test("katalogen bygger på eksisterende data med stabile id-er", () => {
  expect(CATALOG).toHaveLength(11);
  expect(TOTAL_LESSONS).toBe(MODULES.reduce((t, m) => t + m.parts.length, 0));
  expect(TOTAL_LESSONS).toBe(10 + 10 * 13);
  expect(TOTAL_TESTS).toBe(11);
  expect(CATALOG[1].id).toBe("riya");
  expect(CATALOG[1].lessons.map((l) => l.id)).toContain("kur-2");
  const ids = CATALOG.flatMap((m) => m.lessons.map((l) => `${m.id}/${l.id}`));
  expect(new Set(ids).size).toBe(ids.length);
});

test("leksjoner: åpning teller ikke, markering og angring virker, modul krever bestått test", () => {
  let s = run(emptyState(), [ops.last("riya", "introduksjon")]);
  expect(moduleProgress(s, "riya").done).toBe(0);
  expect(moduleProgress(s, "riya").status).toBe("pagar");
  const riya = CATALOG.find((m) => m.id === "riya");
  s = run(s, riya.lessons.map((l) => ops.lesson("riya", l.id, true)));
  let p = moduleProgress(s, "riya");
  expect(p.done).toBe(13);
  expect(p.completed).toBe(false); // test ikke bestått
  s = run(s, [ops.quiz("riya", 4, 10)]);
  expect(moduleProgress(s, "riya").completed).toBe(false);
  s = run(s, [ops.quiz("riya", 5, 10)]);
  p = moduleProgress(s, "riya");
  expect(p.completed).toBe(true);
  expect(p.pct).toBe(100);
  expect(p.quiz.attempts).toHaveLength(2);
  expect(p.quiz.best.score).toBe(5);
  s = run(s, [ops.lesson("riya", "kur-1", false)]);
  expect(moduleProgress(s, "riya").completed).toBe(false);
  expect(stats(s).lessonsDone).toBe(12);
  expect(stats(s).testsPassed).toBe(1);
});

test("beståttgrensen er uendret: 5 av 10", () => {
  expect(ops.quiz("kibr", 5, 10).attempt.passed).toBe(true);
  expect(ops.quiz("kibr", 4, 10).attempt.passed).toBe(false);
  expect(ops.quiz("kibr", 7, 10).attempt.percent).toBe(70);
});

test("hjerteanalyser: ny analyse overskriver ikke, ny slagplan blir aktiv, gammel beholdes", () => {
  const a1 = ops.submitAnalysis(answers(4), "2026-10-01T10:00:00.000Z");
  const a2 = ops.submitAnalysis(answers(2), "2026-11-01T10:00:00.000Z");
  let s = run(emptyState(), [a1, ops.check(a1.plan.id, "d1", true), a2]);
  expect(s.analyses).toHaveLength(2);
  expect(s.plans).toHaveLength(2);
  expect(s.plans.filter((p) => p.active).map((p) => p.id)).toEqual([a2.plan.id]);
  expect(s.plans.find((p) => p.id === a1.plan.id).checks.d1).toBeTruthy();
  expect(activePlan(s).analysis.id).toBe(a2.analysis.id);
  // Motoren er uendret: samme svar gir samme slagplan.
  const pv = planView(s);
  expect(pv.plan).toEqual(buildPlan(analyze(a2.analysis.answers, a2.analysis.date)));
  s = run(s, [ops.check(a2.plan.id, "d1", true), ops.check(a2.plan.id, "d2", true), ops.reflect(a2.plan.id, "d2", "Min tanke"), ops.check(a2.plan.id, "d2", false)]);
  expect(planView(s).done).toBe(1);
  expect(planView(s).current.n).toBe(2);
  expect(planView(s).record.reflections.d2.body).toBe("Min tanke");
  s = run(s, [ops.activatePlan(a1.plan.id)]);
  expect(activePlan(s).id).toBe(a1.plan.id);
  s = run(s, [ops.deleteAnalysis(a1.analysis.id)]);
  expect(s.analyses).toHaveLength(1);
  expect(s.plans.map((p) => p.id)).toEqual([a2.plan.id]);
  expect(analysisSeries(run(s, [a1])).map((x) => x.date)).toEqual([a1.analysis.date, a2.analysis.date]);
});

test("notater og bokmerker: opprett, rediger, søk, filtrer, slett", () => {
  const n1 = ops.newNote("riya", "kur-1", "Ikhlas", "**Viktig** tanke");
  const n2 = ops.newNote("riya", null, "Modulnotat", "Om hele modulen");
  const n3 = ops.newNote("kibr", "introduksjon", "Kibr", "ydmykhet");
  let s = run(emptyState(), [ops.saveNote(n1), ops.saveNote(n2), ops.saveNote(n3)]);
  expect(s.notes).toHaveLength(3);
  s = run(s, [ops.saveNote({ ...n1, body: "Endret tekst" })]);
  expect(s.notes).toHaveLength(3);
  expect(s.notes.find((n) => n.id === n1.id).body).toBe("Endret tekst");
  expect(filterNotes(s.notes, { q: "ydmyk" }).map((n) => n.id)).toEqual([n3.id]);
  expect(filterNotes(s.notes, { moduleId: "riya" })).toHaveLength(2);
  expect(filterNotes(s.notes, { moduleId: "riya", lessonId: "_modul" }).map((n) => n.id)).toEqual([n2.id]);
  expect(filterNotes(s.notes, { moduleId: "riya", lessonId: "kur-1" }).map((n) => n.id)).toEqual([n1.id]);
  s = run(s, [ops.deleteNote(n2.id), ops.addBookmark("/moduler/riya/kur-1", "Kur 1", "riya"), ops.addBookmark("/moduler/riya/kur-1", "Kur 1", "riya")]);
  expect(s.notes).toHaveLength(2);
  expect(s.bookmarks).toHaveLength(1);
  s = run(s, [ops.removeBookmark("/moduler/riya/kur-1")]);
  expect(s.bookmarks).toHaveLength(0);
});

test("fortsett der du slapp og siste aktivitet", () => {
  let s = emptyState();
  expect(continueTarget(s).path).toBe("/moduler/hjertet/" + CATALOG[0].lessons[0].id);
  s = run(s, [ops.lesson("riya", "introduksjon", true), ops.last("riya", "kur-2")]);
  const t = continueTarget(s);
  expect(t.path).toBe("/moduler/riya/kur-2");
  expect(t.lesson.id).toBe("kur-2");
  s = run(s, [ops.quiz("riya", 8, 10), ops.saveNote(ops.newNote("riya", "kur-2", "Notat"))]);
  const kinds = recentActivity(s).map((e) => e.kind).sort();
  expect(kinds).toEqual(["lesson", "note", "quiz-pass"]);
});

test("gjestelagring: øktlagring og den opprinnelige hjerteanalysen i localStorage", () => {
  const legacyAnswers = answers(3);
  localStorage.setItem("hjerteanalyse:v1", JSON.stringify({ draft: { answers: legacyAnswers, index: 50 }, submitted: { answers: legacyAnswers, date: "2026-09-01T10:00:00.000Z" } }));
  localStorage.setItem("hjerteanalyse:plan:v1", JSON.stringify({ d1: true, d2: true, d3: false }));
  const g = loadGuest();
  expect(g.analyses).toHaveLength(1);
  expect(g.analyses[0].date).toBe("2026-09-01T10:00:00.000Z");
  expect(Object.keys(g.plans[0].checks).sort()).toEqual(["d1", "d2"]);
  expect(g.plans[0].active).toBe(true);
  expect(hasData(g)).toBe(true);
  const s = run(g, [ops.lesson("riya", "introduksjon", true), ops.check(g.plans[0].id, "d3", true)]);
  saveGuest(s);
  expect(JSON.parse(sessionStorage.getItem("hjerteakademi:gjest:v1")).lessons.riya.introduksjon).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("hjerteanalyse:plan:v1"))).toEqual({ d1: true, d2: true, d3: true });
  expect(JSON.parse(localStorage.getItem("hjerteanalyse:v1")).submitted.date).toBe("2026-09-01T10:00:00.000Z");
  // Ny økt i samme fane: fra sessionStorage.
  expect(loadGuest().lessons.riya.introduksjon).toBeTruthy();
  clearGuest();
  expect(localStorage.getItem("hjerteanalyse:v1")).toBeNull();
  expect(readLegacy().analyses).toHaveLength(0);
});

test("overføring fra gjest til konto overskriver ikke kontodata og beholder aktiv plan", () => {
  const acc = run(emptyState(), [ops.submitAnalysis(answers(2), "2026-11-01T10:00:00.000Z"), ops.lesson("riya", "introduksjon", true), ops.addBookmark("/moduler/riya", "Riya", "riya")]);
  const ga = ops.submitAnalysis(answers(4), "2026-11-05T10:00:00.000Z");
  const guest = run(emptyState(), [ga, ops.check(ga.plan.id, "d1", true), ops.reflect(ga.plan.id, "d1", "Gjesterefleksjon"), ops.lesson("riya", "introduksjon", true), ops.lesson("kibr", "introduksjon", true), ops.quiz("kibr", 6, 10), ops.saveNote(ops.newNote("kibr", null, "G")), ops.addBookmark("/moduler/riya", "Riya", "riya"), ops.last("kibr", "arsaker")]);
  const list = importOps(guest, acc);
  const merged = list.reduce(apply, acc);
  expect(merged.analyses).toHaveLength(2);
  expect(merged.plans.filter((p) => p.active)).toHaveLength(1);
  expect(activePlan(merged).analysisId).toBe(acc.analyses[0].id);
  const imported = merged.plans.find((p) => p.id === ga.plan.id);
  expect(imported.checks.d1).toBeTruthy();
  expect(imported.reflections.d1.body).toBe("Gjesterefleksjon");
  expect(merged.bookmarks).toHaveLength(1);
  expect(Object.keys(merged.lessons.kibr)).toEqual(["introduksjon"]);
  expect(merged.quizzes).toHaveLength(1);
  expect(merged.notes).toHaveLength(1);
  expect(merged.last.moduleId).toBe("kibr");
  // Uten plan i kontoen blir gjestens plan aktiv.
  const merged2 = importOps(guest, emptyState()).reduce(apply, emptyState());
  expect(activePlan(merged2).id).toBe(ga.plan.id);
});

test("mentorvisning viser bare godkjente kategorier og aldri private notater", () => {
  const a = ops.submitAnalysis(answers(3));
  const priv = { ...ops.newNote("riya", null, "Privat"), private: true };
  let s = run(emptyState(), [ops.lesson("riya", "introduksjon", true), ops.quiz("riya", 7, 10), ops.saveNote(ops.newNote("riya", null, "Delt")), ops.saveNote(priv), a]);
  let v = sharedView(s);
  expect([Object.keys(v.lessons).length, v.quizzes.length, v.notes.length, v.analyses.length, v.plans.length]).toEqual([0, 0, 0, 0, 0]);
  s = run(s, [ops.consent({ enabled: true, progress: true, notes: true })]);
  v = sharedView(s);
  expect(v.lessons.riya.introduksjon).toBeTruthy();
  expect(v.quizzes).toHaveLength(0);
  expect(v.notes.map((n) => n.title)).toEqual(["Delt"]);
  expect(v.analyses).toHaveLength(0);
  s = run(s, [ops.consent({ ...s.consent, plans: true })]);
  v = sharedView(s);
  expect(v.plans).toHaveLength(1);
  expect(v.analyses).toHaveLength(1); // planen trenger analysen sin for å vises
  s = run(s, [ops.consent({ ...s.consent, enabled: false })]);
  v = sharedView(s);
  expect([Object.keys(v.lessons).length, v.notes.length, v.plans.length]).toEqual([0, 0, 0]);
});

test("databaserader gjøres om til modellen", () => {
  const s = rowsToState({
    lessons: [{ module_id: "riya", lesson_id: "kur-1", completed_at: "2026-11-01T00:00:00Z" }],
    quizzes: [{ id: "q", module_id: "riya", score: 6, total: 10, percent: 60, passed: true, taken_at: "2026-11-02T00:00:00Z" }],
    notes: [{ id: "n", module_id: "riya", lesson_id: null, title: "T", body: "B", is_private: true, created_at: "x", updated_at: "y" }],
    bookmarks: [{ path: "/moduler/riya", title: "Riya", module_id: "riya", created_at: "z" }],
    analyses: [{ id: "a", answers: answers(3), completed_at: "2026-11-03T00:00:00Z" }],
    plans: [{ id: "p", analysis_id: "a", started_at: "2026-11-03T00:00:00Z", is_active: true, checks: { d1: "2026-11-04T00:00:00Z" } }],
    reflections: [{ plan_id: "p", day_id: "d1", body: "R", updated_at: "w" }],
    state: { last_module: "riya", last_lesson: "kur-1", last_path: "/moduler/riya/kur-1", last_at: "v", analysis_draft: { answers: {}, index: 3 } },
    consent: { enabled: true, share_progress: true, share_quizzes: false, share_notes: true, share_analyses: false, share_plans: false, consented_at: "c", updated_at: "u" },
  });
  expect(moduleProgress(s, "riya").done).toBe(1);
  expect(moduleProgress(s, "riya").quiz.passed).toBe(true);
  expect(s.notes[0].private).toBe(true);
  expect(planView(s).done).toBe(1);
  expect(planView(s).record.reflections.d1.body).toBe("R");
  expect(s.last.lessonId).toBe("kur-1");
  expect(s.draft.index).toBe(3);
  expect(s.consent).toMatchObject({ enabled: true, progress: true, notes: true, quizzes: false });
});

test("demodata er fiktive og konsistente", () => {
  const s = demoStudent();
  const st = stats(s);
  expect(st.modulesDone).toBe(1);
  expect(st.analyses).toBe(2);
  expect(st.planDays).toBe(11);
  expect(planView(s).current.n).toBe(12);
  const users = demoUsers();
  expect(users.length).toBeGreaterThan(5);
  users.forEach((u) => { expect(u.email).toMatch(/@eksempel\.no$/); expect(u.name).toMatch(/\(demo\)/); stats(sharedView(u.state)); });
});
