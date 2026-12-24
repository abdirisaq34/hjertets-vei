// Muhāsabah – oversikt, introduksjon, dagbok, kalender, ukentlig refleksjon og mål.
// Ingen poeng, streaks, rangering eller vurdering av brukerens tro.
import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  PenLine, ArrowRight, CalendarDays, Target, BookOpenText, ListChecks, BookOpen, ShieldCheck, Lock, Sparkles, CalendarCheck, Download,
  Search, Trash2, Plus, Check, Pause, Flag, RotateCcw, Pencil, ChevronLeft, ChevronRight, CircleCheck, Feather, Clock, X, Sprout, BookHeart,
} from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { planView } from "../journey/model";
import { useMuhasabah } from "../muhasabah/MuhasabahProvider";
import {
  MuShell, StorageNotice, VerseCard, MonthCalendar, EntryBody, EntryMeta, SharePanel, SideCard, Chip, StatusTag, AutoText, ModuleLink, Reminders,
  fmtDay, cap, monthLabel,
} from "../components/Muhasabah";
import { useMuhasabahContent } from "../i18n/muhasabah";
import { useI18n, useContent } from "../i18n";
import {
  today, monthKey, stats, latestDraft, latestFinished, sortedEntries, entriesOn, entriesInMonth, entriesInWeek, weeklyEntry, weekRange, addDays,
  activeGoals, goalsFor, goalsInWeek, filterEntries, entryTitle, entryExcerpt, KINDS, kindLabel, newEntry, newGoal, ops, entriesHtml, moduleLabel, isEmptyEntry, mondayOf,
} from "../muhasabah/model";
import { getModule, MODULES } from "../data";
import { saveFile } from "../lib/download";

const shortDay = (d) => fmtDay(d, { day: "numeric", month: "short" });
const fmtMonthName = (day, lang) => fmtDay(day, { month: "long" }).toLocaleLowerCase(lang);

// ───────── Slagplanen: dagens fokus (leser den aktive planen, kopierer ingenting) ─────────
export function PlanFocus({ compact = false }) {
  const { state } = useJourney();
  const { t, lang } = useI18n();
  const { getModule: getMod } = useContent();
  const pv = useMemo(() => planView(state, undefined, lang), [state, lang]);
  if (!pv) {
    if (compact) return null;
    return (
      <SideCard title={t("mupage.planTitle")} icon={CalendarCheck} id="mu-plan-focus">
        <p className="text-sm">{t("mupage.noPlan")}</p>
        <Link to="/hjerteanalyse" className="text-sm text-rich underline underline-offset-2 mt-2 inline-block">{t("mupage.toAnalysis")}</Link>
      </SideCard>
    );
  }
  const d = pv.current, m = getMod(pv.plan.primary);
  return (
    <SideCard title={t("mupage.planTitle")} icon={CalendarCheck} id="mu-plan-focus">
      <p className="text-sm text-rich">{t("mupage.dayOf", { n: d.n })} · {m.name} – {m.short}</p>
      <p className="font-semibold text-em mt-1">{d.title}</p>
      <p className="text-sm mt-1"><b>{t("rep.action")}:</b> {d.action}</p>
      {!compact && <p className="text-sm mt-1"><b>{t("rep.reflection")}:</b> {d.reflect}</p>}
      {compact && <p className="text-sm mt-1 italic">{d.reflect}</p>}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
        {d.read && <ModuleLink to={d.read.to}>{d.read.label}</ModuleLink>}
        <Link to={`/hjerteanalyse/slagplan?id=${pv.record.id}`} className="inline-flex items-center gap-1 text-sm text-rich underline underline-offset-2"><CalendarCheck size={14} />{t("mupage.toPlan")}</Link>
      </div>
    </SideCard>
  );
}

