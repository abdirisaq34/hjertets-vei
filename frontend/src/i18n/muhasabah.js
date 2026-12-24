// Muhāsabah-innholdet på valgt språk. Norsk original: data/muhasabah.js (uendret).
// ID-er, nøkler, lenker, vers-ID-er og arabisk tekst hentes alltid fra originalen, så
// lagrede refleksjoner (som bare inneholder ID-er og brukerens egen tekst) er like på
// alle språk. Brukerens egen tekst oversettes aldri.
import * as NB from "../data/muhasabah";
import { getContent } from "./content";
import { mergeLocalized } from "./merge";
import { getLang, DEFAULT_LANG, t } from "./core";
import { useLang } from "./index";
import { MUHASABAH_EN } from "./content/en/muhasabah";
import { MUHASABAH_SO } from "./content/so/muhasabah";

const TR = { en: MUHASABAH_EN, so: MUHASABAH_SO };
// Felt som aldri oversettes i Muhāsabah-innholdet («q» og «h» er tekst her, ikke kilde-ID-er).
export const MU_IDS = new Set(["key", "id", "icon", "verse", "to", "ar", "slug", "img", "name"]);
export const MU_FIELDS = ["Q59_18", "HERO", "INTRO", "HEALTHY", "SHORT_QUESTIONS", "NAFS_STEPS", "NAFS_CARDS", "AREAS", "THEMES", "WEEKLY_QUESTIONS", "GOAL_CADENCE", "GOAL_STATUS", "GOAL_TIPS", "REMINDERS"];

const firstSentences = (s, n = 2) => (String(s || "").match(/[^.!?]+[.!?]+/g) || [s]).slice(0, n).join(" ").trim();

function build(lang) {
  const content = getContent(lang);
  const tr = TR[lang] || {};
  const o = {};
  MU_FIELDS.forEach((k) => { o[k] = lang === DEFAULT_LANG ? NB[k] : mergeLocalized(NB[k], tr[k], lang, `muhasabah.${k}`, MU_IDS); });
  // Sykdomskortene bygges fra modulinnholdet på valgt språk, akkurat som i originalen.
  o.DISEASE_CARDS = lang === DEFAULT_LANG ? NB.DISEASE_CARDS : content.DISEASE_MODULES.map((m) => ({
    slug: m.slug,
    name: m.name,
    ar: m.ar,
    short: m.short,
    img: m.img,
    text: firstSentences(m.intro, 2),
    questions: (m.selfQ || []).slice(0, 3),
    cures: (m.cures || []).map((c, i) => ({ label: t("mu.cureLabel", { n: i + 1, t: c.t }, lang), to: `/moduler/${m.slug}/kur-${i + 1}` })),
    to: `/moduler/${m.slug}`,
  }));
  o.AREA_KEYS = NB.AREA_KEYS;
  o.getArea = (key) => o.AREAS.find((a) => a.key === key);
  o.themeLabel = (id) => (o.THEMES.find((x) => x.id === id) || {}).label || id;
  o.getDiseaseCard = (slug) => o.DISEASE_CARDS.find((d) => d.slug === slug);
  o.verse = (k) => (k === "q59_18" ? o.Q59_18 : content.QURAN[k]);
  o.lang = lang;
  return o;
}

const cache = {};
export const getMuhasabah = (lang = getLang()) => (cache[lang] || (cache[lang] = build(lang)));
// Hook: Muhāsabah-innholdet på valgt språk (oppdateres ved språkbytte).
export const useMuhasabahContent = () => getMuhasabah(useLang());
