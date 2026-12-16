// Se README.md i denne mappen. Ende-til-ende i SKYMODUS: appens ekte supabase-js-datalag mot lokal PostgreSQL
// (migrasjonen + RLS) via PostgREST. Kun Google-innloggingen er erstattet: en gyldig,
// lokalt signert JWT-økt legges i nettleseren slik Supabase Auth ville gjort det.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { sign } from './jwt.mjs';
const require = createRequire(process.env.PW_FROM || (process.cwd() + '/'));
const { chromium } = require('playwright');
const BASE = "http://localhost:8787/";
const OUT = process.env.OUT || "/tmp";
const ANON = process.env.ANON_KEY;
const errors = [];
const log = (...a) => console.log(...a);
const ok = (c, m) => { if (!c) { errors.push("FEIL: " + m); log("  ✗", m); } else log("  ✓", m); };
const sql = (q) => execFileSync("psql", ["-tA", "-d", "hjerteakademi_e2e", "-c", q], { env: { ...process.env, PGHOST: "/var/tmp/pgtest", PGPORT: "54329", PGUSER: "postgres" } }).toString().trim();

const USERS = {
  mentor: { id: "11111111-1111-1111-1111-111111111111", email: "mentor@eksempel.no", name: "Test Mentor" },
  a: { id: "22222222-2222-2222-2222-222222222222", email: "elev.a@eksempel.no", name: "Elev Amina" },
  b: { id: "33333333-3333-3333-3333-333333333333", email: "elev.b@eksempel.no", name: "Elev Bilal" },
};
function session(u) {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const meta = { full_name: u.name };
  const access_token = sign({ sub: u.id, role: "authenticated", aud: "authenticated", email: u.email, user_metadata: meta, exp, iat: exp - 3600 });
  return { access_token, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: "lokal", user: { id: u.id, aud: "authenticated", role: "authenticated", email: u.email, user_metadata: meta, app_metadata: { provider: "google" }, created_at: new Date().toISOString() } };
}
const browser = await chromium.launch();
async function device(u, { guest = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  if (!guest) await ctx.addInitScript((s) => { if (!localStorage.getItem("sb-localhost-auth-token")) localStorage.setItem("sb-localhost-auth-token", JSON.stringify(s)); }, session(u));
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/images\.unsplash|ERR_|Failed to load resource/.test(m.text())) errors.push("console: " + m.text()); });
  const go = async (h) => { await page.goto(BASE + "#" + h); await page.waitForTimeout(700); };
  const tid = (t) => page.getByTestId(t);
  const settle = async () => { await page.waitForFunction(() => !document.body.innerText.includes("Lagrer …"), null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(400); };
  return { ctx, page, go, tid, settle };
}
const rest = async (u, path) => { const r = await fetch(BASE + "rest/v1/" + path, { headers: { apikey: ANON, Authorization: "Bearer " + (u ? session(u).access_token : ANON) } }); return { status: r.status, body: await r.json() }; };

log("1. Gjest gjør fremgang, logger inn og overfører data");
{
  const g = await device(USERS.a, { guest: true });
  await g.go("/moduler/hjertet/hjertets-betydning");
  await g.tid("lesson-complete").click();
  await g.tid("note-open").click();
  await g.tid("note-title").fill("Gjestenotat");
  await g.tid("note-body").fill("Skrevet før innlogging");
  await g.page.waitForTimeout(900);
  await g.tid("notes-drawer-close").click();
  // «Logger inn»: Supabase legger økten i localStorage etter Google-omdirigeringen.
  await g.page.evaluate((s) => localStorage.setItem("sb-localhost-auth-token", JSON.stringify(s)), session(USERS.a));
  await g.go("/min-reise"); await g.page.reload(); await g.page.waitForTimeout(1200);
  ok(await g.tid("import-dialog").isVisible(), "tilbud om å overføre gjestedata");
  await g.tid("import-accept").click();
  await g.settle(); await g.page.waitForTimeout(800);
  ok(sql(`select count(*) from lesson_progress where user_id='${USERS.a.id}'`) === "1", "DB: gjesteleksjonen er overført");
  ok(sql(`select title from notes where user_id='${USERS.a.id}'`) === "Gjestenotat", "DB: gjestenotatet er overført");
  ok((await g.page.locator("h1").first().innerText()).includes("Elev"), "personlig velkomst med navn fra profilen");
  await g.ctx.close();
}

