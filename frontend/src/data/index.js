import { MODULE_META } from "./meta";
import { MODULE01 } from "./module01";
import { DISEASES_A } from "./diseasesA";
import { DISEASES_B } from "./diseasesB";
import { DISEASES_C } from "./diseasesC";

export const DISEASES = { ...DISEASES_A, ...DISEASES_B, ...DISEASES_C };
export const pad = (n) => String(n).padStart(2, "0");
export const label = (m) => (m.num === 1 ? m.name : `${m.name} – ${m.short}`);

// Faste overskrifter og merknader som bygger opp sykdomsmodulene (norsk original).
// Oversettelsene ligger i i18n/content/<språk>/structure.js med samme nøkler.
export const NB_STRUCTURE = {
  parts: {
    introduksjon: "Introduksjon og definisjon",
    "koran-og-hadith": "Hva sier Koranen og hadith?",
    arsaker: "Årsaker og røtter",
    kjennetegn: "Tegn og kjennetegn",
    selvrefleksjon: "Hvordan kan jeg kjenne det igjen hos meg selv?",
    konsekvenser: "Konsekvenser",
    sammenhenger: "Sammenheng med andre hjertesykdommer",
    utvikling: "Hvordan sykdommen kan utvikle seg",
    oppsummering: "Oppsummering og refleksjon",
    kilder: "Kilder og videre lesning",
  },
  cure: "Kur {n} – {t}",
  exercises: "Konkrete øvelser",
  plan: "Realistisk handlingsplan",
  selfNote: "Selvrefleksjon i islam skal føre til forbedring og håp, ikke til lammende tvil. En flyktig tanke eller en uønsket følelse er ikke det samme som en sykdom i hjertet. Profeten ﷺ sa at Allah har tilgitt hans ummah det sjelen hvisker, så lenge man ikke handler på det eller uttaler det (Sahih al-Bukhari 5269, Sahih Muslim 127). Dersom refleksjonen gir vedvarende angst, tvangspregede tanker eller sterk skyldfølelse, er det klokt å snakke med en kunnskapsrik og tillitsfull person – og ved behov med helsepersonell.",
  linksNote: "Sammenhengene beskriver mulige tendenser, ikke uunngåelige utviklingsforløp. Et menneske som kjenner på én av disse sykdommene, vil ikke nødvendigvis utvikle de andre.",
  searchModule: "Modul {n}: {label}",
  searchOverview: "Moduloversikt",
  searchSub: "Modul {n} · {label} · {kind} {i}",
  lesson: "Leksjon",
  part: "Del",
};

const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? m : v[k]));
const P = (slug, title, blocks, icon) => ({ slug, title, blocks, icon });

// Plasserer riktig svar på varierende posisjon, slik at svarmønsteret ikke er forutsigbart.
// Plasseringen avhenger bare av spørsmålets nummer, så den er lik på alle språk.
function spread(q, o, a, e, target) {
  const rest = o.filter((_, k) => k !== a);
  const opts = [...rest.slice(0, target), o[a], ...rest.slice(target)];
  return { q, o: opts, a: target, e };
}

function buildParts(d, S) {
  const T = S.parts;
  return [
    P("introduksjon", T.introduksjon, d.def, "BookOpen"),
    P("koran-og-hadith", T["koran-og-hadith"], d.texts, "ScrollText"),
    P("arsaker", T.arsaker, d.causes, "Sprout"),
    P("kjennetegn", T.kjennetegn, d.signs, "Search"),
    P("selvrefleksjon", T.selvrefleksjon, [...d.self, { r: d.selfQ }, { n: S.selfNote }], "HeartHandshake"),
    P("konsekvenser", T.konsekvenser, d.cons, "Scale"),
    P("sammenhenger", T.sammenhenger, [d.linksIntro, { d: "links" }, ...d.links.map((l) => ({ lk: l })), { n: S.linksNote }], "Network"),
    P("utvikling", T.utvikling, [{ d: "stages" }, ...d.dev], "TrendingUp"),
    ...d.cures.map((c, i) => P(`kur-${i + 1}`, fill(S.cure, { n: i + 1, t: c.t }), [...c.b, { l: c.ex, t: S.exercises }], "Leaf")),
    P("oppsummering", T.oppsummering, [...d.sum, { d: "cureMap" }, { r: d.sumQ }, { l: d.plan, t: S.plan }], "ClipboardCheck"),
    P("kilder", T.kilder, [{ src: true }], "Library"),
  ];
}

