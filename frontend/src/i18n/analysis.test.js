// Hjerteanalysen på alle språk: motoren er uendret, tallene er identiske, og alt
// motoren kan produsere (alle anbefalingskombinasjoner) er dekket av oversettelser.
import { QUESTIONS, CATS, analyze, buildPlan, patterns, reflections, recommendations, recommendedModules, UNSURE } from "../data/analysis";
import { NB_FIXED, NB_TEMPLATES } from "./analysis/catalog";
import { localizePlan, localizePatterns, localizeReflections, localizeRecommendations, localizeRecModules, questionText, answerLabel, levelShort, levelFull, levelText, subText, NB_ANALYSIS } from "./analysis";
import { missingTranslations, clearMissing } from "./core";
import { ANALYSIS_EN } from "./content/en/analysis";
import { ANALYSIS_SO } from "./content/so/analysis";

process.env.I18N_QUIET = "1";

// Deterministisk tilfeldighet slik at testen alltid dekker de samme kombinasjonene.
function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
function combos() {
  const out = [];
  const base = (v) => Object.fromEntries(QUESTIONS.map((q) => [q.id, v]));
  out.push(base(1), base(2), base(3), base(5), base(UNSURE));
  // Ett, to og tre prioriterte områder i alle rekkefølger for enkeltområder og et utvalg par/tripler.
  CATS.forEach((c) => { const a = base(1); QUESTIONS.filter((q) => q.cat === c).forEach((q) => { a[q.id] = 5; }); out.push(a); });
  CATS.forEach((c, i) => CATS.forEach((d, j) => { if (i === j) return; const a = base(1); QUESTIONS.forEach((q) => { if (q.cat === c) a[q.id] = 5; if (q.cat === d) a[q.id] = 4; }); out.push(a); }));
  const r = rng(42);
  for (let k = 0; k < 400; k++) {
    const a = {};
    QUESTIONS.forEach((q) => { const x = r(); a[q.id] = x < 0.06 ? UNSURE : 1 + Math.floor(r() * 5); });
    out.push(a);
  }
  return out;
}
const ALL = combos();

const collect = (obj, set = new Set()) => {
  if (typeof obj === "string") set.add(obj);
  else if (Array.isArray(obj)) obj.forEach((v) => collect(v, set));
  else if (obj && typeof obj === "object") Object.values(obj).forEach((v) => collect(v, set));
  return set;
};

test("katalogen er en ordrett kopi av motorens tekster (hver tekst forekommer i motorens utdata)", () => {
  const seen = new Set();
  ALL.forEach((a) => {
    const an = analyze(a, "2026-01-01");
    collect(buildPlan(an), seen); collect(patterns(an), seen); collect(reflections(an), seen); collect(recommendations(an), seen);
  });
  // Reservehandlinger brukes bare når en dag ellers ville gjentatt seg; de kontrolleres mot kildeteksten.
  const src = require("fs").readFileSync(require("path").join(__dirname, "../data/analysis.js"), "utf8");
  const notSeen = Object.entries(NB_FIXED).filter(([k, v]) => k !== "unsure" && !seen.has(v) && !(/^alt/.test(k) && src.includes(`"${v}"`))).map(([k]) => k);
  expect(notSeen).toEqual([]);
  expect(Object.entries(NB_FIXED).filter(([, v]) => !src.includes(v)).map(([k]) => k)).toEqual([]);
});

test("begge språk har alle nøkler i motorkatalogen", () => {
  [ANALYSIS_EN, ANALYSIS_SO].forEach((T) => {
    expect(Object.keys(NB_FIXED).filter((k) => !T.fixed[k])).toEqual([]);
    expect(Object.keys(NB_TEMPLATES).filter((k) => !T.templates[k])).toEqual([]);
    expect(Object.keys(NB_ANALYSIS.questions).filter((k) => !T.questions[k])).toEqual([]);
    expect(Object.keys(NB_ANALYSIS.subs).filter((k) => !(T.subs[k] && T.subs[k][0] && T.subs[k][1]))).toEqual([]);
    ["scale", "levels", "levelShort", "levelText"].forEach((f) => expect(T[f].length).toBe(NB_ANALYSIS[f].length));
    // Plassholdere i malene må være de samme som i originalen.
    Object.entries(NB_TEMPLATES).forEach(([k, v]) => {
      const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(",");
      expect([k, ph(T.templates[k])]).toEqual([k, ph(v)]);
    });
  });
});

