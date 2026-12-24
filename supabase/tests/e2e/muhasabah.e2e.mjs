// Se README.md i denne mappen. Ende-til-ende for Muhāsabah i SKYMODUS og gjestemodus:
// appens ekte datalag mot lokal PostgreSQL (migrasjonene + RLS) via PostgREST, pluss
// direkte API-kall som bekrefter at tilgangen håndheves i databasen, ikke bare i appen.
// Kun fiktive testbrukere. Kjør reset.sh før testen.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { sign } from './jwt.mjs';
const require = createRequire(process.env.PW_FROM || (process.cwd() + '/'));
const { chromium } = require('playwright');
const BASE = "http://localhost:8787/";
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
async function device(u, { guest = false, mobile = false } = {}) {
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 1000 } });
  if (!guest) await ctx.addInitScript((s) => { if (!localStorage.getItem("sb-localhost-auth-token")) localStorage.setItem("sb-localhost-auth-token", JSON.stringify(s)); }, session(u));
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/images\.unsplash|ERR_|Failed to load resource/.test(m.text())) errors.push("console: " + m.text()); });
  const go = async (h) => { await page.goto(BASE + "#" + h); await page.waitForTimeout(800); };
  const tid = (t) => page.getByTestId(t);
  const settle = async () => { await page.waitForTimeout(1100); await page.waitForFunction(() => !document.body.innerText.includes("Lagrer …"), null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(400); };
  return { ctx, page, go, tid, settle };
}
const call = async (u, path, init = {}) => {
  const r = await fetch(BASE + "rest/v1/" + path, { ...init, headers: { apikey: ANON, Authorization: "Bearer " + (u ? session(u).access_token : ANON), "Content-Type": "application/json", Prefer: "return=representation", ...(init.headers || {}) } });
  const t = await r.text(); let body; try { body = JSON.parse(t); } catch { body = t; }
  return { status: r.status, body };
};
const A_ID = USERS.a.id;
const count = (t, extra = "") => sql(`select count(*) from ${t} where user_id='${A_ID}' ${extra}`);
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

log("1. Gjest: kort refleksjon lagres bare midlertidig i fanen");
const G = await device(USERS.a, { guest: true });
await G.go("/muhasabah");
ok(await G.tid("mu-hero").isVisible(), "hero «Muhāsabah – En reise innover» vises");
ok(await G.tid("mu-guest-notice").isVisible(), "gjest får forklaring om midlertidig lagring");
await G.go("/muhasabah/dagens?modus=kort");
await G.tid("mu-kort-takk").fill("GJESTEREFLEKSJON familien");
await G.page.waitForTimeout(1200);
const guestKey = await G.page.evaluate(() => sessionStorage.getItem("hjerteakademi:muhasabah:gjest:v1") || "");
ok(guestKey.includes("GJESTEREFLEKSJON"), "gjesteutkastet ligger i sessionStorage");
ok(await G.page.evaluate(() => Object.keys(localStorage).every((k) => !(localStorage.getItem(k) || "").includes("GJESTEREFLEKSJON"))), "ingenting om refleksjonen i localStorage (ikke permanent)");
ok(sql("select count(*) from muhasabah_entries") === "0", "DB: ingen gjesterefleksjon i databasen");
await G.go("/muhasabah/dagbok");
ok((await G.tid("mu-diary-item").count()) === 1, "gjestens dagbok viser refleksjonen");

