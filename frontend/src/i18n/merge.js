// Fletter en oversettelse inn i den norske originalstrukturen.
// Strukturen, identifikatorene og alle ikke-tekstlige verdier hentes ALLTID fra
// originalen (slugger, kilde-ID-er, riktige svar, tall, lenker, arabisk tekst),
// slik at et språkbytte aldri kan endre ID-er, riktige svar eller beregninger.
// Bare tekst hentes fra oversettelsen. Mangler en tekst, brukes norsk som trygg
// fallback, og mangelen registreres (se core.js).
import { reportMissing } from "./core";

// Felter som er identifikatorer eller lenker – aldri oversatt.
export const ID_KEYS = new Set(["slug", "icon", "to", "b", "q", "h", "id", "cat", "sub", "url", "img", "color", "ar", "key", "area", "kind", "tab_id"]);
// Diagram-ID-er brukes i feltet «d» i undervisningsblokkene.
const DIAGRAMS = new Set(["links", "stages", "cureMap", "nafs", "heart", "path", "tazkiyah", "levels"]);
const ARABIC_ONLY = /^[\s\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF.,:;«»()\-–]+$/;

export const isIdentifier = (key, nbValue, ids = ID_KEYS) =>
  ids.has(key) || (key === "d" && typeof nbValue === "string" && DIAGRAMS.has(nbValue)) ||
  (typeof nbValue === "string" && nbValue.trim() !== "" && ARABIC_ONLY.test(nbValue));

// `ids` kan erstatte standardsettet av identifikatorfelt for innhold med andre feltnavn (Muhāsabah).
export function mergeLocalized(nb, tr, lang, path = "", ids = ID_KEYS) {
  if (typeof nb === "string") {
    const key = path.slice(path.lastIndexOf(".") + 1);
    if (isIdentifier(key, nb, ids) || nb.trim() === "") return nb;
    if (typeof tr === "string" && tr.trim() !== "") return tr;
    reportMissing(lang, `innhold:${path}`);
    return nb;
  }
  if (Array.isArray(nb)) {
    if (tr !== undefined && (!Array.isArray(tr) || tr.length !== nb.length)) reportMissing(lang, `struktur:${path} (lengde ${Array.isArray(tr) ? tr.length : "–"} ≠ ${nb.length})`);
    return nb.map((v, i) => mergeLocalized(v, Array.isArray(tr) ? tr[i] : undefined, lang, `${path}[${i}]`, ids));
  }
  if (nb && typeof nb === "object") {
    const out = {};
    Object.keys(nb).forEach((k) => { out[k] = mergeLocalized(nb[k], tr && typeof tr === "object" ? tr[k] : undefined, lang, path ? `${path}.${k}` : k, ids); });
    return out;
  }
  return nb; // tall, sannhetsverdier, null: alltid fra originalen
}

// Teller tekstfelt i originalen og hvor mange som har oversettelse (for dekningsrapporten).
export function coverage(nb, tr, path = "", acc = { total: 0, done: 0, missing: [] }, ids = ID_KEYS) {
  if (typeof nb === "string") {
    const key = path.slice(path.lastIndexOf(".") + 1);
    if (isIdentifier(key, nb, ids) || nb.trim() === "") return acc;
    acc.total += 1;
    if (typeof tr === "string" && tr.trim() !== "") acc.done += 1; else acc.missing.push(path);
    return acc;
  }
  if (Array.isArray(nb)) { nb.forEach((v, i) => coverage(v, Array.isArray(tr) ? tr[i] : undefined, `${path}[${i}]`, acc, ids)); return acc; }
  if (nb && typeof nb === "object") Object.keys(nb).forEach((k) => coverage(nb[k], tr && typeof tr === "object" ? tr[k] : undefined, path ? `${path}.${k}` : k, acc, ids));
  return acc;
}

// Parvis ordbok norsk → oversatt for alle tekstfelt (brukes til motorens tekster).
export function pairStrings(nb, merged, map = new Map(), path = "") {
  if (typeof nb === "string") {
    const key = path.slice(path.lastIndexOf(".") + 1);
    if (!isIdentifier(key, nb) && typeof merged === "string" && !map.has(nb)) map.set(nb, merged);
    return map;
  }
  if (Array.isArray(nb)) { nb.forEach((v, i) => pairStrings(v, merged && merged[i], map, `${path}[${i}]`)); return map; }
  if (nb && typeof nb === "object") Object.keys(nb).forEach((k) => pairStrings(nb[k], merged && merged[k], map, path ? `${path}.${k}` : k));
  return map;
}
