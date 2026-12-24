// Språklag rundt hjerteanalysens motor. Motoren (data/analysis.js) er låst og
// beregner alltid på norsk grunnlag. Her oversettes bare resultatet – etter
// beregningen – slik at tall, nivåer, prioriteringer og planens dager er
// identiske på alle språk. Lagrede data inneholder aldri oversatt tekst.
import { useMemo } from "react";
import { QUESTIONS, SCALE, SUBS, LEVELS, LEVEL_TEXT, UNSURE } from "../../data/analysis";
import { MODULES as NB_MODULES, getModule as nbModule } from "../../data";
import { getContent } from "../content";
import { pairStrings } from "../merge";
import { getLang, reportMissing, format, DEFAULT_LANG } from "../core";
import { useLang } from "../index";
import { NB_FIXED, NB_TEMPLATES } from "./catalog";
import { ANALYSIS_EN } from "../content/en/analysis";
import { ANALYSIS_SO } from "../content/so/analysis";

const TR = { en: ANALYSIS_EN, so: ANALYSIS_SO };
const NB_LEVEL_SHORT = LEVELS.map((l) => l[1].replace(" selvrapportert utfordring", ""));

// Norsk motor-tekst for hvert stabilt felt (samme nøkler som oversettelsene).
export const NB_ANALYSIS = {
  scale: SCALE,
  levels: LEVELS.map((l) => l[1]),
  levelShort: NB_LEVEL_SHORT,
  levelText: LEVEL_TEXT,
  questions: Object.fromEntries(QUESTIONS.map((q) => [q.id, q.t])),
  subs: Object.fromEntries(Object.entries(SUBS).map(([k, v]) => [k, [v[0], v[1]]])),
  fixed: NB_FIXED,
  templates: NB_TEMPLATES,
};

const stripNb = (s) => s.replace(/^(Uke|Dag) [\d–-]+( og \d+)?:\s*/, "");
// Tilsvarende fjerning av «Uke 1:»-prefiks i oversatte handlingsplaner.
const stripTr = (s) => s.replace(/^(Week|Weeks|Day|Days|Toddobaadka|Toddobaadyada|Usbuuca|Maalinta|Maalmaha) [\d–-]+( (and|iyo) \d+)?:\s*/i, "");

const cache = {};
// Ordbok norsk → valgt språk for alt motoren kan produsere.
function dictFor(lang) {
  if (cache[lang]) return cache[lang];
  const tr = TR[lang] || {};
  const map = new Map();
  const content = getContent(lang);
  // 1) Undervisningsinnholdet (navn, kurer, øvelser, spørsmål, deltitler, sammenhenger).
  NB_MODULES.forEach((m) => {
    const lm = content.getModule(m.slug);
    pairStrings(m, lm, map);
    (m.plan || []).forEach((p, i) => { const lp = lm.plan && lm.plan[i]; if (typeof lp === "string" && lp !== p) map.set(stripNb(p), stripTr(lp)); });
  });
  // 2) Motorens faste tekster og eksporterte konstanter.
  const pair = (nb, t) => { if (typeof nb === "string" && typeof t === "string" && t) map.set(nb, t); };
  Object.entries(NB_ANALYSIS.fixed).forEach(([k, v]) => pair(v, tr.fixed && tr.fixed[k]));
  Object.entries(NB_ANALYSIS.questions).forEach(([k, v]) => pair(v, tr.questions && tr.questions[k]));
  Object.entries(NB_ANALYSIS.subs).forEach(([k, v]) => { const t = tr.subs && tr.subs[k]; if (t) { pair(v[0], t[0]); pair(v[1], t[1]); } });
  ["scale", "levels", "levelText", "levelShort"].forEach((f) => NB_ANALYSIS[f].forEach((v, i) => pair(v, tr[f] && tr[f][i])));
  // 3) Maler fylt ut for hver modul (navn og kurer på begge språk).
  const T = tr.templates || {};
  NB_MODULES.filter((m) => m.cures).forEach((m) => {
    const lm = content.getModule(m.slug);
    const fill = (k, f) => { if (T[k]) pair(format(NB_TEMPLATES[k], f(m)), format(T[k], f(lm))); };
    fill("d1", (x) => ({ name: x.name }));
    fill("secRead", (x) => ({ name: x.name, c1: x.cures[0].t }));
    [0, 1, 2].forEach((i) => {
      if (T.cureTitle) pair(format(NB_TEMPLATES.cureTitle, { n: i + 1, t: m.cures[i].t }), format(T.cureTitle, { n: i + 1, t: lm.cures[i].t }));
      if (T.recCure) pair(format(NB_TEMPLATES.recCure, { i: i + 1, t: m.cures[i].t }), format(T.recCure, { i: i + 1, t: lm.cures[i].t }));
    });
  });
  cache[lang] = map;
  return map;
}