log("2. Innlogging: samtykke til lagring kreves før noe lagres, deretter overføring");
await G.page.evaluate((s) => localStorage.setItem("sb-localhost-auth-token", JSON.stringify(s)), session(USERS.a));
await G.page.reload(); await G.page.waitForTimeout(1500);
await G.go("/muhasabah");
ok(await G.tid("mu-consent").isVisible(), "innlogget uten samtykke: samtykkeboks vises");
ok(await G.tid("mu-transfer").isVisible(), "tilbud om å ta vare på gjesterefleksjoner");
ok((await G.tid("mu-transfer-accept").count()) === 0, "overføring er ikke mulig før samtykke");
ok(sql(`select muhasabah_consent_at is null from user_state where user_id='${A_ID}' union all select true limit 1`) === "t", "DB: samtykke er ikke gitt automatisk");
await G.tid("mu-consent-open").click();
ok(await G.tid("mu-consent-details").innerText().then((t) => t.includes("ikke ende-til-ende-kryptert")), "samtykketeksten sier ærlig at data ikke er ende-til-ende-kryptert");
await G.tid("mu-consent-accept").click(); await G.settle();
ok(sql(`select muhasabah_consent_at is not null from user_state where user_id='${A_ID}'`) === "t", "DB: samtykke til lagring er registrert");
await G.tid("mu-transfer-accept").click(); await G.settle();
ok(count("muhasabah_entries") === "1", "DB: gjesterefleksjonen er overført etter samtykke");
ok(await G.page.evaluate(() => !sessionStorage.getItem("hjerteakademi:muhasabah:gjest:v1")), "gjestekopien er fjernet fra fanen");
await G.ctx.close();

log("3. Grundig refleksjon med flere nafs-situasjoner, sykdomskort og intensjoner");
const A = await device(USERS.a);
await A.go("/muhasabah/dagens?modus=grundig");
await A.tid("mu-title").fill("Grundig testrefleksjon");
await A.tid("mu-q-niyyah-fornye").fill("Fornye intensjonen før jobb.");
await A.tid("mu-area-tab-nafs").click();
await A.tid("mu-nafs-add").click();
await A.tid("mu-nafs-0-situasjon").fill("Jeg mottok kritikk");
await A.tid("mu-nafs-0-impuls").fill("Forsvare meg");
await A.tid("mu-nafs-0-valg").fill("Jeg lyttet");
await A.tid("mu-nafs-0-laerdom").fill("Trenger ikke alltid forsvare meg");
await A.tid("mu-nafs-0-neste").fill("Forstå kritikken først");
await A.tid("mu-nafs-add").click();
await A.tid("mu-nafs-1-situasjon").fill("Kø i trafikken");
await A.tid("mu-nafs-1-valg").fill("Gjorde dhikr");
await A.tid("mu-area-tab-sykdommer").click();
await A.tid("mu-disease-kibr").click();
ok(await A.tid("mu-disease-panel-kibr").isVisible(), "sykdomskort viser forklaring, spørsmål og lenker");
ok((await A.tid("mu-disease-panel-kibr").locator('a[href*="/moduler/kibr/kur-1"]').count()) === 1, "lenke til kur i eksisterende modul");
await A.tid("mu-disease-note-kibr").fill("Merket stolthet i diskusjon.");
await A.tid("mu-area-tab-intensjon").click();
await A.tid("mu-intention-0").fill("Lytte ferdig før jeg svarer");
await A.tid("mu-intention-1").fill("Lese én side Koran");
await A.tid("mu-theme-nafs").click();
await A.settle();
ok(count("muhasabah_entries", "and status='utkast' and title='Grundig testrefleksjon'") === "1", "DB: autolagret som utkast mens man skriver");
await A.tid("mu-finish").click(); await A.settle();
ok(await A.tid("mu-finished-msg").isVisible(), "bekreftelse etter fullført refleksjon");
const gid = sql(`select id from muhasabah_entries where user_id='${A_ID}' and title='Grundig testrefleksjon'`);
ok(sql(`select status||':'||kind||':'||jsonb_array_length(answers->'nafs'->'situasjoner') from muhasabah_entries where id='${gid}'`) === "ferdig:grundig:2", "DB: fullført grundig refleksjon med to nafs-situasjoner");
ok(sql(`select answers->'sykdommer'->'valgt'->>0 from muhasabah_entries where id='${gid}'`) === "kibr", "DB: valgt sykdomskort lagret");
ok(sql(`select count(*) from muhasabah_goals where user_id='${A_ID}' and cadence='dag' and target_date='${tomorrow()}' and source_entry_id='${gid}'`) === "2", "DB: to intensjoner ble mål for i morgen");

