// Muhāsabah – datamodell. Rene funksjoner uten sideeffekter, delt av gjest, innlogget
// bruker og demo. Ingen poeng, streaks eller vurderinger beregnes her.
import { uid, now } from "../journey/model";
import { getMuhasabah } from "../i18n/muhasabah";
import { getContent } from "../i18n/content";
import { getLang, t, fmtDate } from "../i18n/core";

// Norske etiketter (originalen). Nøklene er det som lagres; visningen bruker kindLabel/statusText.
export const KINDS = { kort: "Kort muhāsabah", grundig: "Grundig muhāsabah", fri: "Fri refleksjon", ukentlig: "Ukentlig muhāsabah" };
export const STATUS = { utkast: "Utkast", ferdig: "Fullført" };
export const kindLabel = (k, lang = getLang()) => (KINDS[k] ? t(`mu.kind_${k}`, null, lang) : k);
export const statusText = (s, lang = getLang()) => (STATUS[s] ? t(`mu.status_${s}`, null, lang) : s);
export const MAX_INTENTIONS = 3;

// ───────── Datoer (lokal tid, «ÅÅÅÅ-MM-DD») ─────────
export const isoDay = (d = new Date()) => {
  const x = d instanceof Date ? d : new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
export const parseDay = (s) => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
export const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return isoDay(d); };
export const today = () => isoDay(new Date());
export const mondayOf = (s) => { const d = parseDay(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return isoDay(d); };
export function isoWeek(s) {
  const d = parseDay(s);
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 864e5 + 1) / 7);
}
export const weekRange = (s) => { const a = mondayOf(s); return { start: a, end: addDays(a, 6), week: isoWeek(a) }; };
export const inRange = (day, a, b) => day >= a && day <= b;
// Kalenderrutenett for en måned: uker som starter på mandag (null = dag utenfor måneden).
export function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => isoDay(new Date(year, month, i + 1)))];
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}
export const monthKey = (s) => String(s).slice(0, 7);

// ───────── Tilstand ─────────
export function emptyMu() {
  return {
    entries: [],   // [{ id, date, kind, status, title, answers, themes, moduleIds, createdAt, updatedAt }]
    goals: [],     // [{ id, title, cadence, status, targetDate, reflection, moduleId, sourceEntryId, completedAt, createdAt, updatedAt }]
    shares: [],    // [{ entryId, mentorId, mentorName, at }]
    consentAt: null, // samtykke til permanent lagring (bare innlogget)
  };
}

export function newEntry(kind = "grundig", date = today()) {
  const t = now();
  return { id: uid(), date, kind, status: "utkast", title: "", answers: {}, themes: [], moduleIds: [], createdAt: t, updatedAt: t };
}
export function newGoal(fields = {}) {
  const t = now();
  return { id: uid(), title: "", cadence: "ingen", status: "aktiv", targetDate: null, reflection: "", moduleId: null, sourceEntryId: null, completedAt: null, createdAt: t, updatedAt: t, ...fields };
}

// ───────── Operasjoner ─────────
export function apply(s, op) {
  switch (op.type) {
    case "entry/save": {
      const e = { ...op.entry, updatedAt: op.entry.updatedAt || now() };
      const has = s.entries.some((x) => x.id === e.id);
      return { ...s, entries: has ? s.entries.map((x) => (x.id === e.id ? e : x)) : [...s.entries, e],
        // Et utkast deles aldri (samme regel som i databasen).
        shares: e.status === "utkast" ? s.shares.filter((x) => x.entryId !== e.id) : s.shares };
    }
    case "entry/delete":
      return { ...s, entries: s.entries.filter((x) => x.id !== op.id), shares: s.shares.filter((x) => x.entryId !== op.id),
        goals: s.goals.map((g) => (g.sourceEntryId === op.id ? { ...g, sourceEntryId: null } : g)) };
    case "goal/save": {
      const g = { ...op.goal, updatedAt: op.goal.updatedAt || now() };
      const has = s.goals.some((x) => x.id === g.id);
      return { ...s, goals: has ? s.goals.map((x) => (x.id === g.id ? g : x)) : [...s.goals, g] };
    }
    case "goal/delete":
      return { ...s, goals: s.goals.filter((x) => x.id !== op.id) };
    case "share/add":
      if (s.shares.some((x) => x.entryId === op.share.entryId && x.mentorId === op.share.mentorId)) return s;
      return { ...s, shares: [...s.shares, op.share] };
    case "share/remove":
      return { ...s, shares: s.shares.filter((x) => !(x.entryId === op.entryId && x.mentorId === op.mentorId)) };
    case "consent/set":
      return { ...s, consentAt: op.at };
    case "consent/withdraw":
      return emptyMu();
    case "state/replace":
      return op.state;
    default:
      return s;
  }
}

