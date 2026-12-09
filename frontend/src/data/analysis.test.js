import { QUESTIONS, CATS, analyze, buildPlan, patterns, reflections, recommendations, recommendedModules, SUBS } from "./analysis";
import { getModule } from "./index";

const log = [];
const say = (...a) => log.push(a.join(" "));

test("hjerteanalyse-motor", () => {
  const issues = [];
  say("questions", QUESTIONS.length, "unique", new Set(QUESTIONS.map((q) => q.id)).size, "order", QUESTIONS.slice(0, 12).map((q) => q.cat).join(","));
  const need = ["introduksjon", "koran-og-hadith", "arsaker", "kjennetegn", "selvrefleksjon", "konsekvenser", "utvikling", "sammenhenger", "oppsummering", "kur-1", "kur-2", "kur-3"];
  for (const c of CATS) {
    const m = getModule(c);
    const miss = need.filter((p) => !m.parts.find((x) => x.slug === p));
    say(c, "selfQ", m.selfQ.length, "sumQ", m.sumQ.length, "plan", m.plan.length, "ex", m.cures.map((x) => x.ex.length).join("/"), "missing", miss.join("|") || "ok");
    if (miss.length) issues.push(c + " missing parts");
  }
  for (const s of Object.values(SUBS)) if (!["kur-1", "kur-2", "kur-3"].includes(s[2])) issues.push("bad sub part " + s[2]);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const scen = {
    allLow: () => 1, allHigh: () => 5, mid: () => 3, random: () => 1 + Math.floor(rnd() * 5),
    focusRiya: (q) => (q.cat === "riya" ? 5 : q.cat === "sumah" ? 4 : 1),
    digital: (q) => (["hasad.sammenligning", "sumah.digitalt", "ghaflah.skjerm"].includes(q.sub) ? 5 : 2),
  };
  for (const [name, f] of Object.entries(scen)) {
    const ans = Object.fromEntries(QUESTIONS.map((q) => [q.id, f(q)]));
    const an = analyze(ans);
    const plan = buildPlan(an);
    const bad = plan.days.filter((d) => !d.action || !d.reflect || /undefined/.test(JSON.stringify(d)));
    if (plan.days.length !== 30 || bad.length) issues.push(name + " plan bad " + JSON.stringify(bad).slice(0, 300));
    const dupA = plan.days.length - new Set(plan.days.map((d) => d.action)).size, dupR = plan.days.length - new Set(plan.days.map((d) => d.reflect)).size;
    say(name, "duplicate actions", dupA, "duplicate reflections", dupR);
    const all = JSON.stringify({ p: patterns(an), r: reflections(an), rec: recommendations(an), mods: recommendedModules(an) });
    if (/undefined/.test(all)) issues.push(name + " undefined in output");
    say(`${name}: prio=${an.priorities} maint=${an.maintenance} uniform=${an.uniform} elevated=${an.elevated.length} | ${patterns(an).map((p) => p.kind + ":" + p.t).join(" | ")} | refl=${reflections(an).length} rec=${recommendations(an).length}`);
  }
  for (const c of CATS) for (const c2 of CATS) {
    const ans = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.cat === c ? 5 : q.cat === c2 ? 4 : 1]));
    const pl = buildPlan(analyze(ans));
    if (/undefined/.test(JSON.stringify(pl))) issues.push("plan undefined for " + c + "/" + c2);
  }
  const ans = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.cat === "kibr" ? 4 : q.cat === "hasad" ? 3 : 1]));
  const pl = buildPlan(analyze(ans));
  say(JSON.stringify(pl.days.slice(10, 12)));
  say("ISSUES", JSON.stringify(issues));

  expect(issues).toEqual([]);
});

test("usikker-svar holdes utenfor beregningen og teller som besvart", () => {
  const { countAnswered, UNSURE } = require("./analysis");
  const ans = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.cat === "riya" ? UNSURE : 3]));
  expect(countAnswered(ans)).toBe(50);
  const an = analyze(ans);
  const riya = an.results.find((r) => r.cat === "riya");
  expect(riya.ok).toBe(false);
  expect(riya.li).toBe(-1);
  expect(an.priorities).not.toContain("riya");
  expect(buildPlan(an).days).toHaveLength(30);
});

test("slagplanen gjentar ikke handlinger eller refleksjoner", () => {
  for (const c of CATS) {
    const ans = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.cat === c ? 5 : 2]));
    const { days } = buildPlan(analyze(ans));
    expect(new Set(days.map((d) => d.action)).size).toBe(30);
    expect(new Set(days.map((d) => d.reflect)).size).toBe(30);
  }
});