log("2. Elev A arbeider (alt lagres i databasen)");
const A = await device(USERS.a);
await A.go("/moduler/riya/introduksjon");
await A.tid("lesson-complete").click(); await A.settle();
await A.tid("bookmark-toggle").first().click(); await A.settle();
await A.tid("note-open").click();
await A.tid("note-title").fill("Delt notat om riya");
await A.tid("note-body").fill("Dette kan mentoren se.");
await A.page.waitForTimeout(900);
await A.tid("notebook-new").count().catch(() => 0);
await A.tid("notes-drawer-close").click(); await A.settle();
await A.go("/min-reise/notater");
await A.tid("notebook-new").click();
await A.tid("note-title").fill("Privat notat");
await A.tid("note-body").fill("HEMMELIG-INNHOLD");
await A.tid("note-private").check();
await A.page.waitForTimeout(1200); await A.settle();
await A.go("/moduler/riya/kur-2"); await A.settle();
await A.go("/moduler/riya/kunnskapstest");
for (let k = 0; k < 10; k++) { await A.tid("quiz-option-0").click(); if (k < 9) await A.tid("quiz-next-button").click(); }
await A.tid("quiz-submit-button").click(); await A.settle();
await A.go("/hjerteanalyse/sporsmal");
for (let k = 0; k < 50; k++) { await A.tid(`survey-option-${(k % 5) + 1}`).click(); await A.page.waitForTimeout(400); }
await A.tid("survey-submit").click(); await A.page.waitForTimeout(600); await A.settle();
await A.go("/hjerteanalyse/slagplan");
await A.tid("plan-check-1").click();
await A.tid("plan-reflect-toggle-d1").click();
await A.tid("plan-reflect-d1").fill("Refleksjon dag 1");
await A.page.waitForTimeout(1300); await A.settle();
ok(sql(`select count(*) from lesson_progress where user_id='${USERS.a.id}'`) === "2", "DB: 2 fullførte leksjoner");
ok(sql(`select count(*) from bookmarks where user_id='${USERS.a.id}'`) === "1", "DB: bokmerke");
ok(sql(`select count(*) from quiz_attempts where user_id='${USERS.a.id}'`) === "1", "DB: testforsøk lagret");
ok(sql(`select count(*) from analyses where user_id='${USERS.a.id}'`) === "1", "DB: analysen lagret");
ok(sql(`select count(*) from action_plans where user_id='${USERS.a.id}' and is_active`) === "1", "DB: aktiv slagplan");
ok(sql(`select body from plan_reflections where user_id='${USERS.a.id}'`) === "Refleksjon dag 1", "DB: refleksjon lagret");
ok(sql(`select count(*) from notes where user_id='${USERS.a.id}' and is_private`) === "1", "DB: privat notat merket privat");
ok(sql(`select last_module||'/'||last_lesson from user_state where user_id='${USERS.a.id}'`) === "riya/kur-2", "DB: sist besøkte leksjon");
ok(sql(`select (select count(*) from jsonb_object_keys(analysis_draft->'answers')) from user_state where user_id='${USERS.a.id}'`) === "50", "DB: analyseutkastet (50 svar) lagres i kontoen");

log("3. Elev A gir samtykke (fremgang, notater, analyser – ikke slagplan)");
await A.go("/konto");
await A.tid("consent-enabled").click(); await A.settle();
for (const k of ["progress", "notes", "analyses"]) { await A.tid(`consent-${k}`).click(); await A.settle(); }
ok(sql(`select enabled, share_progress, share_quizzes, share_notes, share_analyses, share_plans from mentor_consent where user_id='${USERS.a.id}'`) === "t|t|f|t|t|f", "DB: samtykke lagret per kategori");