// ───────── Oversikt ─────────
export default function MuhasabahHome() {
  const { auth } = useJourney();
  const { state } = useMuhasabah();
  const { t: tr, lang } = useI18n();
  const t = today();
  const [ym, setYm] = useState(monthKey(t));
  const navigate = useNavigate();
  const st = stats(state, t);
  const draft = latestDraft(state);
  const last = latestFinished(state);
  const todays = entriesOn(state, t);
  const goals = activeGoals(state).slice(0, 4);
  const latest = sortedEntries(state).filter((e) => e.kind !== "ukentlig")[0];
  const week = weeklyEntry(state, t);
  const prevWeek = weeklyEntry(state, addDays(t, -7));
  const name = auth.isUser ? auth.firstName : null;
  const rel = relevantModules(state);
  return (
    <MuShell hero>
      <StorageNotice />
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div><p className="font-display text-3xl text-champ">{name ? tr("mupage.greetName", { name }) : tr("mupage.greet")}</p><p className="text-ivory/80">{cap(fmtDay(t))}</p></div>
        <Link to="/muhasabah/om" className="btn btn-ghost text-sm"><BookHeart size={16} /> {tr("mucomp.whatIs")}</Link>
      </div>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <section className="card-em p-5 sm:p-6" data-testid="mu-today">
            <p className="eyebrow">{tr("mucomp.navToday")}</p>
            {draft ? (<>
              <p className="font-display text-3xl text-champ mt-1">{tr("mupage.continueWhere")}</p>
              <p className="text-ivory/85 mt-1">{tr("mucomp.quote", { q: entryTitle(draft) })} – {kindLabel(draft.kind).toLocaleLowerCase(lang)}, {shortDay(draft.date)}</p>
              <div className="flex flex-wrap gap-2 mt-4"><Link to={`/muhasabah/dagens?id=${draft.id}`} className="btn btn-gold" data-testid="mu-today-continue"><PenLine size={18} /> {tr("mupage.continueRefl")}</Link><Link to="/muhasabah/dagens" className="btn btn-ghost">{tr("mupage.startNew")}</Link></div>
            </>) : (<>
              <p className="font-display text-3xl text-champ mt-1">{todays.length ? tr("mupage.reflectedToday") : tr("mupage.takeMoment")}</p>
              <p className="text-ivory/85 mt-1">{tr("mupage.chooseMode")}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Link to="/muhasabah/dagens?modus=kort" className="btn btn-gold" data-testid="mu-start-kort"><Clock size={18} /> {tr("mupage.short")}</Link>
                <Link to="/muhasabah/dagens?modus=grundig" className="btn btn-ghost" data-testid="mu-start-grundig"><BookOpenText size={18} /> {tr("mupage.thorough")}</Link>
                <Link to="/muhasabah/dagens?modus=fri" className="btn btn-ghost" data-testid="mu-start-fri"><Feather size={18} /> {tr("mu.kind_fri")}</Link>
              </div>
            </>)}
            {last && <p className="text-sm text-ivory/75 mt-4">{tr("mupage.lastDone")}: <Link className="underline underline-offset-2" to={`/muhasabah/dagbok?id=${last.id}`}>{entryTitle(last)}</Link> ({shortDay(last.date)})</p>}
          </section>

          <div className="grid md:grid-cols-2 gap-5">
            <SideCard title={tr("mucomp.navGoals")} icon={Target} id="mu-home-goals">
              {goals.length ? <ul className="space-y-2">{goals.map((g) => <GoalLine key={g.id} g={g} />)}</ul> : <p className="text-sm">{tr("mupage.noActiveGoals")}</p>}
              <Link to="/muhasabah/mal" className="text-sm text-rich underline underline-offset-2 mt-3 inline-flex items-center gap-1">{tr("mupage.allGoals")} <ArrowRight size={14} /></Link>
            </SideCard>
            <SideCard title={tr("mupage.latestEntry")} icon={BookOpenText} id="mu-home-latest">
              {latest ? (<Link to={`/muhasabah/dagbok?id=${latest.id}`} className="block hover:opacity-90">
                <p className="font-semibold text-em">{entryTitle(latest)}</p>
                <p className="text-sm text-rich">{shortDay(latest.date)} · {kindLabel(latest.kind)} <StatusTag status={latest.status} /></p>
                <p className="text-sm mt-1 line-clamp-3">{entryExcerpt(latest, 180)}</p>
              </Link>) : <p className="text-sm">{tr("mupage.noEntries")}</p>}
              <Link to="/muhasabah/dagbok" className="text-sm text-rich underline underline-offset-2 mt-3 inline-flex items-center gap-1">{tr("mucomp.navDiary")} <ArrowRight size={14} /></Link>
            </SideCard>
            <SideCard title={tr("mucomp.navWeekly")} icon={ListChecks} id="mu-home-weekly">
              <p className="text-sm">{tr("mupage.weekLook", { n: weekRange(t).week })}</p>
              <p className="text-sm text-rich mt-1">{week ? (week.status === "ferdig" ? tr("mupage.weekDone") : tr("mupage.weekStarted")) : prevWeek && prevWeek.status !== "ferdig" ? tr("mupage.prevWeekStarted") : tr("mupage.weekNotStarted")}</p>
              <Link to="/muhasabah/ukentlig" className="btn btn-em !py-1.5 text-sm mt-3">{week ? tr("mupage.continue") : tr("mupage.startWeek")} <ArrowRight size={16} /></Link>
            </SideCard>
            <SideCard title={tr("mupage.relevant")} icon={BookOpen} id="mu-home-modules">
              <ul className="space-y-1.5">{rel.map((m) => <li key={m.slug}><Link to={`/moduler/${m.slug}`} className="text-em hover:underline">{moduleLabel(m.slug)}</Link></li>)}</ul>
              <p className="text-xs text-rich mt-2">{tr("mupage.relevantNote")}</p>
            </SideCard>
          </div>
        </div>

        <aside className="space-y-5 min-w-0">
          <MonthCalendar ym={ym} onMonth={setYm} selected={t} onSelect={(d) => navigate(`/muhasabah/kalender?dag=${d}`)} compact />
          <SideCard title={tr("mupage.thisMonth")} icon={Sparkles} id="mu-home-stats">
            <p className="text-sm"><b className="font-display text-3xl text-em" data-testid="mu-month-count">{st.month}</b> {tr("mupage.monthStat", { n: st.month, month: monthLabel(monthKey(t)).toLocaleLowerCase(lang), goals: st.activeGoals })}</p>
            <p className="text-xs text-rich mt-1">{tr("mupage.monthNote")}</p>
          </SideCard>
          <PlanFocus />
          <MentorStatus />
        </aside>
      </div>
    </MuShell>
  );
}

function relevantModules(s) {
  const count = {};
  s.entries.forEach((e) => {
    (e.moduleIds || []).forEach((m) => { count[m] = (count[m] || 0) + 2; });
    ((e.answers.sykdommer || {}).valgt || []).forEach((m) => { count[m] = (count[m] || 0) + 1; });
  });
  s.goals.forEach((g) => { if (g.moduleId) count[g.moduleId] = (count[g.moduleId] || 0) + 1; });
  const ranked = Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k]) => getModule(k)).filter(Boolean);
  const out = [...ranked, getModule("hjertet")].filter((m, i, arr) => arr.findIndex((x) => x.slug === m.slug) === i);
  return out.slice(0, 4);
}