export const ops = {
  saveEntry: (entry) => ({ type: "entry/save", entry: { ...entry, updatedAt: now() } }),
  deleteEntry: (id) => ({ type: "entry/delete", id }),
  saveGoal: (goal) => ({ type: "goal/save", goal: { ...goal, updatedAt: now() } }),
  deleteGoal: (id) => ({ type: "goal/delete", id }),
  goalStatus: (goal, status) => ({ type: "goal/save", goal: { ...goal, status, completedAt: status === "fullfort" ? now() : null, updatedAt: now() } }),
  share: (entryId, mentor) => ({ type: "share/add", share: { entryId, mentorId: mentor.id, mentorName: mentor.name, at: now() } }),
  unshare: (entryId, mentorId) => ({ type: "share/remove", entryId, mentorId }),
  consent: (at = now()) => ({ type: "consent/set", at }),
  withdraw: () => ({ type: "consent/withdraw" }),
};

// ───────── Morgendagens intensjon → mål ─────────
// Lager eller oppdaterer opptil tre daglige mål for dagen etter refleksjonen.
// Returnerer oppdatert refleksjon (med målenes id-er) og operasjoner for målene.
export function intentionGoals(entry, goals) {
  const it = (entry.answers && entry.answers.intensjon) || {};
  const texts = (it.mal || []).slice(0, MAX_INTENTIONS);
  const ids = [...(it.goalIds || [])];
  const list = [];
  texts.forEach((raw, i) => {
    const title = String(raw || "").trim();
    const existing = ids[i] && goals.find((g) => g.id === ids[i]);
    if (!title) return;
    if (existing) {
      if (existing.title !== title) list.push(ops.saveGoal({ ...existing, title }));
    } else {
      const g = newGoal({ title, cadence: "dag", targetDate: addDays(entry.date, 1), sourceEntryId: entry.id });
      ids[i] = g.id;
      list.push({ type: "goal/save", goal: g });
    }
  });
  const answers = { ...entry.answers, intensjon: { ...it, goalIds: ids } };
  return { entry: { ...entry, answers }, ops: list };
}