log("4. Redigere, utkast i fri modus og sletting");
await A.tid("mu-entry-edit").click(); await A.page.waitForTimeout(500);
await A.tid("mu-title").fill("Grundig testrefleksjon (redigert)"); await A.settle();
ok(sql(`select title from muhasabah_entries where id='${gid}'`) === "Grundig testrefleksjon (redigert)", "DB: redigert tittel lagret");
await A.tid("mu-finish").click(); await A.settle();
ok(sql(`select count(*) from muhasabah_goals where source_entry_id='${gid}'`) === "2", "ingen duplikatmål når refleksjonen fullføres på nytt");
await A.go("/muhasabah/dagens?modus=fri");
await A.tid("mu-fri-tekst").fill("PRIVAT-UTKAST som aldri skal deles"); await A.settle();
ok(count("muhasabah_entries", "and kind='fri' and status='utkast'") === "1", "DB: fritt utkast lagret");
await A.go("/muhasabah/dagens?modus=kort");
await A.tid("mu-kort-laerte").fill("Skal slettes"); await A.settle();
await A.tid("mu-delete").click(); await A.tid("mu-delete-confirm").click(); await A.settle();
ok(count("muhasabah_entries", "and answers::text like '%Skal slettes%'") === "0", "DB: slettet refleksjon er borte");

log("5. Kalender, ukentlig og mål");
await A.go("/muhasabah/kalender");
ok((await A.tid("mu-day-mark").count()) >= 1, "kalenderen markerer dager med refleksjon");
ok(await A.tid("mu-cal-count").innerText().then((t) => /\d+ refleksjon/.test(t)), "antall refleksjoner i måneden vises");
ok((await A.page.locator('[data-testid="mu-calendar"] .bg-red-500, [data-testid="mu-calendar"] [class*="red"]').count()) === 0, "ingen røde markeringer for dager uten refleksjon");
await A.go("/muhasabah/ukentlig");
ok((await A.tid("mu-week-entries").locator("li").count()) >= 2, "ukesiden viser ukens refleksjoner");
await A.tid("mu-week-laerte").fill("At pauser hjelper.");
await A.tid("mu-week-module").selectOption("hasad"); await A.settle();
await A.tid("mu-week-finish").click(); await A.settle();
ok(count("muhasabah_entries", "and kind='ukentlig' and status='ferdig' and answers->'uke'->>'modul'='hasad'") === "1", "DB: ukentlig refleksjon fullført");
await A.go("/muhasabah/mal");
await A.tid("mu-goal-new").click();
await A.tid("mu-goal-title").fill("Gå til fajr i moskeen");
await A.tid("mu-goal-cadence").selectOption("uke");
await A.tid("mu-goal-save").click(); await A.settle();
const gl = A.page.locator('[data-testid="mu-goal"]', { hasText: "Gå til fajr i moskeen" });
await gl.getByTestId("mu-goal-postpone").click(); await A.settle();
ok(count("muhasabah_goals", "and title='Gå til fajr i moskeen' and status='utsatt'") === "1", "DB: mål utsatt");
await gl.getByTestId("mu-goal-done").click(); await A.settle();
ok(count("muhasabah_goals", "and title='Gå til fajr i moskeen' and status='fullfort' and completed_at is not null") === "1", "DB: mål gjennomført");
ok(!/streak|\d+\s*poeng/i.test(await A.page.locator("main, body").first().innerText()), "ingen poeng eller streaks i målvisningen");

log("6. Min reise og slagplanintegrasjon");
await A.go("/min-reise");
ok(await A.tid("journey-muhasabah").isVisible(), "Muhāsabah-kort på Min reise");
await A.go("/muhasabah");
ok(await A.tid("mu-plan-focus").innerText().then((t) => t.includes("ingen aktiv")), "fungerer uten hjerteanalyse/slagplan");

log("7. Ny enhet og ny innlogging: dataene er der");
const A2 = await device(USERS.a);
await A2.go("/muhasabah/dagbok");
const n2 = await A2.tid("mu-diary-item").count();
ok(String(n2) === count("muhasabah_entries"), `ny enhet viser alle ${n2} refleksjoner`);
await A2.ctx.close();