function MentorStatus() {
  const { state, canShare, mode } = useMuhasabah();
  const { t } = useI18n();
  const n = new Set(state.shares.map((x) => x.entryId)).size;
  return (
    <SideCard title={t("mupage.mentorTitle")} icon={ShieldCheck} id="mu-mentor-status">
      <p className="text-sm flex items-start gap-2"><Lock size={15} className="text-gold shrink-0 mt-0.5" />
        <span>{n ? t("mupage.sharingN", { n }) : t("mupage.allPrivate")}</span></p>
      <p className="text-xs text-rich mt-2">{canShare ? t("mupage.canShare") : mode === "gjest" ? t("mupage.shareGuest") : t("mupage.shareLater")}</p>
    </SideCard>
  );
}

function GoalLine({ g }) {
  const { dispatch } = useMuhasabah();
  const { t } = useI18n();
  const { GOAL_CADENCE } = useMuhasabahContent();
  return (
    <li className="flex items-start gap-2">
      <button onClick={() => dispatch(ops.goalStatus(g, "fullfort"))} className="mt-0.5 w-5 h-5 rounded border border-gold/70 bg-white grid place-items-center hover:bg-champ/40 shrink-0" aria-label={t("mupage.markDone", { title: g.title })} data-testid="mu-goal-quick-done"><Check size={13} className="opacity-0 hover:opacity-60" /></button>
      <span className="text-sm"><span className="text-em">{g.title}</span><span className="block text-xs text-rich">{GOAL_CADENCE[g.cadence]}{g.targetDate ? ` · ${shortDay(g.targetDate)}` : ""}</span></span>
    </li>
  );
}

// ───────── Introduksjon ─────────
export function MuhasabahIntro() {
  const { t } = useI18n();
  const { INTRO, HEALTHY, NAFS_CARDS } = useMuhasabahContent();
  return (
    <MuShell title={t("mucomp.whatIs")} sub={t("mupage.introSub")} eyebrow={t("mupage.introEy")}>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          {INTRO.map((s) => (
            <section key={s.h} className="card-parch p-5 sm:p-6" data-testid="mu-intro-section">
              <h2 className="font-display text-3xl font-semibold text-em">{s.h}</h2>
              {s.p.map((p) => <p key={p.slice(0, 30)} className="mt-2 text-[1.03rem] leading-relaxed">{p}</p>)}
              {s.verse && <VerseCard k={s.verse} className="mt-4" />}
              {s.link && <div className="mt-3"><ModuleLink to={s.link.to}>{s.link.label}</ModuleLink></div>}
            </section>
          ))}
          <section className="grid md:grid-cols-2 gap-4" data-testid="mu-healthy">
            {HEALTHY.map(([h, list], i) => (
              <div key={h} className={i === 0 ? "card-parch p-5" : "card-em p-5"}>
                <h3 className={`font-display text-2xl font-semibold ${i === 0 ? "text-em" : "text-champ"}`}>{h}</h3>
                <ul className="mt-2 space-y-1">{list.map((x) => <li key={x} className="flex gap-2">{i === 0 ? <Check size={16} className="text-[#2f7a5a] mt-1 shrink-0" /> : <X size={16} className="text-champ/70 mt-1 shrink-0" />}{x}</li>)}</ul>
              </div>
            ))}
          </section>
          <section className="card-parch p-5 sm:p-6">
            <h2 className="font-display text-3xl font-semibold text-em">{t("mupage.nafsStates")}</h2>
            <p className="mt-1">{t("mupage.nafsText")}</p>
            <div className="grid md:grid-cols-3 gap-3 mt-3">{NAFS_CARDS.map((c) => (
              <div key={c.key} className="panel bg-white/60 p-4"><p className="ar text-xl text-em text-center">{c.ar}</p><p className="font-semibold text-em text-center">{c.name}</p><p className="text-sm mt-1">{c.d}</p><div className="mt-2"><ModuleLink to={c.to}>{t("mupage.readLesson")}</ModuleLink></div></div>
            ))}</div>
          </section>
        </div>
        <aside className="space-y-4 min-w-0">
          <VerseCard k="q59_18" dark />
          <SideCard title={t("mupage.howTo")} icon={PenLine}>
            <ul className="text-sm space-y-1.5 list-disc pl-5">
              <li><b>{t("mupage.useShortB")}</b> {t("mupage.useShort")}</li>
              <li><b>{t("mupage.useThoroughB")}</b> {t("mupage.useThorough")}</li>
              <li><b>{t("mupage.useFreeB")}</b>{t("mupage.useFree")}</li>
              <li>{t("mupage.allOptional")}</li>
            </ul>
            <Link to="/muhasabah/dagens" className="btn btn-gold w-full mt-3">{t("mupage.startToday")}</Link>
          </SideCard>
          <SideCard title={t("mupage.reminders")} icon={Sparkles}><Reminders /></SideCard>
        </aside>
      </div>
    </MuShell>
  );
}

// ───────── Min dagbok ─────────
export function Diary() {
  const [params, setParams] = useSearchParams();
  const id = params.get("id");
  const { state } = useMuhasabah();
  const entry = id && state.entries.find((e) => e.id === id);
  if (entry) return <EntryView entry={entry} justFinished={params.get("fullfort") === "1"} onBack={() => setParams({})} />;
  return <DiaryList />;
}

