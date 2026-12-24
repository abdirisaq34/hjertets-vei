// Språkkjerne for Hjerteakademiet (nb, en, so).
// Ingen eksterne avhengigheter: et lite lager for valgt språk, oppslag av
// grensesnittekster med {variabler} og flertall, og formatering via Intl.
// Norsk bokmål er originalspråket og fallback. Manglende oversettelser
// registreres alltid, og meldes som feil i utvikling og test – de skjules
// aldri stille.
import { UI } from "./ui";

export const LANGS = [
  { code: "nb", label: "Norsk", flag: "🇳🇴", locale: "nb-NO", dir: "ltr" },
  { code: "en", label: "English", flag: "🇬🇧", locale: "en-GB", dir: "ltr" },
  { code: "so", label: "Soomaali", flag: "🇸🇴", locale: "so-SO", dir: "ltr" },
];
export const DEFAULT_LANG = "nb";
export const LANG_KEY = "hjerteakademi:sprak:v1";
const CODES = LANGS.map((l) => l.code);
export const isLang = (c) => CODES.includes(c);
export const langInfo = (c) => LANGS.find((l) => l.code === c) || LANGS[0];

const strict = typeof process !== "undefined" && process.env && process.env.NODE_ENV !== "production";

// ───────── Registrering av manglende oversettelser ─────────
const missing = new Set();
export function reportMissing(lang, what) {
  const k = `${lang}:${what}`;
  if (missing.has(k)) return;
  missing.add(k);
  if (strict && !(typeof process !== "undefined" && process.env.I18N_QUIET)) {
    // eslint-disable-next-line no-console
    console.error(`[i18n] Mangler oversettelse (${lang}): ${what}`);
  }
}
export const missingTranslations = () => [...missing];
export const clearMissing = () => missing.clear();

// ───────── Valgt språk (lagres lokalt, aldri i brukerdata) ─────────
function initial() {
  try {
    const v = window.localStorage.getItem(LANG_KEY);
    if (isLang(v)) return v;
  } catch { /* ingen lagring tilgjengelig */ }
  return DEFAULT_LANG; // eksisterende brukere uten preferanse får norsk
}
let current = typeof window === "undefined" ? DEFAULT_LANG : initial();
const listeners = new Set();
export const getLang = () => current;
export function setLang(code) {
  if (!isLang(code) || code === current) return;
  current = code;
  try { window.localStorage.setItem(LANG_KEY, code); } catch { /* ignorer */ }
  applyDocument();
  listeners.forEach((fn) => fn());
}
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function applyDocument() {
  if (typeof document === "undefined") return;
  const info = langInfo(current);
  document.documentElement.lang = info.code;
  document.documentElement.dir = info.dir;
  const title = lookup(current, "meta.title");
  if (title) document.title = title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", lookup(current, "meta.description") || "");
}

// ───────── Oppslag ─────────
function lookup(lang, key) {
  const dot = key.indexOf(".");
  const ns = UI[lang] && UI[lang][key.slice(0, dot)];
  return ns ? ns[key.slice(dot + 1)] : undefined;
}

const plural = (lang, n) => {
  try { return new Intl.PluralRules(langInfo(lang).locale).select(n); } catch { return n === 1 ? "one" : "other"; }
};

export function format(str, vars, lang = current) {
  if (str == null) return "";
  if (typeof str === "object" && !Array.isArray(str)) {
    const n = vars && typeof vars.n === "number" ? vars.n : 0;
    str = str[n === 0 && str.zero != null ? "zero" : plural(lang, n)] ?? str.other;
  }
  if (!vars || typeof str !== "string") return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] == null ? m : String(vars[k])));
}

// t("ns.key", { var }) – grensesnittekst på valgt (eller oppgitt) språk.
export function t(key, vars, lang = current) {
  let v = lookup(lang, key);
  if (v === undefined || v === "") {
    if (lang !== DEFAULT_LANG) reportMissing(lang, `ui:${key}`);
    v = lookup(DEFAULT_LANG, key);
    if (v === undefined) { reportMissing(DEFAULT_LANG, `ui:${key}`); return key; }
  }
  return format(v, vars, lang);
}
// Lister (for eksempel faste svarskalaer) returneres uendret.
export const tl = (key, lang = current) => { const v = lookup(lang, key); if (v === undefined) { if (lang !== DEFAULT_LANG) reportMissing(lang, `ui:${key}`); return lookup(DEFAULT_LANG, key); } return v; };

// Feilmeldinger lagres som nøkkel (eller { key, vars }) og oversettes ved visning.
export const errText = (err, lang = current) => (err == null ? "" : typeof err === "string" ? t(err, null, lang) : t(err.key, err.vars, lang));

// ───────── Formatering ─────────
const loc = (lang) => langInfo(lang).locale;
export function fmtDate(d, opts = { day: "numeric", month: "long", year: "numeric" }, lang = current) {
  if (!d) return "";
  const date = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(date.getTime())) return "";
  try { return new Intl.DateTimeFormat(loc(lang), opts).format(date); } catch { return new Intl.DateTimeFormat("nb-NO", opts).format(date); }
}
export function fmtNum(n, opts, lang = current) {
  if (n == null || Number.isNaN(n)) return "–";
  try { return new Intl.NumberFormat(loc(lang), opts).format(n); } catch { return String(n); }
}
// Snitt med én desimal (samme avrunding på alle språk; bare skilletegnet varierer).
export const fmtMean1 = (m, lang = current) => (m == null ? "–" : fmtNum(Number(m.toFixed(1)), { minimumFractionDigits: 1, maximumFractionDigits: 1 }, lang));
export const listJoin = (items, lang = current) => {
  try { return new Intl.ListFormat(loc(lang), { style: "long", type: "conjunction" }).format(items); } catch { return items.join(", "); }
};