test("norsk er uendret, og struktur og tall er identiske på alle språk", () => {
  ALL.slice(0, 120).forEach((a) => {
    const an = analyze(a, "2026-01-01");
    const plan = buildPlan(an);
    expect(localizePlan(plan, "nb")).toBe(plan);
    ["en", "so"].forEach((lang) => {
      const lp = localizePlan(plan, lang);
      if (!plan) { expect(lp).toBe(plan); return; }
      expect(lp.primary).toBe(plan.primary);
      expect(lp.secondary).toEqual(plan.secondary);
      expect(lp.days.map((d) => [d.id, d.n, !!d.review, d.read && d.read.to, (d.extra || []).map((e) => [e.area, e.to])]))
        .toEqual(plan.days.map((d) => [d.id, d.n, !!d.review, d.read && d.read.to, (d.extra || []).map((e) => [e.area, e.to])]));
      expect(lp.weeks.map((w) => w.days)).toEqual(plan.weeks.map((w) => w.days));
      const lpat = localizePatterns(patterns(an), lang);
      expect(lpat.map((p) => [p.kind, p.cats])).toEqual(patterns(an).map((p) => [p.kind, p.cats]));
      expect(localizeRecommendations(recommendations(an), lang).map((r) => [r.cat, r.to, !!r.minor])).toEqual(recommendations(an).map((r) => [r.cat, r.to, !!r.minor]));
      expect(localizeRecModules(recommendedModules(an), lang).map((r) => r.parts.map((p) => p.to))).toEqual(recommendedModules(an).map((r) => r.parts.map((p) => p.to)));
    });
  });
});

test("alle motorens egne tekster (uavhengig av modulinnhold) er oversatt i alle kombinasjoner", () => {
  const engineOnly = (m) => !m.includes(":") || /^analysis:(fixed|template|question|sub|scale|levels|levelShort|levelText|tooFew)/.test(m.split(":").slice(1).join(":"));
  ["en", "so"].forEach((lang) => {
    clearMissing();
    ALL.forEach((a) => {
      const an = analyze(a, "2026-01-01");
      localizePlan(buildPlan(an), lang); localizePatterns(patterns(an), lang); localizeReflections(reflections(an), lang);
      localizeRecommendations(recommendations(an), lang); localizeRecModules(recommendedModules(an), lang);
      an.results.forEach((r) => { levelShort(r.li, lang); if (r.li >= 0) { levelFull(r.li, lang); levelText(r.li, lang); } r.subs.forEach((s) => subText(s, lang)); });
    });
    QUESTIONS.forEach((q) => questionText(q, lang));
    [1, 2, 3, 4, 5, UNSURE].forEach((v) => answerLabel(v, lang));
    const miss = missingTranslations().filter((m) => m.startsWith(`${lang}:analysis:`));
    // Tekster fra motorens egne konstanter og maler skal aldri mangle.
    const engine = miss.filter((m) => /^.{2}:analysis:(fixed|template|question|sub|scale|levels|levelShort|levelText|tooFew)/.test(m));
    expect(engine).toEqual([]);
    // Fritekst fra motoren som ikke stammer fra modulinnholdet, skal heller ikke mangle.
    const fixedNb = new Set([...Object.values(NB_FIXED), ...Object.values(NB_ANALYSIS.questions), ...Object.values(NB_ANALYSIS.subs).flat(), ...NB_ANALYSIS.levelText].map((s) => s.slice(0, 80)));
    const engineText = miss.filter((m) => fixedNb.has(m.slice(`${lang}:analysis:`.length)));
    expect(engineText).toEqual([]);
    if (process.env.I18N_FULL === "1") expect(miss).toEqual([]);
    void engineOnly;
  });
});
