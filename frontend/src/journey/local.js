// Lagring for gjester: midlertidig øktlagring (sessionStorage) i denne fanen.
// Hjerteanalysen beholder i tillegg sine opprinnelige nøkler i localStorage
// («hjerteanalyse:v1» og «hjerteanalyse:plan:v1»), slik den alltid har gjort.
import { emptyState, uid } from "./model";

export const GUEST_KEY = "hjerteakademi:gjest:v1";
export const DEMO_KEY = "hjerteakademi:demo:v1";
const LEGACY_KEY = "hjerteanalyse:v1";
const LEGACY_PLAN_KEY = "hjerteanalyse:plan:v1";

const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };
const ss = () => (typeof window !== "undefined" ? window.sessionStorage : null);
const ls = () => (typeof window !== "undefined" ? window.localStorage : null);

// Leser den opprinnelige hjerteanalysen (fra før brukersystemet) og gjør den om til den nye modellen.
export function readLegacy() {
  const v = safe(() => JSON.parse(ls().getItem(LEGACY_KEY)), null);
  const checks = safe(() => JSON.parse(ls().getItem(LEGACY_PLAN_KEY)), null) || {};
  const out = { analyses: [], plans: [], draft: null };
  if (!v) return out;
  if (v.draft && v.draft.answers) out.draft = { answers: { ...v.draft.answers }, index: v.draft.index || 0 };
  if (v.submitted && v.submitted.answers && v.submitted.date) {
    const a = { id: uid(), answers: { ...v.submitted.answers }, date: v.submitted.date };
    const c = {};
    Object.entries(checks).forEach(([k, on]) => { if (on) c[k] = v.submitted.date; });
    out.analyses.push(a);
    out.plans.push({ id: uid(), analysisId: a.id, startedAt: v.submitted.date, active: true, checks: c, reflections: {} });
  }
  return out;
}

// Skriver siste analyse, utkast og avkrysninger tilbake til de opprinnelige nøklene (kun for gjester).
export function writeLegacy(s) {
  const latest = [...s.analyses].sort((a, b) => b.date.localeCompare(a.date))[0];
  const active = s.plans.find((p) => p.active && (!latest || p.analysisId === latest.id));
  const value = { draft: s.draft || { answers: {}, index: 0 }, submitted: latest ? { answers: latest.answers, date: latest.date } : null };
  const checks = {};
  if (active) Object.keys(active.checks).forEach((k) => { checks[k] = true; });
  safe(() => {
    if (!latest && !(s.draft && Object.keys(s.draft.answers || {}).length)) { ls().removeItem(LEGACY_KEY); ls().removeItem(LEGACY_PLAN_KEY); return; }
    ls().setItem(LEGACY_KEY, JSON.stringify(value));
    ls().setItem(LEGACY_PLAN_KEY, JSON.stringify(checks));
  });
}

export function clearLegacy() {
  safe(() => { ls().removeItem(LEGACY_KEY); ls().removeItem(LEGACY_PLAN_KEY); });
}

const normalize = (s) => ({ ...emptyState(), ...(s || {}) });

export function loadGuest() {
  const saved = safe(() => JSON.parse(ss().getItem(GUEST_KEY)), null);
  if (saved) return normalize(saved);
  const legacy = readLegacy();
  return normalize({ ...legacy });
}

export function saveGuest(s) {
  safe(() => ss().setItem(GUEST_KEY, JSON.stringify(s)));
  writeLegacy(s);
}

export function clearGuest() {
  safe(() => ss().removeItem(GUEST_KEY));
  clearLegacy();
}

export const loadDemo = () => safe(() => JSON.parse(ss().getItem(DEMO_KEY)), null);
export const saveDemo = (v) => safe(() => ss().setItem(DEMO_KEY, JSON.stringify(v)));
export const clearDemo = () => safe(() => ss().removeItem(DEMO_KEY));
