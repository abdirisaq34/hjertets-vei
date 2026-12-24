// Lagring for innloggede brukere i Supabase. Tilgangen kontrolleres i databasen
// med Row Level Security (se supabase/migrations). Klienten bruker bare den
// offentlige «anon»-nøkkelen; ingen hemmelige nøkler finnes i frontend.
import { emptyState, EMPTY_CONSENT } from "./model";
import { isMissing } from "../muhasabah/store";

const must = ({ data, error }) => { if (error) throw error; return data; };

// ───────── Rader → modell ─────────
export function rowsToState(rows) {
  const s = emptyState();
  (rows.lessons || []).forEach((r) => { (s.lessons[r.module_id] = s.lessons[r.module_id] || {})[r.lesson_id] = r.completed_at; });
  const st = rows.state;
  if (st && st.last_module) s.last = { path: st.last_path, moduleId: st.last_module, lessonId: st.last_lesson, at: st.last_at };
  if (st && st.analysis_draft) s.draft = st.analysis_draft;
  s.quizzes = (rows.quizzes || []).map((r) => ({ id: r.id, moduleId: r.module_id, score: r.score, total: r.total, percent: r.percent, passed: r.passed, at: r.taken_at }));
  s.notes = (rows.notes || []).map((r) => ({ id: r.id, moduleId: r.module_id, lessonId: r.lesson_id, title: r.title, body: r.body, private: r.is_private, createdAt: r.created_at, updatedAt: r.updated_at }));
  s.bookmarks = (rows.bookmarks || []).map((r) => ({ path: r.path, title: r.title, moduleId: r.module_id, at: r.created_at }));
  s.analyses = (rows.analyses || []).map((r) => ({ id: r.id, answers: r.answers, date: r.completed_at }));
  const refl = {};
  (rows.reflections || []).forEach((r) => { (refl[r.plan_id] = refl[r.plan_id] || {})[r.day_id] = { body: r.body, at: r.updated_at }; });
  s.plans = (rows.plans || []).map((r) => ({ id: r.id, analysisId: r.analysis_id, startedAt: r.started_at, active: r.is_active, checks: r.checks || {}, reflections: refl[r.id] || {} }));
  const c = rows.consent;
  s.consent = c ? { enabled: c.enabled, progress: c.share_progress, quizzes: c.share_quizzes, notes: c.share_notes, analyses: c.share_analyses, plans: c.share_plans, consentedAt: c.consented_at, updatedAt: c.updated_at } : { ...EMPTY_CONSENT };
  return s;
}

const TABLES = {
  lessons: "lesson_progress", quizzes: "quiz_attempts", notes: "notes", bookmarks: "bookmarks",
  analyses: "analyses", plans: "action_plans", reflections: "plan_reflections",
};

// Leser alle egne data.
export async function loadOwn(sb, userId) {
  const q = (t) => sb.from(t).select("*").eq("user_id", userId);
  const [lessons, quizzes, notes, bookmarks, analyses, plans, reflections, state, consent] = await Promise.all([
    q(TABLES.lessons), q(TABLES.quizzes), q(TABLES.notes), q(TABLES.bookmarks), q(TABLES.analyses), q(TABLES.plans), q(TABLES.reflections),
    sb.from("user_state").select("*").eq("user_id", userId).maybeSingle(),
    sb.from("mentor_consent").select("*").eq("user_id", userId).maybeSingle(),
  ]).then((rs) => rs.map(must));
  return rowsToState({ lessons, quizzes, notes, bookmarks, analyses, plans, reflections, state, consent });
}

export async function loadProfile(sb, user) {
  const [profile, roles] = await Promise.all([
    sb.from("profiles").select("*").eq("id", user.id).maybeSingle().then(must),
    sb.from("user_roles").select("role").eq("user_id", user.id).then(must),
  ]);
  const meta = user.user_metadata || {};
  sb.from("profiles").update({ last_seen_at: new Date().toISOString() }).eq("id", user.id).then(() => {}, () => {});
  return {
    id: user.id,
    email: (profile && profile.email) || user.email,
    name: (profile && profile.full_name) || meta.full_name || meta.name || user.email,
    avatar: (profile && profile.avatar_url) || meta.avatar_url || meta.picture || null,
    createdAt: (profile && profile.created_at) || user.created_at,
    roles: (roles || []).map((r) => r.role),
  };
}