function DiaryList() {
  const { state } = useMuhasabah();
  const { t } = useI18n();
  const { THEMES } = useMuhasabahContent();
  const [f, setF] = useState({ q: "", theme: "", status: "", kind: "", from: "", to: "" });
  const list = filterEntries(state.entries, f);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const exportHtml = () => saveFile(`muhasabah-dagbok-${today()}.html`, entriesHtml(list, t("mupage.diaryExport")), "text/html");
  const exportJson = () => saveFile(`muhasabah-${today()}.json`, JSON.stringify({ eksportert: new Date().toISOString(), refleksjoner: state.entries, mal: state.goals }, null, 2), "application/json");
  const inp = "rounded-lg border border-gold/50 bg-white px-2.5 py-1.5 text-sm";
  return (
    <MuShell title={t("mucomp.navDiary")} sub={t("mupage.diarySub")} actions={<Link to="/muhasabah/dagens" className="btn btn-gold !py-2" data-testid="mu-diary-new"><Plus size={16} /> {t("mupage.newEntry")}</Link>}>
      <StorageNotice />
      <section className="card-parch p-4 mb-4" data-testid="mu-diary-filters">
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex-1 min-w-[12rem]"><span className="sr-only">{t("mupage.search")}</span>
            <span className="relative block"><Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-rich" />
              <input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder={t("mupage.searchPh")} className={`${inp} w-full pl-8 !py-2`} data-testid="mu-diary-search" /></span></label>
          <select value={f.theme} onChange={(e) => set("theme", e.target.value)} className={inp} aria-label={t("mupage.themeAria")} data-testid="mu-diary-theme"><option value="">{t("mupage.allThemes")}</option>{THEMES.map((th) => <option key={th.id} value={th.id}>{th.label}</option>)}</select>
          <select value={f.kind} onChange={(e) => set("kind", e.target.value)} className={inp} aria-label={t("mupage.typeAria")}><option value="">{t("mupage.allTypes")}</option>{Object.keys(KINDS).map((k) => <option key={k} value={k}>{kindLabel(k)}</option>)}</select>
          <select value={f.status} onChange={(e) => set("status", e.target.value)} className={inp} aria-label={t("mupage.statusAria")} data-testid="mu-diary-status"><option value="">{t("mupage.draftsAndDone")}</option><option value="ferdig">{t("mupage.doneMany")}</option><option value="utkast">{t("mu.status_utkast")}</option></select>
          <label className="text-sm text-em">{t("mupage.from")} <input type="date" value={f.from} onChange={(e) => set("from", e.target.value)} className={inp} data-testid="mu-diary-from" /></label>
          <label className="text-sm text-em">{t("mupage.to")} <input type="date" value={f.to} onChange={(e) => set("to", e.target.value)} className={inp} /></label>
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-ivory/80 text-sm" data-testid="mu-diary-count">{t("mupage.countOf", { n: list.length, total: state.entries.length })}</p>
        <div className="flex gap-2"><button className="btn btn-ghost !py-1.5 text-sm" onClick={exportHtml} disabled={!list.length} data-testid="mu-export-html"><Download size={15} /> {t("mupage.exportHtml")}</button><button className="btn btn-ghost !py-1.5 text-sm" onClick={exportJson} disabled={!state.entries.length}><Download size={15} /> {t("mupage.exportJson")}</button></div>
      </div>
      {list.length ? (
        <ul className="grid md:grid-cols-2 2xl:grid-cols-3 gap-4" data-testid="mu-diary-list">
          {list.map((e) => (
            <li key={e.id}><Link to={`/muhasabah/dagbok?id=${e.id}`} className="card-parch p-4 block h-full hover:-translate-y-0.5 transition-transform" data-testid="mu-diary-item">
              <p className="text-sm text-rich flex items-center gap-2 flex-wrap"><CalendarDays size={14} className="text-gold" />{shortDay(e.date)} · {kindLabel(e.kind)} <StatusTag status={e.status} />{state.shares.some((x) => x.entryId === e.id) && <ShieldCheck size={14} className="text-[#2f7a5a]" aria-label={t("mucomp.sharedWith")} />}</p>
              <p className="font-display text-2xl text-em font-semibold mt-1 leading-tight">{entryTitle(e)}</p>
              <p className="text-sm mt-1 line-clamp-3">{entryExcerpt(e)}</p>
            </Link></li>
          ))}
        </ul>
      ) : <div className="card-parch p-6 text-center"><BookOpenText className="mx-auto text-gold" size={30} /><p className="mt-2">{state.entries.length ? t("mupage.noMatch") : t("mupage.diaryEmpty")}</p></div>}
    </MuShell>
  );
}

