// Lagring for Muhāsabah.
//  • Gjest: sessionStorage – forsvinner når fanen lukkes, aldri i databasen.
//  • Demo: sessionStorage med fiktive data (bare den private forhåndsvisningen).
//  • Innlogget: Supabase, men BARE etter eget samtykke til lagring. Tilgangen
//    håndheves av RLS (supabase/migrations/20261223000000_muhasabah.sql).
// Ingen refleksjonstekst sendes til analyse, logging eller andre tjenester.
import { emptyMu } from "./model";

export const GUEST_KEY = "hjerteakademi:muhasabah:gjest:v1";
export const DEMO_KEY = "hjerteakademi:muhasabah:demo:v1";

const read = (k) => { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } };
const write = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* full eller blokkert */ } };
const del = (k) => { try { sessionStorage.removeItem(k); } catch { /* ignorert */ } };
const norm = (v) => ({ ...emptyMu(), ...(v || {}) });

export const loadGuestMu = () => norm(read(GUEST_KEY));
export const saveGuestMu = (s) => write(GUEST_KEY, { entries: s.entries, goals: s.goals, shares: [], consentAt: null });
export const clearGuestMu = () => del(GUEST_KEY);
export const hasGuestMu = () => { const g = read(GUEST_KEY); return !!g && ((g.entries || []).length > 0 || (g.goals || []).length > 0); };
export const loadDemoMu = () => { const v = read(DEMO_KEY); return v ? norm(v) : null; };
export const saveDemoMu = (s) => write(DEMO_KEY, s);
export const clearDemoMu = () => del(DEMO_KEY);

// ───────── Supabase ─────────
const must = ({ data, error }) => { if (error) throw error; return data; };
// Tabellene/kolonnen finnes ikke ennå (migrasjonen er ikke kjørt).
export const isMissing = (e) => !!e && (["42P01", "42703", "42883", "PGRST202", "PGRST204", "PGRST205"].includes(e.code) || /does not exist|could not find/i.test(e.message || ""));

const entryRow = (e, userId) => ({ id: e.id, user_id: userId, entry_date: e.date, kind: e.kind, status: e.status, title: e.title || "", answers: e.answers || {}, themes: e.themes || [], module_ids: e.moduleIds || [], created_at: e.createdAt });
const goalRow = (g, userId) => ({ id: g.id, user_id: userId, title: g.title, cadence: g.cadence, status: g.status, target_date: g.targetDate || null, reflection: g.reflection || "", module_id: g.moduleId || null, source_entry_id: g.sourceEntryId || null, completed_at: g.completedAt || null, created_at: g.createdAt });
export const fromEntryRow = (r) => ({ id: r.id, date: r.entry_date, kind: r.kind, status: r.status, title: r.title, answers: r.answers || {}, themes: r.themes || [], moduleIds: r.module_ids || [], createdAt: r.created_at, updatedAt: r.updated_at, userId: r.user_id });
const fromGoalRow = (r) => ({ id: r.id, title: r.title, cadence: r.cadence, status: r.status, targetDate: r.target_date, reflection: r.reflection, moduleId: r.module_id, sourceEntryId: r.source_entry_id, completedAt: r.completed_at, createdAt: r.created_at, updatedAt: r.updated_at });

export async function fetchMentors(sb) {
  return (must(await sb.rpc("muhasabah_mentors")) || []).map((m) => ({ id: m.id, name: m.name }));
}

// Leser egne refleksjoner, mål og delinger. { available:false } når migrasjonen mangler.
export async function loadMu(sb, userId) {
  const st = await sb.from("user_state").select("muhasabah_consent_at").eq("user_id", userId).maybeSingle();
  if (st.error) { if (isMissing(st.error)) return { available: false, state: emptyMu() }; throw st.error; }
  const q = (t) => sb.from(t).select("*").eq("user_id", userId);
  const [entries, goals, shares] = await Promise.all([q("muhasabah_entries"), q("muhasabah_goals"), q("muhasabah_shares")]);
  for (const r of [entries, goals, shares]) if (r.error) { if (isMissing(r.error)) return { available: false, state: emptyMu() }; throw r.error; }
  let names = {};
  if ((shares.data || []).length) { try { names = Object.fromEntries((await fetchMentors(sb)).map((m) => [m.id, m.name])); } catch { names = {}; } }
  return {
    available: true,
    state: {
      entries: entries.data.map(fromEntryRow).map(({ userId: _u, ...e }) => e),
      goals: goals.data.map(fromGoalRow),
      shares: shares.data.map((r) => ({ entryId: r.entry_id, mentorId: r.mentor_id, mentorName: names[r.mentor_id] || "Mentor", at: r.created_at })),
      consentAt: (st.data && st.data.muhasabah_consent_at) || null,
    },
  };
}

export async function persistMu(sb, userId, op) {
  switch (op.type) {
    case "entry/save": return must(await sb.from("muhasabah_entries").upsert(entryRow(op.entry, userId), { onConflict: "id" }));
    case "entry/delete": return must(await sb.from("muhasabah_entries").delete().match({ id: op.id, user_id: userId }));
    case "goal/save": return must(await sb.from("muhasabah_goals").upsert(goalRow(op.goal, userId), { onConflict: "id" }));
    case "goal/delete": return must(await sb.from("muhasabah_goals").delete().match({ id: op.id, user_id: userId }));
    case "share/add": return must(await sb.from("muhasabah_shares").insert({ entry_id: op.share.entryId, mentor_id: op.share.mentorId, user_id: userId }));
    case "share/remove": return must(await sb.from("muhasabah_shares").delete().match({ entry_id: op.entryId, mentor_id: op.mentorId, user_id: userId }));
    case "consent/set": return must(await sb.from("user_state").upsert({ user_id: userId, muhasabah_consent_at: op.at }, { onConflict: "user_id" }));
    case "consent/withdraw": return must(await sb.rpc("muhasabah_withdraw"));
    default: return null;
  }
}

// Mentor: RLS returnerer bare ferdige refleksjoner som er delt eksplisitt med denne mentoren.
export async function loadSharedForMentor(sb, selfId) {
  const r = await sb.from("muhasabah_entries").select("*").neq("user_id", selfId).order("entry_date", { ascending: false });
  if (r.error) { if (isMissing(r.error)) return {}; throw r.error; }
  return r.data.map(fromEntryRow).reduce((m, e) => { (m[e.userId] = m[e.userId] || []).push(e); return m; }, {});
}
