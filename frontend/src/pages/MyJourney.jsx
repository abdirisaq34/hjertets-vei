// «Min reise»: personlig dashbord (referansebilde 3) og undersidene for moduler,
// tester, bokmerker og utvikling.
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, PlayCircle, GraduationCap, CalendarCheck, NotebookPen, HeartPulse, Bookmark, Users, Clock, ChevronLeft, ChevronRight, ArrowRight, Check, Trophy, Trash2, LineChart, Award, ChevronDown, Settings, FileText, HeartHandshake } from "lucide-react";
import { MuhasabahJourneyCard } from "./Muhasabah";
import { useJourney } from "../journey/JourneyProvider";
import { stats, allProgress, moduleProgress, continueTarget, recentActivity, planView, latestAnalysis, sortedAnalyses, learningTimeline, analysisSeries, quizInfo, ops, getCatalog, consentCats, getCatalogModule, statusLabel, bookmarkTitle } from "../journey/model";
import { analyze } from "../data/analysis";
import { useI18n, getModuleNow as getModule, fmtMean1 as fmtMean } from "../i18n";
import { JourneyShell, Card, StatTile, Bar, StatusPill, MoreLink, Empty, GuestNotice, relDay, fmtDate, fmtDateTime } from "../components/Journey";
import { TimeChart, SERIES_COLORS } from "../components/Charts";
import { levelName, levelInk } from "../components/AnalysisViz";

const ACT_ICON = { lesson: Check, "quiz-pass": Trophy, quiz: GraduationCap, note: FileText, analysis: HeartPulse, bookmark: Bookmark, plan: CalendarCheck };

export function StatRow({ s }) {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7 gap-3" data-testid="journey-stats">
      <StatTile icon={BookOpen} value={`${s.modulesDone} / ${s.modulesTotal}`} label={t("mj.statModules")} to="/min-reise/moduler" testid="stat-modules" />
      <StatTile icon={PlayCircle} value={`${s.lessonsDone} / ${s.lessonsTotal}`} label={t("mj.statLessons")} to="/min-reise/moduler" testid="stat-lessons" />
      <StatTile icon={GraduationCap} value={`${s.testsPassed} / ${s.testsTotal}`} label={t("mj.statTests")} to="/min-reise/tester" testid="stat-tests" />
      <StatTile icon={CalendarCheck} value={`${s.planDays} / ${s.planTotal}`} label={t("mj.statPlan")} to="/hjerteanalyse/slagplan" testid="stat-plan" />
      <StatTile icon={NotebookPen} value={s.notes} label={t("mj.statNotes")} to="/min-reise/notater" testid="stat-notes" />
      <StatTile icon={HeartPulse} value={s.analyses} label={t("mj.statAnalyses")} to="/hjerteanalyse/historikk" testid="stat-analyses" />
      <StatTile icon={Bookmark} value={s.bookmarks} label={t("mj.statBookmarks")} to="/min-reise/bokmerker" testid="stat-bookmarks" />
    </div>
  );
}

function ContinueCard({ s }) {
  const { t } = useI18n();
  const ct = continueTarget(s);
  const p = ct.progress;
  return (
    <Card icon={BookOpen} title={t("mj.continueTitle")} id="journey-continue">
      <div className="flex gap-4 items-center">
        <div className="tone arch w-24 sm:w-28 aspect-[4/5] border border-gold/60 shrink-0"><img src={p.module.img} alt="" /></div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl font-semibold text-em leading-tight">{t("pages.moduleDash", { n: p.module.code, name: p.module.name })}</p>
          {ct.lesson && <p className="text-sm text-ink/80">{t("mj.lessonOf", { unit: p.module.unit, n: ct.lesson.n, total: p.total, title: ct.lesson.title })}</p>}
          <Bar value={p.pct} tone="gold" className="mt-2" label={t("mj.moduleProgress")} />
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
            <span className="text-sm text-rich" data-testid="continue-pct">{t("mj.pctDone", { pct: p.pct })}{ct.at ? ` · ${relDay(ct.at).toLowerCase()}` : ""}</span>
            <Link to={ct.path} className="btn btn-em !py-2" data-testid="continue-button"><PlayCircle size={18} /> {ct.fromLast ? t("mj.continue") : t("mj.start")}</Link>
          </div>
        </div>
      </div>
    </Card>
  );
}

