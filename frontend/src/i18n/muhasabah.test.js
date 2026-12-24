// Muhāsabah på alle språk: alt innhold er oversatt, og ID-er, nøkler, lenker og
// vers-ID-er er identiske med originalen (lagrede refleksjoner virker på alle språk).
import * as NB from "../data/muhasabah";
import { getMuhasabah, MU_FIELDS, MU_IDS } from "./muhasabah";
import { coverage } from "./merge";
import { MUHASABAH_EN } from "./content/en/muhasabah";
import { MUHASABAH_SO } from "./content/so/muhasabah";
import { entrySections, entriesHtml, newEntry } from "../muhasabah/model";

process.env.I18N_QUIET = "1";
const ids = (o, out = []) => { if (Array.isArray(o)) o.forEach((v) => ids(v, out)); else if (o && typeof o === "object") Object.entries(o).forEach(([k, v]) => { if (MU_IDS.has(k) && typeof v === "string") out.push(`${k}=${v}`); else ids(v, out); }); return out; };

test.each([["en", MUHASABAH_EN], ["so", MUHASABAH_SO]])("Muhāsabah-innholdet er fullstendig oversatt (%s)", (lang, tr) => {
  MU_FIELDS.forEach((k) => {
    const c = coverage(NB[k], tr[k], k, undefined, MU_IDS);
    expect([k, c.missing]).toEqual([k, []]);
  });
  const L = getMuhasabah(lang);
  MU_FIELDS.forEach((k) => expect(ids(L[k])).toEqual(ids(NB[k])));
  expect(L.DISEASE_CARDS.map((d) => [d.slug, d.to, d.cures.map((c) => c.to)])).toEqual(NB.DISEASE_CARDS.map((d) => [d.slug, d.to, d.cures.map((c) => c.to)]));
  expect(L.verse("q59_18").ar).toBe(NB.Q59_18.ar);
});

test("brukerens tekst er uendret på alle språk, bare etikettene følger språket", () => {
  const e = { ...newEntry("kort", "2026-12-20"), answers: { kort: { takk: "Familien min" } }, title: "Min tittel" };
  const nb = entrySections(e, "nb"), en = entrySections(e, "en"), so = entrySections(e, "so");
  expect(nb[0].items[0].a).toBe("Familien min");
  expect(en[0].items[0].a).toBe("Familien min");
  expect(so[0].items[0].a).toBe("Familien min");
  expect(en[0].items[0].q).toBe("What am I grateful for today?");
  expect(entriesHtml([e], undefined, "en")).toContain('lang="en"');
  expect(entriesHtml([e], undefined, "en")).toContain("Min tittel");
});