log("4. Synkronisering: Elev A på en ny enhet");
{
  const A2 = await device(USERS.a);
  await A2.go("/min-reise"); await A2.page.waitForTimeout(800);
  ok((await A2.tid("stat-lessons").innerText()).trim() === "2 / 140", "ny enhet: 2 leksjoner");
  ok((await A2.tid("stat-notes").innerText()).trim() === "3", "ny enhet: 3 notater");
  ok((await A2.tid("stat-analyses").innerText()).trim() === "1", "ny enhet: 1 analyse");
  ok((await A2.tid("continue-button").getAttribute("href")).includes("/moduler/riya/kur-2"), "ny enhet: fortsett der du slapp");
  await A2.go("/hjerteanalyse/slagplan");
  ok((await A2.tid("plan-progress").last().innerText()).includes("1 av 30"), "ny enhet: slagplanavkrysning");
  await A2.tid("plan-reflect-toggle-d1").click();
  ok((await A2.tid("plan-reflect-d1").inputValue()) === "Refleksjon dag 1", "ny enhet: refleksjon");
  // En ny analyse overskriver ikke den gamle
  await A2.go("/hjerteanalyse/historikk");
  await A2.tid("history-new").click();
  for (let k = 0; k < 50; k++) { await A2.tid(`survey-option-${k % 3 === 0 ? 2 : 1}`).click(); await A2.page.waitForTimeout(400); }
  await A2.tid("survey-submit").click(); await A2.page.waitForTimeout(600); await A2.settle();
  ok(sql(`select count(*) from analyses where user_id='${USERS.a.id}'`) === "2", "DB: to analyser, den gamle er beholdt");
  ok(sql(`select count(*)||'/'||count(*) filter (where is_active) from action_plans where user_id='${USERS.a.id}'`) === "2/1", "DB: to slagplaner, én aktiv");
  ok(sql(`select count(*) from plan_reflections where user_id='${USERS.a.id}'`) === "1", "DB: gammel refleksjon beholdt");
  await A2.ctx.close();
}

log("5. Elev B: ingen tilgang til mentorpanel eller andres data");
{
  const B = await device(USERS.b);
  await B.go("/mentorpanel"); await B.page.waitForTimeout(600);
  ok(await B.tid("mentor-forbidden").isVisible(), "Elev B avvises i mentorpanelet");
  ok(!(await B.tid("nav-mentorpanel").count()), "Elev B ser ikke menyvalget Mentorpanel");
  // Forsøk å omgå frontend: endre lokal data og kalle API-et direkte
  await B.page.evaluate(() => { localStorage.setItem("rolle", "admin"); });
  await B.go("/mentorpanel?bruker=" + USERS.a.id); await B.page.waitForTimeout(600);
  ok(await B.tid("mentor-forbidden").isVisible(), "URL/lokal data gir ikke tilgang");
  await B.ctx.close();
  for (const t of ["notes", "lesson_progress", "analyses", "action_plans", "plan_reflections", "bookmarks", "quiz_attempts"]) {
    const r = await rest(USERS.b, `${t}?user_id=eq.${USERS.a.id}`);
    ok(r.status === 200 && Array.isArray(r.body) && r.body.length === 0, `API: Elev B får 0 rader fra ${t} hos Elev A`);
  }
  const roles = await fetch(BASE + "rest/v1/user_roles", { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + session(USERS.b).access_token, "content-type": "application/json" }, body: JSON.stringify({ user_id: USERS.b.id, role: "admin" }) });
  ok(roles.status >= 400, `API: Elev B kan ikke gi seg selv administratorrolle (${roles.status})`);
  const allow = await fetch(BASE + "rest/v1/mentor_allowlist", { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + session(USERS.b).access_token, "content-type": "application/json" }, body: JSON.stringify({ email: USERS.b.email, role: "admin" }) });
  ok(allow.status >= 400, `API: Elev B kan ikke legge seg til i mentorlisten (${allow.status})`);
  const anon = await rest(null, "profiles");
  ok(anon.status >= 400, "API: anonym nøkkel gir ingen tilgang");
}

