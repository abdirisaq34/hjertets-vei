import { apply, emptyMu, newEntry, ops, intentionGoals, monthGrid, isoWeek, mondayOf, weekRange, addDays, entrySections, filterEntries, stats, entriesInWeek, weeklyEntry, latestDraft, entriesHtml, isEmptyEntry, areasTouched } from "./model";
import { AREAS, DISEASE_CARDS, SHORT_QUESTIONS } from "../data/muhasabah";

const run = (s, list) => list.reduce(apply, s);

test("innhold: ti områder, fem korte spørsmål og ti hjertesykdommer fra eksisterende moduler", () => {
  expect(AREAS.map((a) => a.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(SHORT_QUESTIONS).toHaveLength(5);
  expect(DISEASE_CARDS.map((d) => d.slug)).toEqual(["riya", "kibr", "hasad", "ujb", "sumah", "jah", "hiqd", "dhann", "bukhl", "ghaflah"]);
  DISEASE_CARDS.forEach((d) => { expect(d.text.length).toBeGreaterThan(20); expect(d.cures).toHaveLength(3); expect(d.questions.length).toBeGreaterThan(0); });
});

test("opprette, redigere og slette refleksjoner", () => {
  const e = { ...newEntry("kort", "2026-12-20"), answers: { kort: { takk: "Familien" } } };
  let s = apply(emptyMu(), ops.saveEntry(e));
  expect(s.entries).toHaveLength(1);
  s = apply(s, ops.saveEntry({ ...s.entries[0], title: "Endret", status: "ferdig" }));
  expect(s.entries[0].title).toBe("Endret");
  expect(s.entries).toHaveLength(1);
  s = apply(s, ops.deleteEntry(e.id));
  expect(s.entries).toHaveLength(0);
});

test("flere nafs-situasjoner vises i refleksjonen", () => {
  const e = { ...newEntry("grundig"), answers: { nafs: { situasjoner: [{ situasjon: "Kritikk", impuls: "Forsvare meg" }, { situasjon: "Trafikk", valg: "Pustet" }] } } };
  const sec = entrySections(e).find((x) => x.section.includes("nafsen"));
  expect(sec.items).toHaveLength(2);
  expect(sec.items[0].a).toContain("Situasjon: Kritikk");
  expect(areasTouched(e)).toEqual(["nafs"]);
  expect(isEmptyEntry(newEntry("grundig"))).toBe(true);
});

test("morgendagens intensjon blir mål for neste dag uten duplikater", () => {
  const e = { ...newEntry("grundig", "2026-12-23"), answers: { intensjon: { mal: ["Lytte før jeg svarer", "", "Lese Koran"] } } };
  const r1 = intentionGoals(e, []);
  expect(r1.ops).toHaveLength(2);
  expect(r1.ops[0].goal.targetDate).toBe("2026-12-24");
  expect(r1.ops[0].goal.cadence).toBe("dag");
  const s = run(emptyMu(), [ops.saveEntry(r1.entry), ...r1.ops]);
  const r2 = intentionGoals(s.entries[0], s.goals);
  expect(r2.ops).toHaveLength(0);
  const changed = { ...s.entries[0], answers: { intensjon: { ...s.entries[0].answers.intensjon, mal: ["Lytte ferdig før jeg svarer", "", "Lese Koran"] } } };
  const r3 = intentionGoals(changed, s.goals);
  expect(r3.ops).toHaveLength(1);
  expect(r3.ops[0].goal.id).toBe(s.goals[0].id);
});

test("mål: gjennomført, utsatt og avsluttet uten negative markeringer", () => {
  const g = { id: "g", title: "Mål", cadence: "ingen", status: "aktiv" };
  let s = apply(emptyMu(), ops.saveGoal(g));
  s = apply(s, ops.goalStatus(s.goals[0], "fullfort"));
  expect(s.goals[0].status).toBe("fullfort");
  expect(s.goals[0].completedAt).toBeTruthy();
  s = apply(s, ops.goalStatus(s.goals[0], "utsatt"));
  expect(s.goals[0].completedAt).toBeNull();
  expect(Object.keys(s.goals[0])).not.toContain("points");
});

test("deling: et utkast deles aldri, og sletting fjerner delingen", () => {
  const e = { ...newEntry("fri"), status: "ferdig" };
  let s = run(emptyMu(), [ops.saveEntry(e), ops.share(e.id, { id: "m1", name: "Mentor" })]);
  expect(s.shares).toHaveLength(1);
  s = apply(s, ops.saveEntry({ ...s.entries[0], status: "utkast" }));
  expect(s.shares).toHaveLength(0);
  s = run(s, [ops.saveEntry({ ...s.entries[0], status: "ferdig" }), ops.share(e.id, { id: "m1", name: "Mentor" }), ops.unshare(e.id, "m1")]);
  expect(s.shares).toHaveLength(0);
  s = run(s, [ops.share(e.id, { id: "m1", name: "Mentor" }), ops.deleteEntry(e.id)]);
  expect(s.shares).toHaveLength(0);
});

test("kalender, uker og måneder", () => {
  const g = monthGrid(2026, 11); // desember 2026 starter på en tirsdag
  expect(g[0][0]).toBeNull();
  expect(g[0][1]).toBe("2026-12-01");
  expect(g.flat().filter(Boolean)).toHaveLength(31);
  expect(mondayOf("2026-12-23")).toBe("2026-12-21");
  expect(isoWeek("2026-12-17")).toBe(51);
  expect(weekRange("2026-12-17")).toEqual({ start: "2026-12-14", end: "2026-12-20", week: 51 });
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
});

test("søk, filter, ukevisning, utkast og statistikk uten streaks", () => {
  const a = { ...newEntry("kort", "2026-12-15"), status: "ferdig", themes: ["shukr"], answers: { kort: { takk: "Solskinn" } } };
  const b = { ...newEntry("fri", "2026-12-16"), answers: { fri: { tekst: "Tålmodighet" } } };
  const w = { ...newEntry("ukentlig", "2026-12-14"), answers: { uke: { laerte: "Rutiner" } } };
  const s = run(emptyMu(), [ops.saveEntry(a), ops.saveEntry(b), ops.saveEntry(w)]);
  expect(filterEntries(s.entries, { q: "solskinn" }).map((e) => e.id)).toEqual([a.id]);
  expect(filterEntries(s.entries, { theme: "shukr" })).toHaveLength(1);
  expect(filterEntries(s.entries, { status: "utkast", kind: "fri" })).toHaveLength(1);
  expect(filterEntries(s.entries, { from: "2026-12-16" }).map((e) => e.id)).toEqual([b.id]);
  expect(entriesInWeek(s, "2026-12-18")).toHaveLength(2);
  expect(weeklyEntry(s, "2026-12-19").id).toBe(w.id);
  expect(latestDraft(s).id).toBe(b.id);
  const st = stats(s, "2026-12-20");
  expect(st.month).toBe(2);
  expect(st).not.toHaveProperty("streak");
});

test("eksport inneholder svarene og escaper HTML", () => {
  const e = { ...newEntry("fri", "2026-12-20"), title: "<b>Tittel</b>", answers: { fri: { tekst: "Linje 1\nLinje 2" } } };
  const html = entriesHtml([e]);
  expect(html).toContain("&lt;b&gt;Tittel&lt;/b&gt;");
  expect(html).toContain("Linje 1<br>Linje 2");
});

test("tilbaketrukket samtykke tømmer alt", () => {
  const s = run(emptyMu(), [ops.consent("2026-12-01T00:00:00Z"), ops.saveEntry(newEntry("fri")), ops.withdraw()]);
  expect(s).toEqual(emptyMu());
});