// ───────── Modell-operasjon → databasekall ─────────
export async function persist(sb, userId, op, next) {
  const u = { user_id: userId };
  switch (op.type) {
    case "lesson/set":
      return op.done
        ? must(await sb.from(TABLES.lessons).upsert({ ...u, module_id: op.moduleId, lesson_id: op.lessonId, completed_at: op.at }, { onConflict: "user_id,module_id,lesson_id" }))
        : must(await sb.from(TABLES.lessons).delete().match({ ...u, module_id: op.moduleId, lesson_id: op.lessonId }));
    case "last/set":
      return must(await sb.from("user_state").upsert({ ...u, last_module: op.moduleId, last_lesson: op.lessonId, last_path: op.path, last_at: op.at }, { onConflict: "user_id" }));
    case "draft/set":
      return must(await sb.from("user_state").upsert({ ...u, analysis_draft: op.draft }, { onConflict: "user_id" }));
    case "quiz/add": {
      const a = op.attempt;
      return must(await sb.from(TABLES.quizzes).insert({ ...u, id: a.id, module_id: a.moduleId, score: a.score, total: a.total, percent: a.percent, passed: a.passed, taken_at: a.at }));
    }
    case "note/save": {
      const n = op.note;
      return must(await sb.from(TABLES.notes).upsert({ ...u, id: n.id, module_id: n.moduleId, lesson_id: n.lessonId, title: n.title || "", body: n.body || "", is_private: !!n.private, created_at: n.createdAt, updated_at: n.updatedAt }, { onConflict: "id" }));
    }
    case "note/delete":
      return must(await sb.from(TABLES.notes).delete().match({ ...u, id: op.id }));
    case "bookmark/add": {
      const b = op.bookmark;
      return must(await sb.from(TABLES.bookmarks).upsert({ ...u, path: b.path, title: b.title, module_id: b.moduleId, created_at: b.at }, { onConflict: "user_id,path" }));
    }
    case "bookmark/remove":
      return must(await sb.from(TABLES.bookmarks).delete().match({ ...u, path: op.path }));
    case "analysis/add": {
      const a = op.analysis;
      must(await sb.from(TABLES.analyses).insert({ ...u, id: a.id, answers: a.answers, completed_at: a.date }));
      if (op.plan) {
        const p = op.plan;
        if (p.active) must(await sb.from(TABLES.plans).update({ is_active: false }).match({ ...u, is_active: true }));
        must(await sb.from(TABLES.plans).insert({ ...u, id: p.id, analysis_id: a.id, started_at: p.startedAt, is_active: !!p.active, checks: p.checks || {} }));
      }
      return null;
    }
    case "analysis/delete":
      return must(await sb.from(TABLES.analyses).delete().match({ ...u, id: op.id }));
    case "plan/check": {
      const p = next.plans.find((x) => x.id === op.planId);
      return p ? must(await sb.from(TABLES.plans).update({ checks: p.checks }).match({ ...u, id: op.planId })) : null;
    }
    case "plan/reflect":
      return op.body && op.body.trim()
        ? must(await sb.from(TABLES.reflections).upsert({ ...u, plan_id: op.planId, day_id: op.dayId, body: op.body, updated_at: op.at }, { onConflict: "plan_id,day_id" }))
        : must(await sb.from(TABLES.reflections).delete().match({ ...u, plan_id: op.planId, day_id: op.dayId }));
    case "plan/activate":
      return must(await sb.rpc("activate_plan", { plan: op.planId }));
    case "consent/set": {
      const c = next.consent;
      return must(await sb.from("mentor_consent").upsert({
        ...u, enabled: c.enabled, share_progress: c.progress, share_quizzes: c.quizzes, share_notes: c.notes,
        share_analyses: c.analyses, share_plans: c.plans, consented_at: c.consentedAt,
      }, { onConflict: "user_id" }));
    }
    default:
      return null;
  }
}

