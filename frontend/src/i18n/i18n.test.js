import fs from "fs";
import { report, checkUI, checkContent, TARGETS } from "./check";
import { getContent } from "./content";
import { MODULES, searchAll } from "../data";
import { t, format, fmtMean1, clearMissing, missingTranslations } from "./core";

process.env.I18N_QUIET = "1";

describe("språkarkitektur", () => {
  test("norsk innhold er uendret original", () => {
    expect(getContent("nb").MODULES).toBe(MODULES);
    expect(getContent("nb").searchAll("hjertet").length).toBe(searchAll("hjertet").length);
  });

  test("alle språk har identisk struktur, ID-er og riktige svar", () => {
    TARGETS.forEach((lang) => {
      const c = getContent(lang);
      expect(c.MODULES.map((m) => m.slug)).toEqual(MODULES.map((m) => m.slug));
      c.MODULES.forEach((m, i) => {
        const nb = MODULES[i];
        expect(m.parts.map((p) => p.slug)).toEqual(nb.parts.map((p) => p.slug));
        expect(m.parts.map((p) => p.blocks.length)).toEqual(nb.parts.map((p) => p.blocks.length));
        expect(m.quiz.map((q) => [q.a, q.o.length])).toEqual(nb.quiz.map((q) => [q.a, q.o.length]));
        expect((m.links || []).map((l) => l.to)).toEqual((nb.links || []).map((l) => l.to));
      });
    });
  });

  test("ingen endrede identifikatorer eller kildenummer i oversettelsene", () => {
    TARGETS.forEach((lang) => {
      const c = checkContent(lang);
      expect(c.units.flatMap((u) => u.ids)).toEqual([]);
      expect(c.sources).toEqual([]);
    });
  });

  test("grensesnitt: ingen ukjente nøkler, tomme verdier eller avvikende variabler", () => {
    TARGETS.forEach((lang) => {
      const r = checkUI(lang);
      expect(r.extra).toEqual([]);
      expect(r.empty).toEqual([]);
      expect(r.placeholder).toEqual([]);
    });
  });

  test("oppslag, flertall og tallformat", () => {
    expect(format({ one: "{n} dag", other: "{n} dager" }, { n: 1 }, "nb")).toBe("1 dag");
    expect(format({ one: "{n} dag", other: "{n} dager" }, { n: 3 }, "nb")).toBe("3 dager");
    expect(fmtMean1(2.65, "nb")).toBe(fmtMean1(2.65, "en").replace(".", ","));
    clearMissing();
    expect(t("finnes.ikke", null, "en")).toBe("finnes.ikke");
    expect(missingTranslations().length).toBeGreaterThan(0); // manglende oversettelser registreres alltid
  });

  // Krever full dekning når I18N_FULL=1 (brukes når et språk skal erklæres ferdig).
  test("dekningsrapport", () => {
    const r = report();
    if (process.env.I18N_RAPPORT) fs.writeFileSync(process.env.I18N_RAPPORT, `${r.text}\n`);
    if (process.env.I18N_FULL) TARGETS.forEach((l) => expect(r.summary[l].done).toBe(r.summary[l].total));
  });
});