// Oversetter én tekst fra motoren. Norsk returneres uendret.
export function tx(s, lang = getLang()) {
  if (lang === DEFAULT_LANG || s == null || s === "") return s;
  const v = dictFor(lang).get(s);
  if (v !== undefined) return v;
  reportMissing(lang, `analysis:${String(s).slice(0, 80)}`);
  return s;
}

const T = (k, vars, lang) => {
  const t = (TR[lang] && TR[lang].templates && TR[lang].templates[k]) || null;
  if (!t && lang !== DEFAULT_LANG) reportMissing(lang, `analysis:template:${k}`);
  return format(t || NB_TEMPLATES[k], vars, lang);
};
const F = (k, lang) => {
  if (lang === DEFAULT_LANG) return NB_FIXED[k];
  const t = TR[lang] && TR[lang].fixed && TR[lang].fixed[k];
  if (!t) reportMissing(lang, `analysis:fixed:${k}`);
  return t || NB_FIXED[k];
};
const mod = (slug, lang) => getContent(lang).getModule(slug);
const field = (f, i, lang) => {
  const v = lang !== DEFAULT_LANG && TR[lang] && TR[lang][f] && TR[lang][f][i];
  if (!v && lang !== DEFAULT_LANG) reportMissing(lang, `analysis:${f}[${i}]`);
  return v || NB_ANALYSIS[f][i];
};

// ───────── Enkle oppslag ─────────
export const questionText = (q, lang = getLang()) => {
  if (lang === DEFAULT_LANG) return q.t;
  const v = TR[lang] && TR[lang].questions && TR[lang].questions[q.id];
  if (!v) reportMissing(lang, `analysis:question:${q.id}`);
  return v || q.t;
};
export const scaleLabel = (i, lang = getLang()) => field("scale", i, lang);
export const answerLabel = (v, lang = getLang()) => (v === UNSURE ? F("unsure", lang) : scaleLabel(v - 1, lang));
export const levelFull = (li, lang = getLang()) => (li >= 0 ? field("levels", li, lang) : "");
export const levelShort = (li, lang = getLang()) => (li >= 0 ? field("levelShort", li, lang) : (TR[lang] && TR[lang].tooFew) || (lang === DEFAULT_LANG ? "For få svar" : (reportMissing(lang, "analysis:tooFew"), "For få svar")));
export const levelText = (li, lang = getLang()) => field("levelText", li, lang);
export const subText = (s, lang = getLang()) => {
  const nb = SUBS[s];
  if (lang === DEFAULT_LANG) return [nb[0], nb[1]];
  const v = TR[lang] && TR[lang].subs && TR[lang].subs[s];
  if (!v) reportMissing(lang, `analysis:sub:${s}`);
  return v || [nb[0], nb[1]];
};

const listAnd = (arr, lang) => (arr.length > 1 ? `${arr.slice(0, -1).join(", ")}${T("and", null, lang)}${arr[arr.length - 1]}` : arr[0]);