log("6. Mentor ser bare det som er delt");
const M = await device(USERS.mentor);
await M.go("/mentorpanel"); await M.page.waitForTimeout(1200);
ok(await M.tid("nav-mentorpanel").isVisible(), "mentor ser menyvalget Mentorpanel");
ok(await M.tid("mentor-panel").isVisible(), "mentorpanelet lastes fra databasen");
ok((await M.tid("mentor-row").count()) === 2, "2 brukere (mentoren selv er utelatt)");
await M.page.screenshot({ path: `${OUT}/c-mentor.png` });
const rowA = M.tid("mentor-row").filter({ hasText: "Amina" });
const rowB = M.tid("mentor-row").filter({ hasText: "Bilal" });
ok(!(await rowB.getByTestId("mentor-view").count()), "Elev B uten samtykke kan ikke åpnes");
await rowA.getByTestId("mentor-view").click(); await M.page.waitForTimeout(600);
ok(await M.tid("mentor-user-detail").isVisible(), "Elev A åpnes");
await M.tid("mentor-tab-notater").click();
const notesText = await M.tid("mentor-notes").innerText();
ok(notesText.includes("Delt notat om riya"), "delt notat vises");
ok(!notesText.includes("HEMMELIG"), "privat notat vises ikke");
await M.tid("mentor-tab-tester").click();
ok(await M.tid("mentor-locked").isVisible(), "tester er låst (ikke delt)");
await M.tid("mentor-tab-plan").click();
ok(await M.tid("mentor-locked").isVisible(), "slagplan er låst (ikke delt)");
await M.page.screenshot({ path: `${OUT}/c-mentor-user.png` });
{
  const r = await rest(USERS.mentor, `notes?user_id=eq.${USERS.a.id}&select=title,is_private`);
  ok(r.body.length === 2 && r.body.every((n) => !n.is_private), "API: mentor får bare ikke-private notater");
  const p = await rest(USERS.mentor, `plan_reflections?user_id=eq.${USERS.a.id}`);
  ok(p.body.length === 0, "API: mentor får ikke refleksjoner uten plansamtykke");
  const w = await fetch(BASE + `rest/v1/notes?user_id=eq.${USERS.a.id}`, { method: "PATCH", headers: { apikey: ANON, Authorization: "Bearer " + session(USERS.mentor).access_token, "content-type": "application/json", Prefer: "return=representation" }, body: JSON.stringify({ title: "endret av mentor" }) });
  ok((await w.json()).length === 0, "API: mentor kan ikke endre elevens notater (kun lesetilgang)");
}

log("7. Elev A trekker tilbake samtykket");
await A.go("/konto");
await A.tid("consent-enabled").click(); await A.settle();
await M.tid("mentor-refresh").click().catch(() => {}); await M.go("/mentorpanel"); await M.page.waitForTimeout(1000);
ok(!(await M.tid("mentor-row").filter({ hasText: "Amina" }).getByTestId("mentor-view").count()), "mentor kan ikke lenger åpne Elev A");
{
  const r = await rest(USERS.mentor, `notes?user_id=eq.${USERS.a.id}`);
  ok(r.body.length === 0, "API: tilbaketrukket samtykke fjerner tilgangen umiddelbart");
}

log("8. Mentoren kan også bruke akademiet som elev");
await M.go("/moduler/hjertet/hjertets-betydning");
await M.tid("lesson-complete").click(); await M.settle();
ok(sql(`select count(*) from lesson_progress where user_id='${USERS.mentor.id}'`) === "1", "DB: mentorens egen fremgang lagret");

log("9. Elev A sletter kontoen");
await A.go("/konto");
await A.tid("account-delete").click();
await A.tid("account-delete-confirm").click(); await A.page.waitForTimeout(1500);
ok(sql(`select count(*) from auth.users where id='${USERS.a.id}'`) === "0", "DB: kontoen er slettet");
ok(sql(`select (select count(*) from notes where user_id='${USERS.a.id}')+(select count(*) from analyses where user_id='${USERS.a.id}')+(select count(*) from lesson_progress where user_id='${USERS.a.id}')`) === "0", "DB: alle data slettet");
ok(sql(`select count(*) from auth.users`) === "2", "DB: andre brukere er urørt");
ok(await A.tid("header-login").isVisible(), "logget ut etter sletting");

log(errors.length ? "\nFEIL:\n" + errors.join("\n") : "\nALT OK");
await browser.close();
process.exit(errors.length ? 1 : 0);
