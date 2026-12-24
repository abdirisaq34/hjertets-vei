// Mentorpanel (referansebilde 2). Kun lesetilgang. Databasen (RLS) bestemmer hva
// som returneres; panelet viser i tillegg bare kategorier brukeren har godkjent.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ShieldCheck, Users, HeartPulse, BookOpen, GraduationCap, Search, Filter, Eye, EyeOff, Lock, Check, RefreshCw, NotebookPen, CalendarCheck, Clock, LayoutGrid, ArrowLeft, AlertTriangle, Loader2, LogIn, BookHeart } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { sharedView, stats, planView, recentActivity, analysisSeries, consentCats, filterNotes } from "../journey/model";
import { useI18n, getModuleNow as getModule, fmtMean1 as fmtMean } from "../i18n";
import { Avatar, Bar, Card, Empty, fmtDate, fmtDateTime, relDay } from "../components/Journey";
import { ModuleProgressList, QuizHistory } from "./MyJourney";
import { CompareView, TrendView, HistoryDisclaimer } from "./AnalysisHistory";
import { NoteBody, noteContext } from "../components/NoteEditor";
import { levelName, levelInk } from "../components/AnalysisViz";
import { IMG } from "../data/images";
import { useMuhasabah } from "../muhasabah/MuhasabahProvider";
import { SharedEntries } from "./Muhasabah";

const PAGE = 6;

function Locked({ what }) {
  const { t } = useI18n();
  return <div className="text-center py-8" data-testid="mentor-locked"><Lock className="mx-auto text-gold" size={30} /><p className="font-display text-xl text-em mt-2">{t("mentor.notShared")}</p><p className="text-sm text-ink/75">{t("mentor.noAccessTo", { what })}</p></div>;
}

function Gate({ children }) {
  const { t } = useI18n();
  const { auth, canLogin } = useJourney();
  if (auth.status === "loading") return <div className="max-w-xl mx-auto my-20 card-parch p-10 text-center"><Loader2 className="mx-auto animate-spin text-gold" /><p className="mt-3">{t("mentor.loading")}</p></div>;
  if (!auth.isUser) return (
    <div className="max-w-xl mx-auto my-20 card-parch p-10 text-center" data-testid="mentor-login-required">
      <ShieldCheck className="mx-auto text-gold" size={44} strokeWidth={1.4} />
      <h1 className="font-display text-4xl text-em mt-3">{t("nav.mentor")}</h1>
      <p className="mt-3">{t("mentor.loginRequired")}</p>
      {canLogin && <Link to="/logg-inn" className="btn btn-em mt-6"><LogIn size={18} /> {t("nav.login")}</Link>}
    </div>
  );
  if (!auth.isMentor) return (
    <div className="max-w-xl mx-auto my-20 card-parch p-10 text-center" data-testid="mentor-forbidden">
      <Lock className="mx-auto text-gold" size={44} strokeWidth={1.4} />
      <h1 className="font-display text-4xl text-em mt-3">{t("mentor.noAccess")}</h1>
      <p className="mt-3">{t("mentor.onlyMentors")}</p>
      <Link to="/min-reise" className="btn btn-em mt-6">{t("mentor.toJourney")}</Link>
    </div>
  );
  return children;
}

function summarize(u) {
  const v = sharedView(u.state);
  const c = v.consent;
  const st = stats(v);
  const pv = c.enabled && c.plans ? planView(v) : null;
  return { ...u, v, c, st, pv };
}

const TABS = [
  ["oversikt", "mentor.tabOverview", LayoutGrid],
  ["moduler", "nav.modules", BookOpen, "progress"],
  ["tester", "mentor.tabTests", GraduationCap, "quizzes"],
  ["notater", "mentor.tabNotes", NotebookPen, "notes"],
  ["analyse", "nav.analysis", HeartPulse, "analyses"],
  ["plan", "journey.navPlan", CalendarCheck, "plans"],
  ["aktivitet", "mentor.tabActivity", Clock],
  ["muhasabah", "mentor.tabMuhasabah", BookHeart],
];