function ModulesCard({ s, limit = 5 }) {
  const { t } = useI18n();
  const prog = allProgress(s);
  const started = prog.filter((p) => p.started || p.completed);
  const list = (started.length >= limit ? started : [...started, ...prog.filter((p) => !p.started)]).slice(0, limit);
  return (
    <Card icon={BookOpen} title={t("mj.modulesTitle")} action={<MoreLink to="/min-reise/moduler">{t("mj.seeAll")}</MoreLink>} id="journey-modules">
      <ul className="space-y-2">
        {list.map((p) => (
          <li key={p.module.id}>
            <Link to={`/moduler/${p.module.id}`} className="grid grid-cols-[34px_minmax(0,1fr)_72px_58px] sm:grid-cols-[34px_minmax(0,1fr)_120px_64px] items-center gap-2 hover:text-gold">
              <span className="text-xs font-semibold text-center rounded-md border border-gold/50 bg-white/60 py-0.5">{p.module.code}</span>
              <span className="truncate text-[.95rem]">{p.module.name} <span className="text-rich/70 text-sm">({p.module.short.toLowerCase()})</span></span>
              <Bar value={p.pct} tone={p.completed ? "green" : "gold"} label={t("mj.progressOf", { name: p.module.name })} />
              <span className="text-sm text-right tabular-nums whitespace-nowrap flex items-center justify-end gap-1">{p.completed ? <Check size={15} className="text-[#2f7a5a]" /> : null}{p.pct} %</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="text-center mt-3"><MoreLink to="/min-reise/moduler">{t("mj.seeAllN", { n: getCatalog().length })}</MoreLink></div>
    </Card>
  );
}

function AnalysisCard({ s }) {
  const { t } = useI18n();
  const list = sortedAnalyses(s);
  const a = list[0];
  if (!a) return (
    <Card icon={HeartPulse} title="Hjerteanalyse" id="journey-analysis">
      <Empty icon={HeartPulse} title={t("mj.noAnalysisYet")} action={<Link to="/hjerteanalyse" className="btn btn-em !py-2">{t("mj.takeAnalysis")}</Link>}>{t("mj.analysisPitch")}</Empty>
    </Card>
  );
  const an = analyze(a.answers, a.date);
  const top = an.priorities.map((c) => an.results.find((r) => r.cat === c));
  return (
    <Card icon={HeartPulse} title="Hjerteanalyse" action={<MoreLink to="/hjerteanalyse/historikk" testid="journey-analysis-history">{t("mj.seeHistory")}</MoreLink>} id="journey-analysis">
      <p className="text-sm text-rich flex items-center gap-2"><CalendarCheck size={15} /> {t("mj.lastAnalysis", { date: fmtDate(a.date) })}</p>
      <div className="panel p-3 mt-2">
        <p className="text-xs uppercase tracking-wider text-gold">{an.maintenance ? t("mj.maintainArea") : t("mj.priorityAreas")}</p>
        <ul className="mt-1 space-y-1">
          {top.map((r) => <li key={r.cat} className="flex items-center justify-between gap-2"><span className="font-display text-lg font-semibold text-em">{getModule(r.cat).name}</span><span className="text-sm font-semibold whitespace-nowrap" style={{ color: levelInk(r.li) }}>{levelName(r.li)} · {fmtMean(r.mean)}</span></li>)}
        </ul>
        <Link to={`/hjerteanalyse/rapport?id=${a.id}`} className="btn btn-line !py-1.5 !px-4 text-sm mt-2" data-testid="journey-analysis-open">{t("mj.seeReport")}</Link>
      </div>
      {list.length > 1 && (
        <div className="mt-3">
          <p className="text-sm font-semibold text-em">{t("mj.earlier")}</p>
          <ul className="divide-y divide-gold/25">
            {list.slice(1, 4).map((x) => { const xa = analyze(x.answers, x.date); const c = xa.priorities[0]; return <li key={x.id}><Link to={`/hjerteanalyse/rapport?id=${x.id}`} className="flex items-center justify-between gap-2 py-1.5 text-sm hover:text-gold"><span className="whitespace-nowrap">{fmtDate(x.date)}</span><span className="truncate min-w-0">{c ? `${getModule(c).name} – ${levelName(xa.results.find((r) => r.cat === c).li)}` : ""}</span><ChevronRight size={15} className="text-gold shrink-0" /></Link></li>; })}
          </ul>
        </div>
      )}
      <p className="text-[11px] text-rich/70 mt-2">{t("mj.notDiagnosis")}</p>
    </Card>
  );
}

function PlanCard({ s }) {
  const { t } = useI18n();
  const { dispatch } = useJourney();
  const pv = planView(s);
  const [offset, setOffset] = useState(0);
  if (!pv) return (
    <Card icon={CalendarCheck} title={t("journey.navPlan")} id="journey-plan">
      <Empty icon={CalendarCheck} title={t("mj.noPlan")}>{t("mj.noPlanText")}</Empty>
    </Card>
  );
  const d = pv.current, rec = pv.record, done = !!rec.checks[d.id];
  const start = Math.max(1, Math.min(pv.plan.days.length - 5, d.n - 2 + offset));
  const dots = pv.plan.days.slice(start - 1, start + 5);
  return (
    <Card icon={CalendarCheck} title={t("journey.navPlan")} action={<span className="text-sm font-semibold text-em whitespace-nowrap" data-testid="journey-plan-day">{t("mj.dayOf", { n: d.n, total: 30 })}</span>} id="journey-plan">
      <p className="font-semibold text-em">{t("mj.focus", { name: getModule(pv.plan.primary).name, short: getModule(pv.plan.primary).short })}</p>
      <p className="text-[.97rem] mt-1">{d.action}</p>
      <label className="flex items-center gap-2 mt-2 text-sm cursor-pointer">
        <input type="checkbox" checked={done} onChange={() => dispatch(ops.check(rec.id, d.id, !done))} className="w-5 h-5 accent-[#104536]" data-testid="journey-plan-check" />
        {t("mj.didToday")}
      </label>
      <div className="flex items-center gap-1 sm:gap-2 mt-3">
        <button className="iconbtn !w-8 !h-8 !text-em !border-gold/60" onClick={() => setOffset(offset - 6)} disabled={start <= 1} aria-label={t("mj.earlierDays")}><ChevronLeft size={16} /></button>
        <div className="flex-1 grid grid-cols-6 gap-1">
          {dots.map((x) => { const on = !!rec.checks[x.id], cur = x.n === d.n; return (
            <Link key={x.id} to={`/hjerteanalyse/slagplan?id=${rec.id}`} className="flex flex-col items-center text-xs" aria-label={t(on ? "mj.dayDone" : "mj.day", { n: x.n })}>
              <span className={`w-9 h-9 rounded-full grid place-items-center border ${on ? "bg-[#2f7a5a] border-[#2f7a5a] text-ivory" : cur ? "bg-champ border-gold text-em font-bold ring-2 ring-gold/40" : "border-gold/60 text-em bg-white/50"}`}>{on ? <Check size={16} /> : x.n}</span>
              <span className="mt-0.5 text-rich">{x.n}</span>
            </Link>); })}
        </div>
        <button className="iconbtn !w-8 !h-8 !text-em !border-gold/60" onClick={() => setOffset(offset + 6)} disabled={start + 5 >= pv.plan.days.length} aria-label={t("mj.laterDays")}><ChevronRight size={16} /></button>
      </div>
      <div className="flex items-center gap-3 mt-3"><Bar value={pv.pct} label={t("mj.planProgress")} className="flex-1" /><span className="text-sm tabular-nums">{pv.pct} %</span></div>
      <Link to="/hjerteanalyse/slagplan" className="btn btn-em w-full mt-3" data-testid="journey-plan-open">{t("mj.seePlan")} <ArrowRight size={18} /></Link>
    </Card>
  );
}

function MentorCard({ s }) {
  const { t } = useI18n();
  const { auth } = useJourney();
  const c = s.consent;
  return (
    <Card icon={Users} title={t("account.mentorTitle")} id="journey-mentor">
      {!auth.isUser ? (
        <p className="text-sm text-ink/80">{t("mj.mentorLogin")}</p>
      ) : (
        <>
          <div className="flex gap-3 items-start rounded-xl border border-gold/50 bg-white/60 p-3">
            <span className={`w-9 h-9 rounded-full grid place-items-center shrink-0 ${c.enabled ? "bg-[#2f7a5a] text-ivory" : "bg-[#e9dfc8] text-ink/60"}`}>{c.enabled ? <Check size={18} /> : <Users size={17} />}</span>
            <div><p className="font-semibold text-em" data-testid="journey-mentor-status">{c.enabled ? t("mj.consentGiven") : t("account.consentOff")}</p><p className="text-sm text-ink/80">{c.enabled ? t("mj.mentorSees") : t("mj.noMentorData")}</p></div>
          </div>
          {c.enabled && (
            <ul className="mt-2 space-y-1 text-sm">
              {consentCats().map(([k, l]) => <li key={k} className={`flex gap-2 ${c[k] ? "" : "text-ink/45 line-through"}`}><Check size={16} className={c[k] ? "text-[#2f7a5a]" : "text-ink/30"} />{l}</li>)}
            </ul>
          )}
        </>
      )}
      <div className="text-center mt-3"><Link to="/konto" className="btn btn-line !py-1.5 text-sm" data-testid="journey-mentor-manage"><Settings size={16} /> {t("mj.manageConsent")}</Link></div>
    </Card>
  );
}

function NotesCard({ s }) {
  const { t } = useI18n();
  const recent = [...s.notes].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 3);
  return (
    <Card id="journey-notes">
      <Link to="/min-reise/notater" className="flex items-center justify-between gap-3 group"><span className="font-display text-2xl font-semibold text-em flex items-center gap-2"><NotebookPen className="text-gold" size={22} /> {t("journey.navNotes")}</span><span className="text-sm text-rich flex items-center gap-1">{t("mj.nNotes", { n: s.notes.length })} <ChevronRight size={16} /></span></Link>
      {recent.length > 0 && <ul className="mt-2 divide-y divide-gold/20">{recent.map((n) => { const m = getCatalogModule(n.moduleId); return <li key={n.id}><Link to={`/min-reise/notater?notat=${n.id}`} className="block py-1.5 hover:text-gold"><span className="font-semibold text-em text-[.95rem]">{n.title || t("lesson.untitled")}</span><span className="block text-xs text-rich">{m ? t("pages.moduleDash", { n: m.code, name: m.name }) : ""} · {relDay(n.updatedAt)}</span></Link></li>; })}</ul>}
      <div className="goldline my-3" />
      <Link to="/min-reise/bokmerker" className="flex items-center justify-between gap-3"><span className="font-display text-2xl font-semibold text-em flex items-center gap-2"><Bookmark className="text-gold" size={22} /> {t("journey.navBookmarks")}</span><span className="text-sm text-rich flex items-center gap-1">{t("mj.nBookmarks", { n: s.bookmarks.length })} <ChevronRight size={16} /></span></Link>
    </Card>
  );
}

function ActivityCard({ s }) {
  const { t } = useI18n();
  const ev = recentActivity(s, 6);
  return (
    <Card icon={Clock} title={t("mj.activity")} id="journey-activity">
      {ev.length === 0 ? <p className="text-sm text-ink/75">{t("mj.activityEmpty")}</p> : (
        <ul className="space-y-2">
          {ev.map((e, k) => { const I = ACT_ICON[e.kind] || Check; return <li key={k}><Link to={e.to} className="grid grid-cols-[20px_minmax(0,1fr)_auto] gap-2 items-start text-sm hover:text-gold"><I size={16} className="text-[#2f7a5a] mt-0.5" /><span>{e.text}</span><span className="text-rich whitespace-nowrap">{relDay(e.at)}</span></Link></li>; })}
        </ul>
      )}
    </Card>
  );
}

function GrowthCard({ s }) {
  const { t } = useI18n();
  const series = analysisSeries(s);
  let content;
  if (series.length >= 2) {
    const last = series[series.length - 1].an;
    const cats = (last.priorities.length ? last.priorities : last.results.slice().sort((a, b) => b.mean - a.mean).map((r) => r.cat)).slice(0, 2);
    content = (
      <>
        <p className="text-sm text-ink/80 -mt-2 mb-1">{t("mj.growthChange")}</p>
        <TimeChart series={cats.map((c, k) => ({ name: getModule(c).name, color: SERIES_COLORS[k], area: k === 0, points: series.map((x) => ({ x: x.date, y: x.an.results.find((r) => r.cat === c).mean || 0 })) }))} />
      </>
    );
  } else {
    const tl = learningTimeline(s);
    content = (
      <>
        <p className="text-sm text-ink/80 -mt-2 mb-1">{t("mj.growthLessons")}</p>
        <TimeChart series={[{ name: t("mj.lessonsDone"), area: true, points: tl.map((p) => ({ x: p.date, y: p.value })) }]} yMin={0} yMax={Math.max(5, Math.ceil(((tl[tl.length - 1] || {}).value || 0) / 5) * 5)} yStep={Math.max(1, Math.ceil(Math.max(5, ((tl[tl.length - 1] || {}).value || 0)) / 5))} yFormat={(v) => String(Math.round(v))} emptyText={t("mj.markToSee")} />
      </>
    );
  }
  return <Card icon={LineChart} title={t("mj.growthTitle")} action={<MoreLink to="/min-reise/utvikling">{t("mj.more")}</MoreLink>} id="journey-growth">{content}</Card>;
}

export default function MyJourney() {
  const { t } = useI18n();
  const { state, auth } = useJourney();
  const s = useMemo(() => stats(state), [state]);
  const name = auth.isUser ? auth.firstName : null;
  return (
    <JourneyShell title={`Assalamu alaykum${name ? `, ${name}` : ""}`} sub={t("mj.dashSub")}>
      <div data-testid="journey-dashboard" className="space-y-5">
        <GuestNotice />
        <StatRow s={s} />
        <div className="grid lg:grid-cols-2 2xl:grid-cols-[1.15fr_1fr_1fr] gap-5 items-start">
          <div className="space-y-5 min-w-0"><ContinueCard s={state} /><ModulesCard s={state} /><GrowthCard s={state} /></div>
          <div className="space-y-5 min-w-0"><AnalysisCard s={state} /><PlanCard s={state} /><MuhasabahJourneyCard /></div>
          <div className="space-y-5 min-w-0 lg:col-span-2 2xl:col-span-1 grid lg:grid-cols-2 2xl:grid-cols-1 gap-5 lg:space-y-0 2xl:space-y-5"><MentorCard s={state} /><div className="space-y-5"><NotesCard s={state} /><ActivityCard s={state} /></div></div>
        </div>
      </div>
    </JourneyShell>
  );
}

// ───────── Mine moduler ─────────
export function ModuleProgressList({ s, readOnly }) {
  const { t } = useI18n();
  const { dispatch } = useJourney();
  const [open, setOpen] = useState(null);
  return (
    <ul className="space-y-3" data-testid="module-progress-list">
      {allProgress(s).map((p) => (
        <li key={p.module.id} className="panel bg-white/55 p-3 sm:p-4" data-testid={`mp-${p.module.id}`}>
          <div className="grid grid-cols-[56px_minmax(0,1fr)] sm:grid-cols-[64px_minmax(0,1fr)_180px] gap-3 items-center">
            <div className="tone arch aspect-[4/5] border border-gold/60"><img src={p.module.img} alt="" /></div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2"><span className="text-xs text-gold font-semibold">{t("mj.moduleCaps", { n: p.module.code })}</span><StatusPill status={p.status} /></div>
              <Link to={`/moduler/${p.module.id}`} className="font-display text-xl font-semibold text-em hover:text-gold leading-tight block">{p.module.title}</Link>
              <p className="text-sm text-ink/75">{t(p.module.isLesson ? "mj.nLessons" : "mj.nParts", { done: p.done, total: p.total })} · {t("mj.test")}: {p.quiz.passed ? t("mj.testPassed", { score: p.quiz.best.score, total: p.quiz.best.total }) : p.quiz.attempts.length ? t("mj.testNotYet", { n: p.quiz.attempts.length }) : t("mj.testNotTaken")}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2"><Bar value={p.pct} tone={p.completed ? "green" : "gold"} className="flex-1" label={t("mj.progressOf", { name: p.module.name })} /><span className="text-sm tabular-nums w-12 text-right whitespace-nowrap">{p.pct} %</span></div>
              <div className="flex gap-2 mt-2">
                {!readOnly && <Link to={p.nextLesson ? `/moduler/${p.module.id}/${p.nextLesson.id}` : `/moduler/${p.module.id}/kunnskapstest`} className="btn btn-em !py-1.5 !px-3 text-sm flex-1">{p.completed ? t("mj.repeat") : p.started ? t("mj.continue") : t("mj.start")}</Link>}
                <button className="btn btn-line !py-1.5 !px-3 text-sm" onClick={() => setOpen(open === p.module.id ? null : p.module.id)} aria-expanded={open === p.module.id} data-testid={`mp-toggle-${p.module.id}`}>{t(p.module.isLesson ? "mj.lessons" : "mj.parts")} <ChevronDown size={15} className={`transition-transform ${open === p.module.id ? "rotate-180" : ""}`} /></button>
              </div>
            </div>
          </div>
          {open === p.module.id && (
            <ol className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1 border-t border-gold/30 pt-3">
              {p.module.lessons.map((l) => {
                const on = !!p.doneMap[l.id];
                return (
                  <li key={l.id} className="flex items-center gap-2 text-sm">
                    {readOnly
                      ? <span className={`w-5 h-5 rounded-full grid place-items-center border shrink-0 ${on ? "bg-[#2f7a5a] border-[#2f7a5a] text-ivory" : "border-gold/60"}`}>{on && <Check size={12} />}</span>
                      : <input type="checkbox" checked={on} onChange={() => dispatch(ops.lesson(p.module.id, l.id, !on))} className="w-4 h-4 accent-[#104536]" aria-label={t("mj.lessonDone", { title: l.title })} />}
                    <Link to={`/moduler/${p.module.id}/${l.id}`} className="hover:text-gold truncate">{l.n}. {l.title}</Link>
                    {on && <span className="text-xs text-rich/70 ml-auto whitespace-nowrap">{fmtDate(p.doneMap[l.id], { day: "numeric", month: "short" })}</span>}
                  </li>
                );
              })}
              <li className="flex items-center gap-2 text-sm"><Trophy size={16} className={p.quiz.passed ? "text-[#2f7a5a]" : "text-gold"} /><Link to={`/moduler/${p.module.id}/kunnskapstest`} className="hover:text-gold">{t("common.quiz")} {p.quiz.passed ? t("mj.passedDash") : ""}</Link></li>
            </ol>
          )}
        </li>
      ))}
    </ul>
  );
}

export function MyModules() {
  const { t } = useI18n();
  const { state } = useJourney();
  const s = stats(state);
  return (
    <JourneyShell title={t("journey.navModules")} sub={t("mj.modulesSub", { md: s.modulesDone, mt: s.modulesTotal, ld: s.lessonsDone, lt: s.lessonsTotal, pct: s.overallPct })}>
      <GuestNotice className="mb-4" />
      <Card id="my-modules">
        <p className="text-sm text-ink/80 mb-3">{t("mj.modulesRule")}</p>
        <ModuleProgressList s={state} />
      </Card>
    </JourneyShell>
  );
}

// ───────── Mine tester ─────────
export function QuizHistory({ s, readOnly }) {
  const { t } = useI18n();
  const rows = getCatalog().map((m) => ({ m, q: quizInfo(s, m.id) }));
  return (
    <div className="grid md:grid-cols-2 gap-3" data-testid="quiz-history">
      {rows.map(({ m, q }) => (
        <article key={m.id} className="panel bg-white/55 p-4" data-testid={`qh-${m.id}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0"><p className="text-xs text-gold font-semibold">{t("mj.moduleCaps", { n: m.code })}</p><h3 className="font-display text-xl font-semibold text-em leading-tight">{m.name}</h3></div>
            {q.passed ? <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-[#2f7a5a] text-ivory whitespace-nowrap"><Award size={13} /> {t("mj.passed")}</span> : q.attempts.length ? <span className="text-xs px-2 py-0.5 rounded-full border border-gold/60 whitespace-nowrap">{t("mj.notPassedYet")}</span> : <span className="text-xs text-ink/60 whitespace-nowrap">{t("mj.notTaken")}</span>}
          </div>
          {q.attempts.length > 0 ? (
            <>
              <p className="text-sm mt-1">{t("mj.best")} <b>{t("mj.bestVal", { score: q.best.score, total: q.best.total, pct: q.best.percent })}</b> · {t("mj.attempts", { n: q.attempts.length })}</p>
              <table className="w-full text-sm mt-2">
                <thead><tr className="text-left text-rich text-xs border-b border-gold/40"><th className="py-1 font-normal">{t("mj.colDate")}</th><th className="font-normal">{t("mj.colCorrect")}</th><th className="font-normal">{t("mj.colResult")}</th></tr></thead>
                <tbody>{q.attempts.slice(0, 6).map((a) => <tr key={a.id} className="border-b border-gold/15 last:border-0"><td className="py-1">{fmtDateTime(a.at)}</td><td>{a.score} / {a.total}</td><td className={a.passed ? "text-[#2f7a5a] font-semibold" : "text-[#8a5a2c]"}>{a.percent} % {a.passed ? t("mj.passedLc") : t("mj.notPassedLc")}</td></tr>)}</tbody>
              </table>
              {q.attempts.length > 6 && <p className="text-xs text-rich mt-1">{t("mj.older", { n: q.attempts.length - 6 })}</p>}
            </>
          ) : <p className="text-sm text-ink/70 mt-1">{t("mj.noAttempts")}</p>}
          {!readOnly && <Link to={`/moduler/${m.id}/kunnskapstest`} className="text-sm text-rich underline mt-2 inline-block">{q.attempts.length ? t("mj.retake") : t("mj.take")}</Link>}
        </article>
      ))}
    </div>
  );
}

export function MyTests() {
  const { t } = useI18n();
  const { state } = useJourney();
  const s = stats(state);
  return (
    <JourneyShell title={t("mj.testsTitle")} sub={t("mj.testsSub", { p: s.testsPassed, n: s.testsTotal })}>
      <GuestNotice className="mb-4" />
      <Card id="my-tests"><QuizHistory s={state} /></Card>
    </JourneyShell>
  );
}

// ───────── Mine bokmerker ─────────
export function Bookmarks() {
  const { t } = useI18n();
  const { state, dispatch } = useJourney();
  const list = [...state.bookmarks].sort((a, b) => String(b.at).localeCompare(String(a.at)));
  return (
    <JourneyShell title={t("journey.navBookmarks")} sub={t("mj.bmSub")}>
      <GuestNotice className="mb-4" />
      <Card id="bookmarks">
        {list.length === 0 ? <Empty icon={Bookmark} title={t("mj.bmEmpty")}>{t("mj.bmEmptyText")}</Empty> : (
          <ul className="divide-y divide-gold/25" data-testid="bookmark-list">
            {list.map((b) => { const m = getCatalogModule(b.moduleId); return (
              <li key={b.path} className="flex flex-wrap items-center gap-3 py-3" data-testid="bookmark-item">
                <Bookmark className="text-gold shrink-0" size={20} />
                <div className="min-w-0 flex-1"><Link to={b.path} className="font-display text-xl font-semibold text-em hover:text-gold leading-tight">{bookmarkTitle(b)}</Link><p className="text-sm text-rich">{m ? t("pages.moduleDash", { n: m.code, name: m.name }) : ""} · {t("mj.saved", { date: fmtDate(b.at) })}</p></div>
                <Link to={b.path} className="btn btn-em !py-1.5 !px-4 text-sm">{t("mj.open")}</Link>
                <button className="btn btn-line !py-1.5 !px-3 text-sm" onClick={() => dispatch(ops.removeBookmark(b.path))} aria-label={t("mj.removeBm", { title: bookmarkTitle(b) })} data-testid="bookmark-remove"><Trash2 size={16} /> {t("mj.remove")}</button>
              </li>); })}
          </ul>
        )}
      </Card>
    </JourneyShell>
  );
}

// ───────── Min utvikling ─────────
export function Growth({ s }) {
  const { t } = useI18n();
  const series = analysisSeries(s);
  const tl = learningTimeline(s);
  const last = series.length ? series[series.length - 1].an : null;
  const defaults = last ? (last.priorities.length ? last.priorities : ["riya"]).slice(0, 3) : [];
  const [cats, setCats] = useState(defaults);
  const toggle = (c) => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c].slice(-5));
  const maxL = Math.max(5, (tl[tl.length - 1] || {}).value || 0);
  return (
    <div className="space-y-5">
      <Card icon={HeartHandshake} title={t("mj.selfAssess")} id="growth-analyses">
        {series.length < 2 ? <p className="text-sm text-ink/80">{series.length === 1 ? t("mj.oneAnalysis") : t("mj.noAnalyses")}</p> : (
          <>
            <div className="flex flex-wrap gap-1.5 mb-3">{series[0].an.results.map((r) => <button key={r.cat} onClick={() => toggle(r.cat)} className={`text-xs px-2.5 py-1 rounded-full border ${cats.includes(r.cat) ? "bg-em text-champ border-em" : "border-gold/60 bg-white/60"}`} aria-pressed={cats.includes(r.cat)}>{getModule(r.cat).name}</button>)}</div>
            <TimeChart series={cats.map((c, k) => ({ name: getModule(c).name, color: SERIES_COLORS[k % SERIES_COLORS.length], points: series.map((x) => ({ x: x.date, y: x.an.results.find((r) => r.cat === c).mean || 0 })) }))} />
            <p className="text-xs text-rich/80 mt-2">{t("mj.meanNote")}</p>
          </>
        )}
      </Card>
      <Card icon={LineChart} title={t("mj.learning")} id="growth-learning">
        <TimeChart series={[{ name: t("mj.lessonsDone"), area: true, points: tl.map((p) => ({ x: p.date, y: p.value })) }]} yMin={0} yMax={Math.ceil(maxL / 5) * 5} yStep={Math.max(1, Math.ceil(maxL / 5))} yFormat={(v) => String(Math.round(v))} emptyText={t("mj.noLessonsYet")} />
      </Card>
      <Card icon={BookOpen} title={t("mj.statusPerModule")} id="growth-modules">
        <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">{allProgress(s).map((p) => <li key={p.module.id} className="grid grid-cols-[minmax(0,1fr)_80px_48px] gap-2 items-center text-sm"><span className="truncate">{p.module.code} {p.module.name} <span className="text-xs text-rich/70">· {statusLabel(p.status)}</span></span><Bar value={p.pct} tone={p.completed ? "green" : "gold"} /><span className="text-right tabular-nums whitespace-nowrap">{p.pct} %</span></li>)}</ul>
      </Card>
    </div>
  );
}

export function GrowthPage() {
  const { t } = useI18n();
  const { state } = useJourney();
  return (
    <JourneyShell title={t("journey.navGrowth")} sub={t("mj.growthSub")}>
      <GuestNotice className="mb-4" />
      <Growth s={state} />
    </JourneyShell>
  );
}

export function useModuleProgress(moduleId) {
  const { state } = useJourney();
  return useMemo(() => moduleProgress(state, moduleId), [state, moduleId]);
}

export function LoginRedirectHint() {
  const { t } = useI18n();
  const nav = useNavigate();
  return <button className="btn btn-line" onClick={() => nav("/logg-inn")}>{t("nav.login")}</button>;
}
