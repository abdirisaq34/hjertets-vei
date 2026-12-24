// Automatisert oversettelseskontroll: sammenligner norsk original med engelsk og
// somalisk. Rapporterer faktisk dekning (antall tekstfelt), ikke anslag.
// Brukes av i18n.test.js og av «yarn i18n:sjekk», som skriver docs/I18N-DEKNING.md.
import { UI } from "./ui";
import { NB_SOURCE, TRANSLATIONS } from "./content";
import { coverage, isIdentifier, ID_KEYS } from "./merge";

export const TARGETS = ["en", "so"];

// Tydelige norske ord og bokstaver. Brukes for å finne norsk tekst som er blitt
// liggende i engelsk eller somalisk versjon.
const NB_WORDS = /\b(og|ikke|deg|dine|ditt|eller|hjertet|hvordan|hvorfor|også|ingen|skal|kunne|gjennom|mellom|denne|dette|disse|refleksjon|samtykke|lagret|slagplan|leksjon|kunnskapstest|innlogget|velg|lukk|avbryt)\b|[æøåÆØÅ]/;
// Translitterasjoner og navn som legitimt kan inneholde slike tegn (ingen i dag).
const ALLOWED = [/Dawah Teamet?s?/];
// «og» er et vanlig somalisk ord («vet»), så det teller ikke som norsk i somalisk tekst.
const SO_FALSE = /\bog\b/g;
export const looksNorwegian = (s, lang) => typeof s === "string" && NB_WORDS.test(ALLOWED.reduce((x, r) => x.replace(r, ""), lang === "so" ? s.replace(SO_FALSE, "") : s));

const placeholders = (s) => (typeof s === "string" ? [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",") : Object.values(s || {}).map(placeholders).join("|"));
const numbersIn = (s) => (String(s).match(/\d+/g) || []).join(",");

// ───────── Grensesnitt ─────────
export function checkUI(lang) {
  const out = { total: 0, done: 0, missing: [], empty: [], extra: [], placeholder: [], norwegian: [] };
  Object.entries(UI.nb).forEach(([ns, keys]) => {
    const tr = (UI[lang] || {})[ns] || {};
    Object.entries(keys).forEach(([k, v]) => {
      const id = `${ns}.${k}`;
      out.total += 1;
      const x = tr[k];
      if (x === undefined) { out.missing.push(id); return; }
      if (x === "" || (Array.isArray(x) && x.some((y) => !y))) { out.empty.push(id); return; }
      if (Array.isArray(v) && (!Array.isArray(x) || x.length !== v.length)) { out.missing.push(`${id} (listelengde)`); return; }
      if (placeholders(v) !== placeholders(Array.isArray(x) ? x.join(" ") : x) && !Array.isArray(v)) out.placeholder.push(id);
      const flat = typeof x === "object" ? JSON.stringify(x) : x;
      if (looksNorwegian(flat, lang)) out.norwegian.push(id);
      out.done += 1;
    });
    Object.keys(tr).forEach((k) => { if (!(k in keys)) out.extra.push(`${ns}.${k}`); });
  });
  Object.keys(UI[lang] || {}).forEach((ns) => { if (!UI.nb[ns]) out.extra.push(`${ns}.*`); });
  return out;
}

// ───────── Innhold ─────────
// Finner endrede identifikatorer: en oversettelse skal aldri ha andre ID-verdier enn originalen.
function idChanges(nb, tr, path = "", out = []) {
  if (tr === undefined || tr === null) return out;
  if (Array.isArray(nb)) { if (Array.isArray(tr) && tr.length !== nb.length) out.push(`${path} (lengde ${tr.length} ≠ ${nb.length})`); nb.forEach((v, i) => idChanges(v, Array.isArray(tr) ? tr[i] : undefined, `${path}[${i}]`, out)); return out; }
  if (nb && typeof nb === "object") {
    Object.keys(nb).forEach((k) => {
      const p = path ? `${path}.${k}` : k;
      if ((ID_KEYS.has(k) || isIdentifier(k, nb[k])) && typeof nb[k] !== "object" && tr[k] !== undefined && tr[k] !== nb[k]) out.push(`${p}: «${tr[k]}» ≠ «${nb[k]}»`);
      else if (typeof nb[k] === "number" && tr[k] !== undefined && tr[k] !== nb[k]) out.push(`${p}: ${tr[k]} ≠ ${nb[k]}`);
      else idChanges(nb[k], tr[k], p, out);
    });
    Object.keys(tr).forEach((k) => { if (!(k in nb)) out.push(`${path ? `${path}.` : ""}${k} (ukjent felt)`); });
  }
  return out;
}

function norwegianIn(tr, path = "", out = [], lang) {
  if (typeof tr === "string") { if (looksNorwegian(tr, lang)) out.push(path); return out; }
  if (Array.isArray(tr)) tr.forEach((v, i) => norwegianIn(v, `${path}[${i}]`, out, lang));
  else if (tr && typeof tr === "object") Object.keys(tr).forEach((k) => { if (k !== "ar") norwegianIn(tr[k], path ? `${path}.${k}` : k, out, lang); });
  return out;
}

// Kildehenvisninger: kapittel-, vers- og hadithnummer må være identiske.
function sourceNumbers(lang) {
  const tr = TRANSLATIONS[lang] || {}, bad = [];
  Object.entries(NB_SOURCE.quran).forEach(([k, v]) => { const x = tr.quran && tr.quran[k]; if (x && x.ref && numbersIn(x.ref) !== numbersIn(v.ref)) bad.push(`quran.${k}.ref`); });
  Object.entries(NB_SOURCE.hadith).forEach(([k, v]) => { const x = tr.hadith && tr.hadith[k]; if (x && x.src && numbersIn(x.src) !== numbersIn(v.src)) bad.push(`hadith.${k}.src`); });
  return bad;
}

