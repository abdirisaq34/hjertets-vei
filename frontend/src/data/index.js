import { MODULE_META } from "./meta";
import { MODULE01 } from "./module01";
import { DISEASES_A } from "./diseasesA";
import { DISEASES_B } from "./diseasesB";
import { DISEASES_C } from "./diseasesC";

const DISEASES = { ...DISEASES_A, ...DISEASES_B, ...DISEASES_C };
export const pad = (n) => String(n).padStart(2, "0");
export const label = (m) => (m.num === 1 ? m.name : `${m.name} – ${m.short}`);

const SELF_NOTE = "Selvrefleksjon i islam skal føre til forbedring og håp, ikke til lammende tvil. En flyktig tanke eller en uønsket følelse er ikke det samme som en sykdom i hjertet. Profeten ﷺ sa at Allah har tilgitt hans ummah det sjelen hvisker, så lenge man ikke handler på det eller uttaler det (Sahih al-Bukhari 5269, Sahih Muslim 127). Dersom refleksjonen gir vedvarende angst, tvangspregede tanker eller sterk skyldfølelse, er det klokt å snakke med en kunnskapsrik og tillitsfull person – og ved behov med helsepersonell.";

const P = (slug, title, blocks, icon) => ({ slug, title, blocks, icon });

// Plasserer riktig svar på varierende posisjon, slik at svarmønsteret ikke er forutsigbart.
function spread(q, o, a, e, target) {
  const rest = o.filter((_, k) => k !== a);
  const opts = [...rest.slice(0, target), o[a], ...rest.slice(target)];
  return { q, o: opts, a: target, e };
}

function buildParts(d) {
  return [
    P("introduksjon", "Introduksjon og definisjon", d.def, "BookOpen"),
    P("koran-og-hadith", "Hva sier Koranen og hadith?", d.texts, "ScrollText"),
    P("arsaker", "Årsaker og røtter", d.causes, "Sprout"),
    P("kjennetegn", "Tegn og kjennetegn", d.signs, "Search"),
    P("selvrefleksjon", "Hvordan kan jeg kjenne det igjen hos meg selv?", [...d.self, { r: d.selfQ }, { n: SELF_NOTE }], "HeartHandshake"),
    P("konsekvenser", "Konsekvenser", d.cons, "Scale"),
    P("sammenhenger", "Sammenheng med andre hjertesykdommer", [d.linksIntro, { d: "links" }, ...d.links.map((l) => ({ lk: l })), { n: "Sammenhengene beskriver mulige tendenser, ikke uunngåelige utviklingsforløp. Et menneske som kjenner på én av disse sykdommene, vil ikke nødvendigvis utvikle de andre." }], "Network"),
    P("utvikling", "Hvordan sykdommen kan utvikle seg", [{ d: "stages" }, ...d.dev], "TrendingUp"),
    ...d.cures.map((c, i) => P(`kur-${i + 1}`, `Kur ${i + 1} – ${c.t}`, [...c.b, { l: c.ex, t: "Konkrete øvelser" }], "Leaf")),
    P("oppsummering", "Oppsummering og refleksjon", [...d.sum, { d: "cureMap" }, { r: d.sumQ }, { l: d.plan, t: "Realistisk handlingsplan" }], "ClipboardCheck"),
    P("kilder", "Kilder og videre lesning", [{ src: true }], "Library"),
  ];
}

export const MODULES = MODULE_META.map((m) => {
  const d = m.slug === "hjertet" ? MODULE01 : DISEASES[m.slug];
  const parts = m.slug === "hjertet" ? d.lessons : buildParts(d);
  const cards = d.cards || d.cures.map((c, i) => ({ t: c.t, d: c.s, to: `kur-${i + 1}` }));
  return { ...m, ...d, parts, cards, quiz: d.quiz.map(([q, o, a, e], i) => spread(q, o, a, e, (i * 3 + m.num) % 4)) };
});

export const getModule = (slug) => MODULES.find((m) => m.slug === slug);
export const DISEASE_MODULES = MODULES.filter((m) => m.slug !== "hjertet");

const edgeSet = new Set();
DISEASE_MODULES.forEach((m) => m.links.forEach((l) => edgeSet.add([m.slug, l.to].sort().join("|"))));
export const EDGES = [...edgeSet].map((s) => s.split("|"));
export const isLinked = (a, b) => EDGES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export function collectRefs(m) {
  const q = new Set(), h = new Set();
  m.parts.forEach((p) => p.blocks.forEach((b) => { if (b && b.q) q.add(b.q); if (b && b.h) h.add(b.h); }));
  return { q: [...q], h: [...h] };
}

const flat = (b) => (typeof b === "string" ? b.replace(/^## /, "") : b.l ? b.l.join(" ") : b.r ? b.r.join(" ") : b.n || b.c || b.ex || (b.lk && b.lk.why) || "");

const INDEX = MODULES.flatMap((m) => [
  { to: `/moduler/${m.slug}`, title: `Modul ${pad(m.num)}: ${label(m)}`, sub: "Moduloversikt", text: `${m.desc} ${m.intro}` },
  ...m.parts.map((p, i) => ({ to: `/moduler/${m.slug}/${p.slug}`, title: p.title, sub: `Modul ${pad(m.num)} · ${label(m)} · ${m.num === 1 ? "Leksjon" : "Del"} ${i + 1}`, text: p.blocks.map(flat).join(" ") })),
]);

export function searchAll(query) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return INDEX.map((it) => {
    const t = `${it.title} ${it.sub}`.toLowerCase(), x = it.text.toLowerCase();
    if (!words.every((w) => t.includes(w) || x.includes(w))) return null;
    const score = words.reduce((s, w) => s + (t.includes(w) ? 10 : 0), 0);
    const pos = x.indexOf(words[0]);
    const snip = pos >= 0 ? `…${it.text.slice(Math.max(0, pos - 60), pos + 120)}…` : `${it.text.slice(0, 160)}…`;
    return { ...it, score, snip };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 15);
}