log("8. Kontoseparasjon (app og direkte API)");
const B = await device(USERS.b);
await B.go("/muhasabah/dagbok");
ok((await B.tid("mu-diary-item").count()) === 0, "elev B ser ingen av A sine refleksjoner");
ok((await call(USERS.b, `muhasabah_entries?user_id=eq.${A_ID}`)).body.length === 0, "API: B leser ingen av A sine refleksjoner");
ok((await call(USERS.b, `muhasabah_goals?user_id=eq.${A_ID}`)).body.length === 0, "API: B leser ingen av A sine mål");
const bw = await call(USERS.b, `muhasabah_entries?id=eq.${gid}`, { method: "PATCH", body: JSON.stringify({ title: "hacket" }) });
ok(Array.isArray(bw.body) && bw.body.length === 0 && sql(`select title from muhasabah_entries where id='${gid}'`).includes("redigert"), "API: B kan ikke endre A sin refleksjon");
const bi = await call(USERS.b, "muhasabah_entries", { method: "POST", body: JSON.stringify({ user_id: A_ID, entry_date: "2026-12-01", kind: "fri" }) });
ok(bi.status >= 400, "API: B kan ikke opprette refleksjon i A sitt navn");
ok((await call(null, "muhasabah_entries")).status >= 400 || (await call(null, "muhasabah_entries")).body.length === 0, "API: anonym tilgang er blokkert");
await B.ctx.close();

log("9. Deling med mentor – eksplisitt, én refleksjon, kan trekkes tilbake");
sql(`insert into mentor_consent(user_id,enabled,share_progress,share_quizzes,share_notes,share_analyses,share_plans,consented_at) values ('${A_ID}',true,true,true,true,true,true,now()) on conflict (user_id) do update set enabled=true,share_progress=true,share_quizzes=true,share_notes=true,share_analyses=true,share_plans=true`);
ok((await call(USERS.mentor, "muhasabah_entries")).body.length === 0, "API: generelt mentorsamtykke (alle kategorier) gir INGEN tilgang til Muhāsabah");
ok((await call(USERS.mentor, `muhasabah_goals?user_id=eq.${A_ID}`)).body.length === 0, "API: mentor ser ingen mål");
const draftId = sql(`select id from muhasabah_entries where user_id='${A_ID}' and kind='fri' and status='utkast'`);
const dshare = await call(USERS.a, "muhasabah_shares", { method: "POST", body: JSON.stringify({ entry_id: draftId, mentor_id: USERS.mentor.id, user_id: A_ID }) });
ok(dshare.status >= 400, "API: et utkast kan ikke deles");
const bshare = await call(USERS.a, "muhasabah_shares", { method: "POST", body: JSON.stringify({ entry_id: gid, mentor_id: USERS.b.id, user_id: A_ID }) });
ok(bshare.status >= 400, "API: kan ikke dele med en som ikke er mentor");
await A.go(`/muhasabah/dagbok?id=${gid}`);
await A.tid("mu-share-open").click(); await A.page.waitForTimeout(800);
const dlg = await A.tid("mu-share-dialog").innerText();
ok(dlg.includes("Grundig testrefleksjon") && dlg.includes("Test Mentor") && dlg.includes("trekke tilbake") && dlg.includes("allerede har lest"), "delingsdialogen viser refleksjon, innhold, mentor og at tilgang kan trekkes tilbake");
ok(!dlg.includes("mentor@eksempel.no"), "mentorens e-post vises ikke for brukeren");
await A.tid("mu-share-confirm").click(); await A.settle();
ok(sql(`select count(*) from muhasabah_shares where entry_id='${gid}' and mentor_id='${USERS.mentor.id}'`) === "1", "DB: delingen er registrert");
const ms = await call(USERS.mentor, "muhasabah_entries");
ok(ms.body.length === 1 && ms.body[0].id === gid, "API: mentor ser nøyaktig den delte refleksjonen");
ok(!JSON.stringify(ms.body).includes("PRIVAT-UTKAST"), "API: mentor ser ikke private utkast");
const mw = await call(USERS.mentor, `muhasabah_entries?id=eq.${gid}`, { method: "PATCH", body: JSON.stringify({ title: "mentor endret" }) });
ok(Array.isArray(mw.body) && mw.body.length === 0, "API: mentor kan ikke endre den delte refleksjonen");
const M = await device(USERS.mentor);
await M.go(`/mentorpanel?bruker=${A_ID}`);
await M.tid("mentor-tab-muhasabah").click(); await M.page.waitForTimeout(400);
ok((await M.tid("mentor-mu-entry").count()) === 1, "mentorpanelet viser den delte refleksjonen (kun lesing)");
ok(!(await M.page.locator("body").innerText()).includes("PRIVAT-UTKAST"), "mentorpanelet viser ikke private utkast");
await A.tid("mu-unshare").click(); await A.settle();
ok((await call(USERS.mentor, "muhasabah_entries")).body.length === 0, "API: tilbaketrukket deling blokkerer mentoren umiddelbart");
await M.page.reload(); await M.page.waitForTimeout(1200);
await M.tid("mentor-tab-muhasabah").click().catch(() => {}); await M.page.waitForTimeout(300);
ok((await M.tid("mentor-mu-entry").count()) === 0, "mentorpanelet viser ikke lenger refleksjonen");
await M.ctx.close();