// Overfører midlertidig gjestedata til kontoen. Eksisterende kontodata overskrives ikke.
export function importOps(guest, account) {
  const list = [];
  Object.entries(guest.lessons).forEach(([m, ls]) => Object.entries(ls).forEach(([l, at]) => {
    if (!(account.lessons[m] && account.lessons[m][l])) list.push({ type: "lesson/set", moduleId: m, lessonId: l, done: true, at });
  }));
  guest.quizzes.forEach((q) => list.push({ type: "quiz/add", attempt: q }));
  guest.notes.forEach((n) => list.push({ type: "note/save", note: n }));
  guest.bookmarks.forEach((b) => { if (!account.bookmarks.some((x) => x.path === b.path)) list.push({ type: "bookmark/add", bookmark: b }); });
  // Kontoens aktive slagplan beholdes. Ellers blir gjestens aktive plan den aktive.
  const hasActive = account.plans.some((p) => p.active);
  [...guest.analyses].sort((a, b) => a.date.localeCompare(b.date)).forEach((a) => {
    const plans = guest.plans.filter((p) => p.analysisId === a.id);
    const plan = plans.find((p) => p.active) || plans[0];
    list.push({ type: "analysis/add", analysis: a, plan: plan ? { ...plan, active: !!plan.active && !hasActive, reflections: {} } : null });
    if (plan) Object.entries(plan.reflections || {}).forEach(([d, r]) => list.push({ type: "plan/reflect", planId: plan.id, dayId: d, body: r.body, at: r.at }));
  });
  if (guest.draft && !account.draft && Object.keys(guest.draft.answers || {}).length) list.push({ type: "draft/set", draft: guest.draft });
  if (guest.last && !account.last) list.push({ type: "last/set", ...guest.last });
  return list;
}

export async function deleteAccount(sb) {
  must(await sb.rpc("delete_my_account"));
}

// ───────── Mentorpanel ─────────
// Henter alt mentoren har lov til å se. RLS i databasen sørger for at bare
// kategorier brukeren har godkjent, blir returnert.
export async function loadMentorData(sb, selfId) {
  const all = (t) => sb.from(t).select("*").neq("user_id", selfId);
  const [profiles, consents, lessons, quizzes, notes, analyses, plans, reflections, states] = await Promise.all([
    sb.from("profiles").select("*").neq("id", selfId).order("created_at", { ascending: false }),
    all("mentor_consent"), all(TABLES.lessons), all(TABLES.quizzes), all(TABLES.notes),
    all(TABLES.analyses), all(TABLES.plans), all(TABLES.reflections), all("user_state"),
  ]).then((rs) => rs.map(must));
  const by = (rows, k = "user_id") => rows.reduce((m, r) => { (m[r[k]] = m[r[k]] || []).push(r); return m; }, {});
  const L = by(lessons), Q = by(quizzes), N = by(notes), A = by(analyses), P = by(plans), R = by(reflections);
  const C = Object.fromEntries(consents.map((c) => [c.user_id, c]));
  const S = Object.fromEntries(states.map((c) => [c.user_id, c]));
  return profiles.map((p) => ({
    id: p.id,
    name: p.full_name || p.email,
    email: p.email,
    avatar: p.avatar_url,
    createdAt: p.created_at,
    lastSeen: p.last_seen_at,
    state: rowsToState({ lessons: L[p.id], quizzes: Q[p.id], notes: N[p.id], analyses: A[p.id], plans: P[p.id], reflections: R[p.id], state: S[p.id], consent: C[p.id] }),
  }));
}

// Sletter alle egne lagrede data, men beholder kontoen.
export async function wipeOwn(sb, userId) {
  const u = { user_id: userId };
  for (const t of ["plan_reflections", "action_plans", "analyses", "notes", "bookmarks", "quiz_attempts", "lesson_progress"]) {
    must(await sb.from(t).delete().match(u));
  }
  must(await sb.from("user_state").upsert({ ...u, last_module: null, last_lesson: null, last_path: null, last_at: null, analysis_draft: null }, { onConflict: "user_id" }));
  // Muhāsabah: refleksjoner, mål og delinger slettes, og lagringssamtykket fjernes.
  { const r = await sb.rpc("muhasabah_withdraw"); if (r.error && !isMissing(r.error)) throw r.error; }
  must(await sb.from("mentor_consent").upsert({ ...u, enabled: false, share_progress: false, share_quizzes: false, share_notes: false, share_analyses: false, share_plans: false, consented_at: null }, { onConflict: "user_id" }));
}