function UserDetail({ u, onBack }) {
  const { t } = useI18n();
  const [tab, setTab] = useState("oversikt");
  const c = u.c, v = u.v;
  const can = (k) => c.enabled && c[k];
  const mu = u.mu || [];
  const series = analysisSeries(v);
  const notes = filterNotes(v.notes, {});
  const act = recentActivity(v, 12);
  return (
    <section className="card-parch p-4 sm:p-6 min-w-0" data-testid="mentor-user-detail">
      <button className="lg:hidden text-sm text-rich inline-flex items-center gap-1 mb-2" onClick={onBack}><ArrowLeft size={15} /> {t("mentor.back")}</button>
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={u.name} src={u.avatar} size={58} />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-3xl font-semibold text-em leading-tight break-words" data-testid="mentor-user-name">{u.name}</h2>
          <p className="text-ink/75 break-all">{u.email}</p>
          <div className="flex flex-wrap gap-2 mt-2 text-sm">
            {c.enabled ? <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#e3f0e4] border border-[#2f7a5a]/40 text-[#1f5a40]"><Check size={14} /> {t("mentor.hasConsent")}</span> : <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-gold/50"><Lock size={13} /> {t("mentor.noConsent")}</span>}
            {c.consentedAt && c.enabled && <span className="px-2.5 py-0.5 rounded-full border border-gold/40 bg-white/60">{t("mentor.consentGiven", { date: fmtDate(c.consentedAt) })}</span>}
            <span className="px-2.5 py-0.5 rounded-full border border-gold/40 bg-white/60">{t("account.registered", { date: fmtDate(u.createdAt) })}</span>
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-gold/50 bg-[#f7eedb] p-3 mt-4 flex gap-3" data-testid="mentor-consent-summary">
        <ShieldCheck className="text-gold shrink-0" size={22} />
        <div className="text-sm"><p className="font-semibold text-em">{t("mentor.consentTitle")}</p>
          <p>{c.enabled ? t("mentor.grantedTo", { list: consentCats().filter(([k]) => c[k]).map(([, l]) => l.toLowerCase()).join(", ") || t("mentor.noCats") }) : t("mentor.notEnabled")}</p></div>
      </div>
      <div className="flex flex-wrap gap-1.5 mt-4 border-b border-gold/40 pb-2" role="tablist">
        {TABS.map(([k, l, I, cat]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border transition-colors ${tab === k ? "bg-em text-champ border-em" : "bg-white/60 border-gold/40 hover:bg-white"}`} data-testid={`mentor-tab-${k}`}>
            <I size={15} />{t(l)}{cat && !can(cat) && <Lock size={12} className="opacity-60" />}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {tab === "oversikt" && (
          <div className="space-y-4">
            {can("progress") ? (
              <div className="panel bg-white/60 p-4">
                <div className="flex justify-between items-baseline"><p className="font-display text-xl font-semibold text-em">{t("mj.learning")}</p><p className="font-semibold">{u.st.overallPct} %</p></div>
                <Bar value={u.st.overallPct} className="mt-2" tone="green" />
                <p className="text-sm text-rich mt-1">{t("mentor.progressLine", { md: u.st.modulesDone, mt: u.st.modulesTotal, ld: u.st.lessonsDone, lt: u.st.lessonsTotal })}</p>
              </div>
            ) : <Locked what={t("mentor.wProgress")} />}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
              {[[BookOpen, can("progress") ? `${u.st.modulesDone} / 11` : "–", t("mentor.modulesDone")], [NotebookPen, can("notes") ? u.v.notes.length : "–", t("mentor.sharedNotes")], [HeartPulse, can("analyses") ? u.v.analyses.length : "–", t("mj.statAnalyses")], [CalendarCheck, u.pv ? t("mentor.daySlash", { n: u.pv.current.n }) : "–", t("journey.navPlan")]].map(([I, n, l]) => (
                <div key={l} className="panel bg-white/60 p-3 flex items-center gap-2"><I className="text-gold shrink-0" size={24} /><div><p className="font-display text-xl font-bold text-em leading-none">{n}</p><p className="text-xs text-ink/75">{l}</p></div></div>
              ))}
            </div>
            {act.length > 0 && <div><p className="font-display text-xl font-semibold text-em">{t("mj.activity")}</p><ul className="mt-1 space-y-1 text-sm">{act.slice(0, 5).map((e, k) => <li key={k} className="flex justify-between gap-3 border-b border-gold/15"><span>{e.text}</span><span className="text-rich whitespace-nowrap">{relDay(e.at)}</span></li>)}</ul></div>}
          </div>
        )}
        {tab === "moduler" && (can("progress") ? <ModuleProgressList s={v} readOnly /> : <Locked what={t("mentor.wModules")} />)}
        {tab === "tester" && (can("quizzes") ? <QuizHistory s={v} readOnly /> : <Locked what={t("mentor.wQuizzes")} />)}
        {tab === "notater" && (can("notes") ? (notes.length ? (
          <ul className="space-y-3" data-testid="mentor-notes">{notes.map((n) => <li key={n.id} className="panel bg-white/60 p-4"><p className="font-display text-xl font-semibold text-em">{n.title || t("lesson.untitled")}</p><p className="text-xs text-rich">{noteContext(n)} · {fmtDateTime(n.updatedAt)}</p><NoteBody body={n.body} className="mt-2" /></li>)}</ul>
        ) : <Empty icon={NotebookPen} title={t("mentor.noNotes")}>{t("mentor.privateNever")}</Empty>) : <Locked what={t("mentor.wNotes")} />)}
        {tab === "analyse" && (can("analyses") ? (series.length ? (
          <div className="space-y-4">
            <HistoryDisclaimer />
            <ul className="divide-y divide-gold/25">{[...series].reverse().map((x) => <li key={x.id} className="py-2"><p className="font-semibold text-em">{fmtDate(x.date)}</p><p className="text-sm">{x.an.priorities.map((cat) => { const r = x.an.results.find((y) => y.cat === cat); return <span key={cat} className="mr-3 whitespace-nowrap">{getModule(cat).name}: <span style={{ color: levelInk(r.li) }}>{levelName(r.li).toLowerCase()} ({fmtMean(r.mean)})</span></span>; })}</p></li>)}</ul>
            {series.length > 1 && <><CompareView series={series} readOnly /><TrendView series={series} /></>}
          </div>
        ) : <Empty icon={HeartPulse} title={t("mj.noAnalysisYet")} />) : <Locked what={t("mentor.wAnalyses")} />)}
        {tab === "plan" && (can("plans") ? (u.pv ? (
          <div data-testid="mentor-plan">
            <p className="text-sm"><b>{t("mentor.activePlan")}</b> {t("mentor.planLine", { date: fmtDate(u.pv.record.startedAt), name: getModule(u.pv.plan.primary).name, done: u.pv.done, pct: u.pv.pct })}</p>
            <Bar value={u.pv.pct} className="mt-2" tone="green" />
            <div className="grid grid-cols-10 gap-1 mt-3">{u.pv.plan.days.map((d) => <span key={d.id} title={t("mj.day", { n: d.n })} className={`aspect-square rounded-full grid place-items-center text-[11px] border ${u.pv.record.checks[d.id] ? "bg-[#2f7a5a] border-[#2f7a5a] text-ivory" : "border-gold/50"}`}>{d.n}</span>)}</div>
            <p className="font-display text-xl font-semibold text-em mt-4">{t("mentor.reflections")}</p>
            {Object.keys(u.pv.record.reflections).length ? <ul className="mt-1 space-y-2">{u.pv.plan.days.filter((d) => u.pv.record.reflections[d.id]).map((d) => <li key={d.id} className="panel bg-white/60 p-3 text-sm"><b>{t("mj.day", { n: d.n })}:</b> <i>{d.reflect}</i><p className="mt-1">{u.pv.record.reflections[d.id].body}</p></li>)}</ul> : <p className="text-sm text-ink/75">{t("mentor.noReflections")}</p>}
          </div>
        ) : <Empty icon={CalendarCheck} title={t("mj.noPlan")} />) : <Locked what={t("mentor.wPlan")} />)}
        {tab === "muhasabah" && <SharedEntries entries={mu} />}
        {tab === "aktivitet" && (act.length ? <ul className="space-y-1.5 text-sm" data-testid="mentor-activity">{act.map((e, k) => <li key={k} className="flex justify-between gap-3 border-b border-gold/15 pb-1"><span>{e.text}</span><span className="text-rich whitespace-nowrap">{relDay(e.at)}</span></li>)}</ul> : <p className="text-sm text-ink/75">{t("mentor.noActivity")}</p>)}
      </div>
      <div className="rounded-xl border border-gold/50 bg-white/50 p-3 mt-5 flex gap-3 text-sm"><Lock className="text-gold shrink-0" size={20} /><p><b>{t("mentor.privacyTitle")}</b> {t("mentor.privacyText")}</p></div>
    </section>
  );
}

function Panel() {
  const { t } = useI18n();
  const { loadMentor, auth } = useJourney();
  const { loadShared } = useMuhasabah();
  const [users, setUsers] = useState(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [f, setF] = useState("alle");
  const [page, setPage] = useState(0);
  const [params, setParams] = useSearchParams();
  const sel = params.get("bruker");
  const load = useCallback(async () => {
    setErr(""); setUsers(null);
    try {
      // Muhāsabah: bare refleksjoner brukeren eksplisitt har delt med denne mentoren (RLS).
      const [list, shared] = await Promise.all([loadMentor(), loadShared().catch(() => ({}))]);
      setUsers(list.map((x) => ({ ...x, mu: shared[x.id] || [] })));
    } catch { setErr("mentor.loadError"); setUsers([]); }
  }, [loadMentor, loadShared]);
  useEffect(() => { load(); }, [load]);
  const all = useMemo(() => (users || []).map(summarize), [users]);
  const list = all.filter((u) => (f === "alle" || (f === "samtykke" ? u.c.enabled : !u.c.enabled)) && `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase().trim()));
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const shown = list.slice(page * PAGE, page * PAGE + PAGE);
  const selected = all.find((u) => u.id === sel);
  const open = (id) => { const p = new URLSearchParams(params); if (id) p.set("bruker", id); else p.delete("bruker"); setParams(p); };
  const S = {
    total: all.length,
    consent: all.filter((u) => u.c.enabled).length,
    none: all.filter((u) => !u.c.enabled).length,
    modules: all.filter((u) => u.c.enabled && u.c.progress).reduce((t, u) => t + u.st.modulesDone, 0),
    plans: all.filter((u) => u.pv).length,
  };
  return (
    <div className="relative" data-testid="mentor-panel">
      <div className="hidden 2xl:block absolute top-0 bottom-0 left-0 w-[14%] tone"><img src={IMG.hero} alt="" /></div>
      <div className="hidden 2xl:block absolute top-0 bottom-0 left-0 w-[14%] bg-gradient-to-r from-transparent to-forest" />
      <div className="relative max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 py-6 2xl:pl-[12%]">
        <header className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3"><ShieldCheck className="text-champ" size={40} strokeWidth={1.4} /><div><h1 className="font-display text-4xl sm:text-5xl text-champ font-semibold leading-none">{t("nav.mentor")}</h1><p className="text-ivory/80">{t("mentor.sub")}{auth.mode === "demo" ? ` · ${t("mentor.demoUsers")}` : ""}</p></div></div>
          <button className="btn btn-ghost !py-2" onClick={load} data-testid="mentor-refresh"><RefreshCw size={16} /> {t("mentor.refresh")}</button>
        </header>
        <div className={`grid gap-5 items-start ${selected ? "lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" : ""}`}>
          <section className={`card-parch p-4 sm:p-6 min-w-0 ${selected ? "hidden lg:block" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="font-display text-3xl sm:text-4xl font-semibold text-em">{t("mentor.usersTitle")}</h2><p className="text-ink/80">{t("mentor.usersSub")}</p></div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white/60 px-3 py-1.5 text-sm"><Users size={16} className="text-gold" /> <b data-testid="mentor-count">{S.total}</b> {t("mentor.registeredUsersLc")}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2.5 mt-4" data-testid="mentor-stats">
              {[[Users, S.total, t("mentor.registeredUsers"), "ms-total"], [Check, S.consent, t("mentor.hasConsent"), "ms-consent"], [Lock, S.none, t("mentor.withoutConsent"), "ms-none"], [GraduationCap, S.modules, t("mentor.modulesShared"), "ms-modules"], [CalendarCheck, S.plans, t("mentor.plansShared"), "ms-plans"]].map(([I, n, l, tid]) => (
                <div key={tid} className="panel bg-white/60 p-3 text-center"><I className="mx-auto text-gold" size={26} strokeWidth={1.5} /><p className="font-display text-3xl font-bold text-em leading-none mt-1" data-testid={tid}>{n}</p><p className="text-xs text-ink/80 leading-tight mt-1">{l}</p></div>
              ))}
            </div>
            <div className="grid sm:grid-cols-[minmax(0,1fr)_200px] gap-2 mt-4">
              <label className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-rich" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={t("mentor.searchPh")} className="w-full rounded-lg border border-gold/50 bg-white/80 pl-9 pr-3 py-2 text-sm" aria-label={t("mentor.searchLabel")} data-testid="mentor-search" /></label>
              <label className="relative"><Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-rich" /><select value={f} onChange={(e) => { setF(e.target.value); setPage(0); }} className="w-full rounded-lg border border-gold/50 bg-white/80 pl-8 pr-2 py-2 text-sm" aria-label={t("mentor.filterLabel")} data-testid="mentor-filter"><option value="alle">{t("mentor.allUsers")}</option><option value="samtykke">{t("mentor.withConsent")}</option><option value="uten">{t("mentor.withoutConsentShort")}</option></select></label>
            </div>
            {err && <p className="text-sm text-[#9b3b2b] mt-3 flex gap-2" role="alert"><AlertTriangle size={16} />{t(err)}</p>}
            {users === null ? <p className="py-10 text-center"><Loader2 className="inline animate-spin text-gold" /> {t("mentor.fetching")}</p> : list.length === 0 ? <Empty icon={Users} title={all.length ? t("mentor.noHits") : t("mentor.noUsers")} /> : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm min-w-[640px]" data-testid="mentor-table">
                  <thead><tr className="text-left text-xs text-rich border-b border-gold/40"><th className="py-2 font-normal">{t("mentor.colUser")}</th><th className="font-normal">{t("mentor.colConsent")}</th><th className="font-normal">{t("mentor.colProgress")}</th><th className="font-normal">{t("mentor.colPlan")}</th><th className="font-normal">{t("mentor.colLast")}</th><th /></tr></thead>
                  <tbody>
                    {shown.map((u) => (
                      <tr key={u.id} className={`border-b border-gold/20 last:border-0 ${sel === u.id ? "bg-champ/25" : ""}`} data-testid="mentor-row">
                        <td className="py-2.5 pr-2"><div className="flex items-center gap-2 min-w-0"><Avatar name={u.name} src={u.avatar} size={34} /><div className="min-w-0"><p className="font-semibold text-em truncate">{u.name}</p><p className="text-xs text-ink/70 truncate">{u.email}</p><p className="text-[11px] text-rich/70">{t("account.registered", { date: fmtDate(u.createdAt, { day: "numeric", month: "short", year: "numeric" }) })}</p></div></div></td>
                        <td>{u.c.enabled ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#e3f0e4] text-[#1f5a40] text-xs border border-[#2f7a5a]/40"><Check size={12} /> {t("mentor.allowed")}</span> : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border border-gold/50"><Lock size={11} /> {t("mentor.notAllowed")}</span>}</td>
                        <td className="pr-2">{u.c.enabled && u.c.progress ? <div className="min-w-[120px]"><span className="text-xs">{t("mentor.pctModules", { pct: u.st.overallPct, n: u.st.modulesDone, total: 11 })}</span><Bar value={u.st.overallPct} tone="green" className="mt-1" /></div> : <span className="text-xs text-ink/50 inline-flex items-center gap-1"><Lock size={11} /> {t("mentor.hidden")}</span>}</td>
                        <td className="text-xs">{u.c.enabled && u.c.plans ? (u.pv ? t("mentor.dayLine", { n: u.pv.current.n, done: u.pv.done }) : t("mentor.noneActive")) : <span className="text-ink/50 inline-flex items-center gap-1"><Lock size={11} /> {t("mentor.hidden")}</span>}</td>
                        <td className="text-xs whitespace-nowrap">{relDay(u.lastSeen)}</td>
                        <td className="text-right">{u.c.enabled || u.mu.length ? <button className="btn btn-em !py-1 !px-3 text-xs" onClick={() => open(u.id)} data-testid="mentor-view"><Eye size={14} /> {t("mentor.view")}</button> : <span className="inline-flex items-center gap-1 text-xs text-ink/50 px-3"><EyeOff size={14} /> {t("mentor.view")}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 text-sm">
                  <span>{t("mentor.showing", { from: page * PAGE + 1, to: Math.min(list.length, (page + 1) * PAGE), n: list.length })}</span>
                  <div className="flex gap-1">{Array.from({ length: pages }, (_, k) => <button key={k} onClick={() => setPage(k)} className={`w-8 h-8 rounded-lg border ${k === page ? "bg-em text-champ border-em" : "border-gold/50 bg-white/60"}`} aria-label={t("mentor.page", { n: k + 1 })}>{k + 1}</button>)}</div>
                </div>
              </div>
            )}
          </section>
          {selected && <UserDetail key={selected.id} u={selected} onBack={() => open(null)} />}
        </div>
      </div>
    </div>
  );
}

export default function MentorPanel() {
  return <Gate><Panel /></Gate>;
}