// ───────── Strukturer fra motoren ─────────
export function localizePlan(plan, lang = getLang()) {
  if (!plan || lang === DEFAULT_LANG) return plan;
  const m = mod(plan.primary, lang);
  const sec = plan.secondary.map((s) => mod(s, lang));
  const areas = [m, ...sec].map((x) => x.name);
  const goal2 = T("w2_goal", { c1: m.cures[0].t }, lang) + (sec[0] ? T("w2_goalSec", { name: sec[0].name }, lang) : "");
  const W = [
    { tab: F("w1_tab", lang), t: F("w1_t", lang), goal: T("w1_goal", { name: m.name }, lang), desc: T("w1_desc", { name: m.name }, lang) },
    { tab: F("w2_tab", lang), t: F("w2_t", lang), goal: goal2, desc: T("w2_desc", { areas: listAnd(areas, lang) }, lang) },
    { tab: F("w3_tab", lang), t: F("w3_t", lang), goal: T("w3_goal", { c2: m.cures[1].t, c3: m.cures[2].t }, lang), desc: F("w3_desc", lang) },
    { tab: F("w4_tab", lang), t: F("w4_t", lang), goal: F("w4_goal", lang), desc: F("w4_desc", lang) },
  ];
  const weeks = plan.weeks.map((w, i) => ({ ...w, ...W[i] }));
  const days = plan.days.map((d) => ({
    ...d,
    title: tx(d.title, lang),
    action: tx(d.action, lang),
    reflect: tx(d.reflect, lang),
    read: d.read ? { ...d.read, label: tx(d.read.label, lang) } : d.read,
    extra: d.extra ? d.extra.map((e) => ({ ...e, text: tx(e.text, lang) })) : d.extra,
  }));
  return { ...plan, weeks, days };
}

export function localizePatterns(list, lang = getLang()) {
  if (lang === DEFAULT_LANG) return list;
  return list.map((p) => {
    if (p.kind === "link") return { ...p, t: T("linkTitle", { a: mod(p.cats[0], lang).name, b: mod(p.cats[1], lang).name }, lang), d: tx(p.d, lang) };
    if (p.kind === "single") return { ...p, t: F("single_t", lang), d: T("single_d", { name: mod(p.cats[0], lang).name }, lang) };
    return { ...p, t: tx(p.t, lang), d: tx(p.d, lang) };
  });
}

export function localizeReflections(list, lang = getLang()) {
  if (lang === DEFAULT_LANG) return list;
  return list.map((r) => ({ ...r, quote: r.quote ? tx(r.quote, lang) : r.quote, prompt: tx(r.prompt, lang) }));
}

export function localizeRecommendations(list, lang = getLang()) {
  if (lang === DEFAULT_LANG) return list;
  return list.map((r) => ({ ...r, t: tx(r.t, lang), d: tx(r.d, lang) }));
}

export function localizeRecModules(list, lang = getLang()) {
  if (lang === DEFAULT_LANG) return list;
  return list.map((r) => ({ ...r, parts: r.parts.map((p) => ({ ...p, title: tx(p.title, lang) })) }));
}

// Hook for komponenter: gir oppslag på valgt språk og oppdateres ved språkbytte.
export function useAnalysisText() {
  const lang = useLang();
  return useMemo(() => ({
    lang,
    tx: (s) => tx(s, lang),
    questionText: (q) => questionText(q, lang),
    scaleLabel: (i) => scaleLabel(i, lang),
    answerLabel: (v) => answerLabel(v, lang),
    levelFull: (li) => levelFull(li, lang),
    levelShort: (li) => levelShort(li, lang),
    levelText: (li) => levelText(li, lang),
    subText: (s) => subText(s, lang),
    plan: (p) => localizePlan(p, lang),
    patterns: (l) => localizePatterns(l, lang),
    reflections: (l) => localizeReflections(l, lang),
    recommendations: (l) => localizeRecommendations(l, lang),
    recModules: (l) => localizeRecModules(l, lang),
  }), [lang]);
}

export { nbModule };