const flat = (b) => (typeof b === "string" ? b.replace(/^## /, "") : b.l ? b.l.join(" ") : b.r ? b.r.join(" ") : b.n || b.c || b.ex || (b.lk && b.lk.why) || "");

// Bygger hele modulsettet for ett språk. Kalles med norsk originaldata (under) og
// med flettede oversettelser fra i18n/content.js. Strukturen er identisk på alle språk.
export function buildDataset({ meta, module01, diseases, S }) {
  const modules = meta.map((m) => {
    const d = m.slug === "hjertet" ? module01 : diseases[m.slug];
    const parts = m.slug === "hjertet" ? d.lessons : buildParts(d, S);
    const cards = d.cards || d.cures.map((c, i) => ({ t: c.t, d: c.s, to: `kur-${i + 1}` }));
    return { ...m, ...d, parts, cards, quiz: d.quiz.map(([q, o, a, e], i) => spread(q, o, a, e, (i * 3 + m.num) % 4)) };
  });
  const getModule = (slug) => modules.find((m) => m.slug === slug);
  const diseaseModules = modules.filter((m) => m.slug !== "hjertet");
  const index = modules.flatMap((m) => [
    { to: `/moduler/${m.slug}`, title: fill(S.searchModule, { n: pad(m.num), label: label(m) }), sub: S.searchOverview, text: `${m.desc} ${m.intro}` },
    ...m.parts.map((p, i) => ({ to: `/moduler/${m.slug}/${p.slug}`, title: p.title, sub: fill(S.searchSub, { n: pad(m.num), label: label(m), kind: m.num === 1 ? S.lesson : S.part, i: i + 1 }), text: p.blocks.map(flat).join(" ") })),
  ]);
  const searchAll = (query) => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return index.map((it) => {
      const t = `${it.title} ${it.sub}`.toLowerCase(), x = it.text.toLowerCase();
      if (!words.every((w) => t.includes(w) || x.includes(w))) return null;
      const score = words.reduce((s, w) => s + (t.includes(w) ? 10 : 0), 0);
      const pos = x.indexOf(words[0]);
      const snip = pos >= 0 ? `…${it.text.slice(Math.max(0, pos - 60), pos + 120)}…` : `${it.text.slice(0, 160)}…`;
      return { ...it, score, snip };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 15);
  };
  return { MODULES: modules, getModule, DISEASE_MODULES: diseaseModules, searchAll, label, pad };
}

const NB = buildDataset({ meta: MODULE_META, module01: MODULE01, diseases: DISEASES, S: NB_STRUCTURE });
export const MODULES = NB.MODULES;
export const getModule = NB.getModule;
export const DISEASE_MODULES = NB.DISEASE_MODULES;
export const searchAll = NB.searchAll;

const edgeSet = new Set();
DISEASE_MODULES.forEach((m) => m.links.forEach((l) => edgeSet.add([m.slug, l.to].sort().join("|"))));
export const EDGES = [...edgeSet].map((s) => s.split("|"));
export const isLinked = (a, b) => EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function collectRefs(m) {
  const q = new Set(), h = new Set();
  m.parts.forEach((p) => p.blocks.forEach((b) => { if (b && b.q) q.add(b.q); if (b && b.h) h.add(b.h); }));
  return { q: [...q], h: [...h] };
}