log("10. Mobil og tilgjengelighet");
const AM = await device(USERS.a, { mobile: true });
for (const r of ["/muhasabah", "/muhasabah/dagens?modus=grundig", "/muhasabah/kalender", "/muhasabah/mal"]) {
  await AM.go(r);
  ok(await AM.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `mobil ${r}: ingen horisontal rulling`);
}
await AM.tid("mu-menu-toggle").click();
ok(await AM.tid("mu-nav-dagbok").isVisible(), "mobilmenyen for Muhāsabah åpner seg");
await AM.go("/muhasabah/dagens?modus=kort");
const unlabeled = await AM.page.evaluate(() => [...document.querySelectorAll("textarea, input:not([type=hidden]), select")].filter((el) => !(el.getAttribute("aria-label") || el.closest("label") || el.id)).length);
ok(unlabeled === 0, "alle skjemafelt har etikett");
await AM.ctx.close();

log("11. Utlogging, eksport og tilbaketrekking av samtykke");
await A.go("/konto");
ok(await A.tid("account-mu-storage").innerText().then((t) => t.includes("ikke ende-til-ende-kryptert")), "kontosiden forklarer lagringen");
await A.tid("account-mu-withdraw").click();
await A.page.getByRole("button", { name: /^Ja/ }).first().click().catch(() => {});
await A.settle(); await A.page.waitForTimeout(800);
ok(count("muhasabah_entries") === "0" && count("muhasabah_goals") === "0", "DB: tilbaketrukket samtykke sletter refleksjoner og mål");
ok(sql(`select muhasabah_consent_at is null from user_state where user_id='${A_ID}'`) === "t", "DB: samtykket er fjernet");
const after = await call(USERS.a, "muhasabah_entries", { method: "POST", body: JSON.stringify({ user_id: A_ID, entry_date: "2026-12-01", kind: "fri" }) });
ok(after.status >= 400, "API: ingen lagring uten nytt samtykke");
await A.go("/muhasabah/dagens?modus=kort");
await A.tid("mu-kort-takk").fill("Bare i minnet"); await A.page.waitForTimeout(1200);
await A.go("/konto"); await A.tid("account-logout").click(); await A.page.waitForTimeout(1200);
await A.go("/muhasabah/dagbok");
ok((await A.tid("mu-diary-item").count()) === 0, "etter utlogging ligger ingen private refleksjoner igjen i visningen");
ok(await A.page.evaluate(() => !JSON.stringify(sessionStorage).includes("Bare i minnet") && !JSON.stringify(localStorage).includes("Bare i minnet")), "etter utlogging ligger ingen refleksjonstekst i nettleserlagringen");
await A.ctx.close();

await browser.close();
log(errors.length ? `\n${errors.length} FEIL:\n${errors.join("\n")}` : "\nALLE MUHĀSABAH-E2E-TESTER BESTÅTT");
process.exit(errors.length ? 1 : 0);
