// Undervisningsinnhold per språk. Norsk original fra data/, oversettelser fra
// i18n/content/<språk>/ som speiler originalstrukturen. Strukturen, ID-er,
// riktige svar og kildehenvisningenes nøkler kommer alltid fra originalen.
import { MODULE_META } from "../data/meta";
import { MODULE01 } from "../data/module01";
import { DISEASES, NB_STRUCTURE, buildDataset, collectRefs, EDGES, isLinked, MODULES, getModule, DISEASE_MODULES, searchAll, label, pad } from "../data";
import { QURAN, HADITH } from "../data/sources";
import { BOOKS, BOOK_LIST } from "../data/books";
import { mergeLocalized } from "./merge";
import { CONTENT_EN } from "./content/en";
import { CONTENT_SO } from "./content/so";

export const TRANSLATIONS = { en: CONTENT_EN, so: CONTENT_SO };

const NB_SET = {
  MODULES, getModule, DISEASE_MODULES, searchAll, label, pad, // samme objekter som data/index.js
  QURAN, HADITH, BOOKS, BOOK_LIST, collectRefs, EDGES, isLinked, lang: "nb",
};

// Norsk original, sortert etter de språkuavhengige nøklene, i samme form som oversettelsene.
export const NB_SOURCE = {
  meta: Object.fromEntries(MODULE_META.map((m) => [m.slug, { name: m.name, short: m.short, desc: m.desc }])),
  module01: MODULE01,
  diseases: DISEASES,
  quran: Object.fromEntries(Object.entries(QURAN).map(([k, v]) => [k, { no: v.no, ref: v.ref }])),
  hadith: Object.fromEntries(Object.entries(HADITH).map(([k, v]) => [k, { no: v.no, by: v.by, src: v.src, grade: v.grade }])),
  books: Object.fromEntries(Object.entries(BOOKS).map(([k, v]) => [k, { title: v.title, author: v.author, desc: v.desc }])),
  structure: NB_STRUCTURE,
};

export function localizeSection(lang, name) {
  const tr = TRANSLATIONS[lang] || {};
  return mergeLocalized(NB_SOURCE[name], tr[name], lang, name);
}

function build(lang) {
  const L = (name) => localizeSection(lang, name);
  const meta = L("meta"), quran = L("quran"), hadith = L("hadith"), books = L("books");
  const dataset = buildDataset({
    meta: MODULE_META.map((m) => ({ ...m, ...meta[m.slug] })),
    module01: L("module01"),
    diseases: L("diseases"),
    S: L("structure"),
  });
  return {
    ...dataset,
    QURAN: Object.fromEntries(Object.entries(QURAN).map(([k, v]) => [k, { ...v, ...quran[k] }])),
    HADITH: Object.fromEntries(Object.entries(HADITH).map(([k, v]) => [k, { ...v, ...hadith[k] }])),
    BOOKS: Object.fromEntries(Object.entries(BOOKS).map(([k, v]) => [k, { ...v, ...books[k] }])),
    BOOK_LIST: BOOK_LIST.map((b) => ({ ...b, ...books[b.key] })),
    collectRefs, EDGES, isLinked, lang,
  };
}

const cache = { nb: NB_SET };
export function getContent(lang) {
  if (!cache[lang]) cache[lang] = build(lang);
  return cache[lang];
}