// ───────── Innhold og tekst ─────────
const txt = (v) => String(v == null ? "" : v).trim();
// Alle utfylte svar i en refleksjon, i lesbar rekkefølge: [{ section, items: [{ q, a }] }].
export function entrySections(e, lang = getLang()) {
  const { AREAS, SHORT_QUESTIONS, WEEKLY_QUESTIONS, NAFS_STEPS, getDiseaseCard } = getMuhasabah(lang);
  const L = (k, v) => t(`mu.${k}`, v, lang);
  const a = e.answers || {};
  const out = [];
  const push = (section, items) => { const it = items.filter((x) => txt(x.a)); if (it.length) out.push({ section, items: it }); };
  if (e.kind === "kort") push(kindLabel("kort", lang), SHORT_QUESTIONS.map((q) => ({ q: q.q, a: (a.kort || {})[q.id] })));
  if (e.kind === "fri") push(kindLabel("fri", lang), [{ q: "", a: (a.fri || {}).tekst }]);
  if (e.kind === "ukentlig") push(kindLabel("ukentlig", lang), WEEKLY_QUESTIONS.map((q) => ({ q: q.q, a: q.module ? moduleLabel((a.uke || {})[q.id], lang) : (a.uke || {})[q.id] })));
  if (e.kind === "grundig") {
    AREAS.forEach((ar) => {
      const v = a[ar.key] || {};
      const items = ar.questions.map((q) => ({ q: q.q, a: v[q.id] }));
      if (ar.key === "nafs") (v.situasjoner || []).forEach((s, i) => items.push({ q: L("situationN", { n: i + 1 }), a: NAFS_STEPS.map((st) => (txt(s[st.key]) ? `${st.label}: ${txt(s[st.key])}` : "")).filter(Boolean).join("\n") }));
      if (ar.key === "sykdommer") (v.valgt || []).forEach((slug) => { const d = getDiseaseCard(slug); items.push({ q: d ? `${d.name} – ${d.short}` : slug, a: (v.notater || {})[slug] || (d ? L("chosenTheme") : "") }); });
      if (ar.key === "intensjon") (v.mal || []).forEach((m, i) => items.push({ q: L("intentionN", { n: i + 1 }), a: m }));
      if (txt(v.helhet)) items.push({ q: L("whole"), a: v.helhet });
      push(`${ar.n}. ${ar.sub}`, items);
    });
  }
  return out;
}
export const moduleLabel = (slug, lang = getLang()) => { const m = slug && getContent(lang).getModule(slug); return m ? (m.num === 1 ? m.name : `${m.name} – ${m.short}`) : ""; };
export const entryText = (e) => [e.title, ...entrySections(e).flatMap((s) => [s.section, ...s.items.flatMap((i) => [i.q, i.a])])].map(txt).filter(Boolean).join("\n");
export const isEmptyEntry = (e) => !txt(e.title) && entrySections(e).length === 0;
export function entryTitle(e) {
  if (txt(e.title)) return txt(e.title);
  const first = entrySections(e)[0];
  const a = first && txt(first.items[0].a);
  return a ? (a.length > 60 ? `${a.slice(0, 57)}…` : a) : kindLabel(e.kind);
}
export function entryExcerpt(e, n = 160) {
  const s = entrySections(e).flatMap((x) => x.items.map((i) => txt(i.a))).join(" ");
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}
// Hvor langt brukeren har kommet i en grundig refleksjon (områder med innhold).
export function areasTouched(e) {
  const a = e.answers || {};
  return getMuhasabah().AREAS.filter((ar) => {
    const v = a[ar.key] || {};
    return Object.entries(v).some(([k, x]) => k !== "goalIds" && (Array.isArray(x) ? x.some((y) => (typeof y === "string" ? txt(y) : Object.values(y || {}).some((z) => txt(z)))) : typeof x === "object" && x ? Object.values(x).some((z) => txt(z)) : txt(x)));
  }).map((ar) => ar.key);
}

// ───────── Utvalg ─────────
const byDateDesc = (a, b) => (b.date || "").localeCompare(a.date || "") || String(b.updatedAt).localeCompare(String(a.updatedAt));
export const daily = (s) => s.entries.filter((e) => e.kind !== "ukentlig");
export const sortedEntries = (s) => [...s.entries].sort(byDateDesc);
export const entriesOn = (s, day) => sortedEntries(s).filter((e) => e.date === day && e.kind !== "ukentlig");
export const entriesInMonth = (s, ym) => daily(s).filter((e) => monthKey(e.date) === ym);
export const entriesInWeek = (s, day) => { const r = weekRange(day); return daily(s).filter((e) => inRange(e.date, r.start, r.end)).sort(byDateDesc); };
export const weeklyEntry = (s, day) => { const a = mondayOf(day); return s.entries.find((e) => e.kind === "ukentlig" && e.date === a) || null; };
export const latestFinished = (s) => sortedEntries(s).find((e) => e.status === "ferdig" && e.kind !== "ukentlig") || null;
export const latestDraft = (s) => [...s.entries].filter((e) => e.status === "utkast" && e.kind !== "ukentlig" && !isEmptyEntry(e)).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0] || null;
export const daysWithEntries = (s, ym) => new Set(entriesInMonth(s, ym).map((e) => e.date));
export const goalsFor = (s, day) => s.goals.filter((g) => g.targetDate === day);
export const activeGoals = (s) => s.goals.filter((g) => g.status === "aktiv").sort((a, b) => String(a.targetDate || "9999").localeCompare(String(b.targetDate || "9999")) || String(b.createdAt).localeCompare(String(a.createdAt)));
export const goalsInWeek = (s, day) => { const r = weekRange(day); return s.goals.filter((g) => (g.targetDate && inRange(g.targetDate, r.start, r.end)) || (g.cadence === "uke" && g.status === "aktiv")); };
export const sharesOf = (s, entryId) => s.shares.filter((x) => x.entryId === entryId);