function EntryView({ entry, onBack, justFinished }) {
  const { dispatch } = useMuhasabah();
  const { t, lang } = useI18n();
  const { GOAL_STATUS } = useMuhasabahContent();
  const navigate = useNavigate();
  const [del, setDel] = useState(false);
  const goals = useMuhasabah().state.goals.filter((g) => g.sourceEntryId === entry.id);
  return (
    <MuShell title={entryTitle(entry)} eyebrow={t("mucomp.navDiary")} actions={<button className="btn btn-ghost !py-1.5 text-sm" onClick={onBack} data-testid="mu-entry-back"><ChevronLeft size={16} /> {t("mupage.allEntries")}</button>}>
      {justFinished && <p className="panel bg-[#e3f0e8] border-[#9cc7ad] p-3 mb-4 text-[#1f4d3a]" role="status" data-testid="mu-finished-msg"><CircleCheck size={16} className="inline -mt-0.5 mr-1" />{t("mupage.finishedMsg")}</p>}
      <div className="grid xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <article className="card-parch p-5 sm:p-7 min-w-0" data-testid="mu-entry-view">
          <EntryMeta entry={entry} />
          <div className="goldline my-4" />
          <EntryBody entry={entry} />
          {entry.moduleIds.length > 0 && <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1">{entry.moduleIds.map((m) => <ModuleLink key={m} to={`/moduler/${m}`}>{moduleLabel(m)}</ModuleLink>)}</div>}
          <div className="flex flex-wrap gap-2 mt-6 no-print">
            <button className="btn btn-em !py-1.5" onClick={() => navigate(`/muhasabah/dagens?id=${entry.id}`)} data-testid="mu-entry-edit"><Pencil size={15} /> {t("mupage.edit")}</button>
            <button className="btn btn-line !py-1.5" onClick={() => saveFile(`muhasabah-${entry.date}.html`, entriesHtml([entry], entryTitle(entry)), "text/html")}><Download size={15} /> {t("hist.export")}</button>
            {!del ? <button className="btn btn-line !py-1.5" onClick={() => setDel(true)} data-testid="mu-entry-delete"><Trash2 size={15} /> {t("hist.delete")}</button> : (
              <span className="flex items-center gap-2 text-sm">{t("mupage.deleteForGood")}<button className="btn btn-em !py-1" onClick={() => { dispatch(ops.deleteEntry(entry.id)); onBack(); }} data-testid="mu-entry-delete-confirm">{t("hist.yesDelete")}</button><button className="btn btn-line !py-1" onClick={() => setDel(false)}>{t("common.cancel")}</button></span>
            )}
          </div>
        </article>
        <aside className="space-y-4 min-w-0">
          <SharePanel entry={entry} />
          {goals.length > 0 && <SideCard title={t("mupage.goalsFromEntry")} icon={Target}><ul className="space-y-1 text-sm">{goals.map((g) => <li key={g.id}>{g.title} <span className="text-rich">– {GOAL_STATUS[g.status].toLocaleLowerCase(lang)}</span></li>)}</ul></SideCard>}
          <PlanFocus compact />
        </aside>
      </div>
    </MuShell>
  );
}

// ───────── Refleksjonskalender ─────────
export function CalendarPage() {
  const [params, setParams] = useSearchParams();
  const { state } = useMuhasabah();
  const { t, lang } = useI18n();
  const { GOAL_STATUS } = useMuhasabahContent();
  const sel = /^\d{4}-\d{2}-\d{2}$/.test(params.get("dag") || "") ? params.get("dag") : today();
  const [ym, setYm] = useState(monthKey(sel));
  const entries = entriesOn(state, sel);
  const goals = goalsFor(state, sel);
  const month = entriesInMonth(state, ym);
  const pick = (d) => setParams({ dag: d }, { replace: true });
  return (
    <MuShell title={t("mucomp.navCalendar")} sub={t("mupage.calSub")}>
      <StorageNotice compact />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] gap-5 items-start">
        <div className="min-w-0">
          <MonthCalendar ym={ym} onMonth={setYm} selected={sel} onSelect={pick} />
          <p className="text-ivory/80 text-sm mt-3" data-testid="mu-cal-count">{t("mupage.calCount", { month: monthLabel(ym), n: month.length })}</p>
        </div>
        <section className="card-parch p-5" data-testid="mu-cal-day">
          <h2 className="font-display text-2xl font-semibold text-em">{cap(fmtDay(sel))}</h2>
          {entries.length ? <ul className="mt-3 space-y-2">{entries.map((e) => (
            <li key={e.id}><Link to={`/muhasabah/dagbok?id=${e.id}`} className="block panel bg-white/60 p-3 hover:bg-white/80"><p className="font-semibold text-em">{entryTitle(e)}</p><p className="text-sm text-rich">{kindLabel(e.kind)} <StatusTag status={e.status} /></p></Link></li>
          ))}</ul> : <p className="mt-2 text-sm">{t("mupage.noEntryDay")}</p>}
          {goals.length > 0 && <><p className="font-semibold text-em mt-4">{t("mupage.plannedGoals")}</p><ul className="text-sm space-y-1 mt-1">{goals.map((g) => <li key={g.id} className="flex gap-2"><Target size={15} className="text-gold mt-0.5 shrink-0" />{g.title} <span className="text-rich">({GOAL_STATUS[g.status].toLocaleLowerCase(lang)})</span></li>)}</ul></>}
          {sel <= today() && <Link to={`/muhasabah/dagens?dato=${sel}`} className="btn btn-em !py-1.5 mt-4 text-sm" data-testid="mu-cal-write"><Plus size={16} /> {sel === today() ? t("mupage.writeToday") : t("mupage.writeDay")}</Link>}
        </section>
      </div>
    </MuShell>
  );
}