export function contentUnits() {
  // Én enhet per seksjon, og én per sykdomsmodul, slik at fremdriften kan følges modul for modul.
  const units = [];
  Object.keys(NB_SOURCE).forEach((s) => {
    if (s === "diseases") Object.keys(NB_SOURCE.diseases).forEach((slug) => units.push({ id: `diseases.${slug}`, nb: NB_SOURCE.diseases[slug], get: (L) => L.diseases && L.diseases[slug] }));
    else units.push({ id: s, nb: NB_SOURCE[s], get: (L) => L[s] });
  });
  return units;
}

export function checkContent(lang) {
  const L = TRANSLATIONS[lang] || {};
  const units = contentUnits().map((u) => {
    const tr = u.get(L);
    const c = coverage(u.nb, tr);
    return { id: u.id, total: c.total, done: c.done, missing: c.missing, ids: idChanges(u.nb, tr, u.id), norwegian: norwegianIn(tr, u.id, [], lang) };
  });
  return { units, sources: sourceNumbers(lang) };
}

// Quizer: spørsmål og svaralternativer per modul.
export function quizCoverage(lang) {
  const L = TRANSLATIONS[lang] || {};
  const rows = [];
  const add = (slug, nbQuiz, trQuiz) => {
    let q = 0, o = 0, e = 0, oq = 0;
    nbQuiz.forEach(([nq, no], i) => {
      const t = trQuiz && trQuiz[i];
      if (t && t[0]) q += 1;
      oq += no.length;
      if (t && Array.isArray(t[1])) o += t[1].filter(Boolean).length;
      if (t && t[3]) e += 1;
    });
    rows.push({ slug, questions: nbQuiz.length, q, options: oq, o, e });
  };
  add("hjertet", NB_SOURCE.module01.quiz, L.module01 && L.module01.quiz);
  Object.entries(NB_SOURCE.diseases).forEach(([slug, d]) => add(slug, d.quiz, L.diseases && L.diseases[slug] && L.diseases[slug].quiz));
  return rows;
}

const pct = (d, t) => (t ? `${((d / t) * 100).toFixed(1)} %` : "–");

export function report() {
  const lines = ["# Oversettelsesdekning (automatisk generert)", "", "Generert av `yarn i18n:sjekk` (src/i18n/check.js). Tallene er antall tekstfelt i den norske originalen som har en ikke-tom oversettelse. Teknisk dekning er **ikke** det samme som språklig eller islamsk kvalitetssikring.", ""];
  const summary = { };
  lines.push("| Område | Tekstfelt (nb) | Engelsk | Somalisk |", "|---|---|---|---|");
  const ui = Object.fromEntries(TARGETS.map((l) => [l, checkUI(l)]));
  lines.push(`| Brukergrensesnitt | ${ui.en.total} | ${ui.en.done} (${pct(ui.en.done, ui.en.total)}) | ${ui.so.done} (${pct(ui.so.done, ui.so.total)}) |`);
  const ct = Object.fromEntries(TARGETS.map((l) => [l, checkContent(l)]));
  ct.en.units.forEach((u, i) => { const s = ct.so.units[i]; lines.push(`| ${u.id} | ${u.total} | ${u.done} (${pct(u.done, u.total)}) | ${s.done} (${pct(s.done, s.total)}) |`); });
  TARGETS.forEach((l) => {
    const t = ui[l].total + ct[l].units.reduce((a, u) => a + u.total, 0);
    const d = ui[l].done + ct[l].units.reduce((a, u) => a + u.done, 0);
    summary[l] = { total: t, done: d };
  });
  lines.push(`| **Totalt** | **${summary.en.total}** | **${summary.en.done} (${pct(summary.en.done, summary.en.total)})** | **${summary.so.done} (${pct(summary.so.done, summary.so.total)})** |`, "");
  lines.push("## Quizer", "", "| Modul | Spørsmål | Svaralternativer | Engelsk (spm./alt./forkl.) | Somalisk (spm./alt./forkl.) |", "|---|---|---|---|---|");
  const qe = quizCoverage("en"), qs = quizCoverage("so");
  qe.forEach((r, i) => { const s = qs[i]; lines.push(`| ${r.slug} | ${r.questions} | ${r.options} | ${r.q}/${r.o}/${r.e} | ${s.q}/${s.o}/${s.e} |`); });
  lines.push("", "## Feil og avvik", "");
  TARGETS.forEach((l) => {
    const issues = [
      ...ui[l].empty.map((x) => `tom: ${x}`), ...ui[l].extra.map((x) => `ukjent nøkkel: ${x}`), ...ui[l].placeholder.map((x) => `variabler avviker: ${x}`),
      ...ui[l].norwegian.map((x) => `mulig norsk tekst: ui ${x}`),
      ...ct[l].units.flatMap((u) => [...u.ids.map((x) => `endret ID/struktur: ${x}`), ...u.norwegian.map((x) => `mulig norsk tekst: ${x}`)]),
      ...ct[l].sources.map((x) => `kildenummer avviker: ${x}`),
    ];
    lines.push(`### ${l}`, "", issues.length ? issues.slice(0, 200).map((x) => `- ${x}`).join("\n") + (issues.length > 200 ? `\n- … og ${issues.length - 200} til` : "") : "Ingen.", "");
  });
  return { text: lines.join("\n"), summary, ui, content: ct };
}