export function filterEntries(entries, { q = "", theme = "", status = "", kind = "", from = "", to = "" } = {}) {
  const needle = q.trim().toLowerCase();
  return [...entries].sort(byDateDesc).filter((e) =>
    (!theme || (e.themes || []).includes(theme)) &&
    (!status || e.status === status) &&
    (!kind || e.kind === kind) &&
    (!from || e.date >= from) && (!to || e.date <= to) &&
    (!needle || entryText(e).toLowerCase().includes(needle)));
}

export function stats(s, day = today()) {
  const ym = monthKey(day);
  const month = entriesInMonth(s, ym);
  return {
    month: month.length,
    monthDone: month.filter((e) => e.status === "ferdig").length,
    monthDrafts: month.filter((e) => e.status === "utkast").length,
    total: daily(s).length,
    activeGoals: s.goals.filter((g) => g.status === "aktiv").length,
    shared: new Set(s.shares.map((x) => x.entryId)).size,
  };
}

// ───────── Eksport ─────────
const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export function entriesHtml(entries, heading, lang = getLang()) {
  const { themeLabel } = getMuhasabah(lang);
  if (!heading) heading = t("mu.exportHeading", null, lang);
  const body = [...entries].sort(byDateDesc).map((e) => `
  <article><h2>${esc(entryTitle(e))}</h2><p class="m">${esc(fmtDate(parseDay(e.date), undefined, lang))} · ${esc(kindLabel(e.kind, lang))} · ${esc(statusText(e.status, lang))}${(e.themes || []).length ? ` · ${esc(e.themes.map(themeLabel).join(", "))}` : ""}</p>
  ${entrySections(e, lang).map((s) => `<h3>${esc(s.section)}</h3>${s.items.map((i) => `${i.q ? `<p class="q">${esc(i.q)}</p>` : ""}<p>${esc(i.a).replace(/\n/g, "<br>")}</p>`).join("")}`).join("")}</article>`).join("\n");
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(heading)}</title>
<style>body{font-family:Georgia,serif;max-width:760px;margin:2rem auto;padding:0 1rem;color:#1d2b26;line-height:1.55}h1{color:#062C24}h2{color:#0d4434;border-top:1px solid #C9A45C;padding-top:1rem;margin-top:2rem}h3{color:#8a6a2c;font-size:1rem;margin-bottom:.2rem}.m{color:#6b5a3a;font-size:.9rem}.q{font-style:italic;margin-bottom:0}</style></head>
<body><h1>${esc(heading)}</h1><p class="m">${esc(t("mu.exportText", { date: fmtDate(new Date(), undefined, lang) }, lang))}</p>${body || `<p>${esc(t("mu.exportEmpty", null, lang))}</p>`}</body></html>`;
}
export const exportBundle = (s) => ({ entries: s.entries, goals: s.goals, shares: s.shares.map(({ entryId, mentorName, at }) => ({ entryId, mentorName, at })), consentAt: s.consentAt });