// ───────── Ukentlig Muhāsabah ─────────
export function WeeklyPage() {
  const [params, setParams] = useSearchParams();
  const { state, dispatch } = useMuhasabah();
  const { t } = useI18n();
  const { WEEKLY_QUESTIONS, GOAL_STATUS } = useMuhasabahContent();
  const ref = /^\d{4}-\d{2}-\d{2}$/.test(params.get("uke") || "") ? mondayOf(params.get("uke")) : mondayOf(today());
  const r = weekRange(ref);
  const existing = weeklyEntry(state, ref);
  const [draft, setDraft] = useState(null);
  const e = existing || (draft && draft.date === ref ? draft : null) || { ...newEntry("ukentlig", ref), answers: { uke: {} } };
  const v = e.answers.uke || {};
  const week = entriesInWeek(state, ref);
  const goals = goalsInWeek(state, ref);
  const save = (next) => { setDraft(next); if (!isEmptyEntry(next) || existing) dispatch(ops.saveEntry(next)); };
  const setQ = (k, x) => save({ ...e, answers: { ...e.answers, uke: { ...v, [k]: x } } });
  const go = (n) => setParams({ uke: addDays(ref, 7 * n) }, { replace: true });
  const isNow = ref === mondayOf(today());
  return (
    <MuShell title={t("mucomp.navWeekly")} sub={t("mupage.weekSub", { n: r.week, a: shortDay(r.start), b: fmtDay(r.end, { day: "numeric", month: "short", year: "numeric" }) })}
      actions={<div className="flex gap-1"><button className="iconbtn" onClick={() => go(-1)} aria-label={t("mupage.prevWeek")} data-testid="mu-week-prev"><ChevronLeft size={18} /></button><button className="iconbtn" onClick={() => go(1)} disabled={isNow} aria-label={t("mupage.nextWeek")} data-testid="mu-week-next"><ChevronRight size={18} /></button></div>}>
      <StorageNotice compact />
      <div className="grid xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <section className="card-parch p-5 sm:p-6 space-y-4 min-w-0" data-testid="mu-weekly-form">
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[1.02rem]">{t("mupage.weekIntro")}</p><StatusTag status={e.status} /></div>
          {WEEKLY_QUESTIONS.map((q, i) => (
            <label key={q.id} className="block"><span className="font-display text-xl text-em font-semibold">{i + 1}. {q.q}</span>
              {q.module ? (
                <select value={v[q.id] || ""} onChange={(ev) => setQ(q.id, ev.target.value)} className="mt-1 block w-full rounded-xl border border-gold/50 bg-white/75 px-3 py-2" data-testid="mu-week-module">
                  <option value="">{t("mupage.pickModule")}</option>{MODULES.map((m) => <option key={m.slug} value={m.slug}>{moduleLabel(m.slug)}</option>)}
                </select>
              ) : <AutoText value={v[q.id]} onChange={(x) => setQ(q.id, x)} rows={2} placeholder={t("mupage.thoughtsPh")} testid={`mu-week-${q.id}`} label={q.q} className="mt-1" />}
              {q.module && v[q.id] && <span className="block mt-1"><ModuleLink to={`/moduler/${v[q.id]}`}>{t("mupage.goTo", { name: moduleLabel(v[q.id]) })}</ModuleLink></span>}
            </label>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            {e.status !== "ferdig" ? <button className="btn btn-gold" onClick={() => save({ ...e, status: "ferdig" })} data-testid="mu-week-finish"><CircleCheck size={18} /> {t("mupage.finishWeek")}</button>
              : <button className="btn btn-line" onClick={() => save({ ...e, status: "utkast" })}><RotateCcw size={16} /> {t("mupage.toDraft")}</button>}
            {existing && <Link className="btn btn-line" to={`/muhasabah/dagbok?id=${existing.id}`}>{t("mupage.showInDiary")}</Link>}
          </div>
          <p className="text-sm text-rich">{t("mupage.weekAuto")}</p>
        </section>
        <aside className="space-y-4 min-w-0">
          <SideCard title={t("mupage.weekEntries", { n: week.length })} icon={BookOpenText} id="mu-week-entries">
            {week.length ? <ul className="space-y-2">{week.map((x) => <li key={x.id}><Link to={`/muhasabah/dagbok?id=${x.id}`} className="block hover:underline"><span className="text-sm text-rich">{shortDay(x.date)} · </span><span className="text-em">{entryTitle(x)}</span></Link><p className="text-xs line-clamp-2">{entryExcerpt(x, 120)}</p></li>)}</ul> : <p className="text-sm">{t("mupage.noWeekEntries")}</p>}
          </SideCard>
          <SideCard title={t("mupage.weekGoals")} icon={Target} id="mu-week-goals">
            {goals.length ? <ul className="space-y-1 text-sm">{goals.map((g) => <li key={g.id} className="flex gap-2"><span className="flex-1">{g.title}</span><span className="text-rich text-xs whitespace-nowrap">{GOAL_STATUS[g.status]}</span></li>)}</ul> : <p className="text-sm">{t("mupage.noWeekGoals")}</p>}
            <Link to="/muhasabah/mal" className="text-sm text-rich underline underline-offset-2 mt-2 inline-block">{t("mucomp.navGoals")}</Link>
          </SideCard>
        </aside>
      </div>
    </MuShell>
  );
}

// ───────── Mine mål ─────────
export function GoalsPage() {
  const { state, dispatch } = useMuhasabah();
  const { t } = useI18n();
  const { GOAL_CADENCE, GOAL_STATUS, GOAL_TIPS } = useMuhasabahContent();
  const [edit, setEdit] = useState(null);
  const [tab, setTab] = useState("aktive");
  const active = state.goals.filter((g) => g.status === "aktiv" || g.status === "utsatt").sort((a, b) => String(a.targetDate || "9999").localeCompare(String(b.targetDate || "9999")));
  const history = state.goals.filter((g) => g.status === "fullfort" || g.status === "avsluttet").sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  const list = tab === "aktive" ? active : history;
  return (
    <MuShell title={t("mucomp.navGoals")} sub={t("mupage.goalsSub")} actions={<button className="btn btn-gold !py-2" onClick={() => setEdit(newGoal())} data-testid="mu-goal-new"><Plus size={16} /> {t("mupage.newGoal")}</button>}>
      <StorageNotice compact />
      <div className="grid xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="min-w-0 space-y-4">
          {edit && <GoalForm goal={edit} onDone={() => setEdit(null)} />}
          <div className="flex gap-2" role="tablist">
            <Chip on={tab === "aktive"} onClick={() => setTab("aktive")} testid="mu-goals-tab-active">{t("mupage.tabActive", { n: active.length })}</Chip>
            <Chip on={tab === "historikk"} onClick={() => setTab("historikk")} testid="mu-goals-tab-history">{t("mupage.tabHistory", { n: history.length })}</Chip>
          </div>
          {list.length ? <ul className="space-y-3" data-testid="mu-goal-list">{list.map((g) => (
            <li key={g.id} className="card-parch p-4" data-testid="mu-goal">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0"><p className="font-semibold text-em text-lg break-words">{g.title}</p>
                  <p className="text-sm text-rich">{GOAL_CADENCE[g.cadence]}{g.targetDate ? ` · ${fmtDay(g.targetDate, { weekday: "short", day: "numeric", month: "short" })}` : ""} · <span data-testid="mu-goal-status">{GOAL_STATUS[g.status]}</span></p>
                  {g.moduleId && <ModuleLink to={`/moduler/${g.moduleId}`}>{moduleLabel(g.moduleId)}</ModuleLink>}
                  {g.reflection && <p className="text-sm mt-1 italic whitespace-pre-line">{g.reflection}</p>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {g.status !== "fullfort" && <button className="btn btn-em !py-1 !px-3 text-sm" onClick={() => dispatch(ops.goalStatus(g, "fullfort"))} data-testid="mu-goal-done"><Check size={14} /> {t("mupage.done")}</button>}
                  {g.status === "aktiv" && <button className="btn btn-line !py-1 !px-3 text-sm" onClick={() => dispatch(ops.saveGoal({ ...g, status: "utsatt", targetDate: addDays(g.targetDate && g.targetDate > today() ? g.targetDate : today(), 1) }))} data-testid="mu-goal-postpone"><Pause size={14} /> {t("mupage.postpone")}</button>}
                  {(g.status === "utsatt" || g.status === "fullfort" || g.status === "avsluttet") && <button className="btn btn-line !py-1 !px-3 text-sm" onClick={() => dispatch(ops.goalStatus(g, "aktiv"))}><RotateCcw size={14} /> {t("mupage.makeActive")}</button>}
                  {g.status !== "avsluttet" && g.status !== "fullfort" && <button className="btn btn-line !py-1 !px-3 text-sm" onClick={() => dispatch(ops.goalStatus(g, "avsluttet"))} data-testid="mu-goal-end"><Flag size={14} /> {t("mupage.end")}</button>}
                  <button className="btn btn-line !py-1 !px-3 text-sm" onClick={() => setEdit(g)} aria-label={t("mupage.editGoal", { title: g.title })} data-testid="mu-goal-edit"><Pencil size={14} /></button>
                </div>
              </div>
            </li>
          ))}</ul> : <div className="card-parch p-6 text-center"><Target className="mx-auto text-gold" size={30} /><p className="mt-2">{tab === "aktive" ? t("mupage.noActive") : t("mupage.noHistory")}</p></div>}
        </div>
        <aside className="space-y-4 min-w-0">
          <SideCard title={t("mupage.goodGoals")} icon={Sprout}><ul className="text-sm space-y-1.5 list-disc pl-5">{GOAL_TIPS.map((x) => <li key={x}>{x}</li>)}</ul></SideCard>
          <PlanFocus compact />
        </aside>
      </div>
    </MuShell>
  );
}

function GoalForm({ goal, onDone }) {
  const { state, dispatch } = useMuhasabah();
  const { t } = useI18n();
  const { GOAL_CADENCE } = useMuhasabahContent();
  const [g, setG] = useState(goal);
  const [del, setDel] = useState(false);
  const known = state.goals.some((x) => x.id === g.id);
  const set = (k, v) => setG((p) => ({ ...p, [k]: v }));
  const inp = "mt-1 w-full rounded-xl border border-gold/50 bg-white/75 px-3 py-2";
  const save = (ev) => { ev.preventDefault(); if (!g.title.trim()) return; dispatch(ops.saveGoal({ ...g, title: g.title.trim() })); onDone(); };
  return (
    <form onSubmit={save} className="card-parch p-5 space-y-3" data-testid="mu-goal-form">
      <p className="font-display text-2xl font-semibold text-em">{known ? t("mupage.editGoalTitle") : t("mupage.newGoal")}</p>
      <label className="block"><span className="text-sm font-semibold text-em">{t("mupage.goal")}</span><input value={g.title} onChange={(e) => set("title", e.target.value)} maxLength={300} required placeholder={t("mupage.goalPh")} className={inp} data-testid="mu-goal-title" /></label>
      <div className="grid sm:grid-cols-3 gap-3">
        <label className="block"><span className="text-sm font-semibold text-em">{t("mupage.cadence")}</span><select value={g.cadence} onChange={(e) => set("cadence", e.target.value)} className={inp} data-testid="mu-goal-cadence">{Object.entries(GOAL_CADENCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="block"><span className="text-sm font-semibold text-em">{t("mupage.dateOpt")}</span><input type="date" value={g.targetDate || ""} onChange={(e) => set("targetDate", e.target.value || null)} className={inp} /></label>
        <label className="block"><span className="text-sm font-semibold text-em">{t("mupage.moduleOpt")}</span><select value={g.moduleId || ""} onChange={(e) => set("moduleId", e.target.value || null)} className={inp}><option value="">{t("mupage.noneOpt")}</option>{MODULES.map((m) => <option key={m.slug} value={m.slug}>{moduleLabel(m.slug)}</option>)}</select></label>
      </div>
      <label className="block"><span className="text-sm font-semibold text-em">{t("mupage.reflOpt")}</span><AutoText value={g.reflection} onChange={(v) => set("reflection", v)} rows={2} placeholder={t("mupage.goalReflPh")} testid="mu-goal-reflection" className="mt-1" /></label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-gold !py-1.5" data-testid="mu-goal-save"><Check size={16} /> {t("mupage.saveGoal")}</button>
        <button type="button" className="btn btn-line !py-1.5" onClick={onDone}>{t("common.cancel")}</button>
        <span className="flex-1" />
        {known && (!del ? <button type="button" className="btn btn-line !py-1.5" onClick={() => setDel(true)} data-testid="mu-goal-delete"><Trash2 size={15} /> {t("hist.delete")}</button>
          : <span className="flex items-center gap-2 text-sm">{t("mupage.deleteGoal")}<button type="button" className="btn btn-em !py-1" onClick={() => { dispatch(ops.deleteGoal(g.id)); onDone(); }} data-testid="mu-goal-delete-confirm">{t("mupage.yes")}</button><button type="button" className="btn btn-line !py-1" onClick={() => setDel(false)}>{t("mupage.no")}</button></span>)}
      </div>
    </form>
  );
}

// ───────── Kort på Min reise ─────────
export function MuhasabahJourneyCard() {
  const { state } = useMuhasabah();
  const { t: tr, lang } = useI18n();
  const t = today();
  const st = stats(state, t);
  const last = latestFinished(state);
  const draft = latestDraft(state);
  const goals = activeGoals(state).slice(0, 3);
  return (
    <section className="card-parch p-4 sm:p-5 min-w-0" data-testid="journey-muhasabah">
      <div className="flex items-center justify-between gap-3 mb-3">
        <h2 className="font-display text-2xl font-semibold text-em flex items-center gap-2 leading-tight"><BookHeart className="text-gold shrink-0" size={22} strokeWidth={1.6} />Muhāsabah</h2>
        <span className="text-sm text-rich whitespace-nowrap">{tr("mupage.inMonth", { n: st.month, month: fmtMonthName(t, lang) })}</span>
      </div>
      {last ? <p className="text-sm">{tr("mupage.lastDone")}: <Link to={`/muhasabah/dagbok?id=${last.id}`} className="text-em underline underline-offset-2">{entryTitle(last)}</Link> ({shortDay(last.date)})</p> : <p className="text-sm">{tr("mupage.noDone")}</p>}
      {goals.length > 0 && <><p className="font-semibold text-em mt-3 text-sm">{tr("mupage.activeGoals")}</p><ul className="text-sm list-disc pl-5">{goals.map((g) => <li key={g.id}>{g.title}</li>)}</ul></>}
      <Link to={draft ? `/muhasabah/dagens?id=${draft.id}` : "/muhasabah/dagens"} className="btn btn-em w-full mt-3" data-testid="journey-muhasabah-continue"><PenLine size={17} /> {draft ? tr("mupage.continueRefl") : tr("mucomp.navToday")}</Link>
      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 mt-3 text-sm">
        <Link to="/muhasabah/dagbok" className="text-rich underline underline-offset-2">{tr("mupage.lDiary")}</Link>
        <Link to="/muhasabah/kalender" className="text-rich underline underline-offset-2">{tr("mupage.lCalendar")}</Link>
        <Link to="/muhasabah/ukentlig" className="text-rich underline underline-offset-2">{tr("mupage.lWeekly")}</Link>
        <Link to="/muhasabah/mal" className="text-rich underline underline-offset-2">{tr("mupage.lGoals")}</Link>
      </div>
    </section>
  );
}

// ───────── Mentor: delte refleksjoner (bare lesing) ─────────
export function SharedEntries({ entries }) {
  const { t } = useI18n();
  if (!entries || !entries.length) return <div className="card-parch p-6 text-center" data-testid="mentor-mu-empty"><Lock className="mx-auto text-gold" size={28} /><p className="mt-2">{t("mupage.sharedNone")}</p><p className="text-sm text-rich mt-1">{t("mupage.sharedPrivate")}</p></div>;
  return (
    <div className="space-y-4" data-testid="mentor-mu-list">
      <p className="text-sm text-ivory/80"><Lock size={14} className="inline -mt-0.5 mr-1" />{t("mupage.sharedBy")}</p>
      {entries.map((e) => (
        <article key={e.id} className="card-parch p-5" data-testid="mentor-mu-entry">
          <p className="font-display text-2xl font-semibold text-em">{entryTitle(e)}</p>
          <EntryMeta entry={e} />
          <div className="goldline my-3" />
          <EntryBody entry={e} />
        </article>
      ))}
    </div>
  );
}

