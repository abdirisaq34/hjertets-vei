import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen, CalendarCheck, Check, Download, HeartPulse, Info, Leaf, Lightbulb, Network, NotebookPen, Printer, RotateCcw, Sprout, Target, Trash2, Star, Pencil, History, ChevronDown } from "lucide-react";
import { analyze, buildPlan, patterns, reflections, recommendations, recommendedModules } from "../data/analysis";
import { useI18n, useContent, getModuleNow } from "../i18n";
import { useAnalysisText } from "../i18n/analysis";
import { useJourney } from "../journey/JourneyProvider";
import { ops, planView } from "../journey/model";
import { RadarChart, ResultTable, PriorityList, LevelMeter, ModuleLink, levelName, levelInk } from "../components/AnalysisViz";
import { Breadcrumb } from "../components/Cards";
import { Divider, Emblem, Rosette } from "../components/Ornaments";
import { useAnalysisStore } from "./Analysis";
import { IMG } from "../data/images";

const IMG_PATH = IMG.about;


function useSubmitted() {
  const [params] = useSearchParams();
  const [state, update] = useAnalysisStore(params.get("id"));
  const sub = state.submitted;
  const an = useMemo(() => (sub ? analyze(sub.answers, sub.date) : null), [sub]);
  const plan = useMemo(() => (an ? buildPlan(an) : null), [an]);
  return { an, plan, update };
}

function NoResult() {
  const { t } = useI18n();
  return (
    <div className="max-w-xl mx-auto my-20 card-parch p-10 text-center" data-testid="analysis-no-result">
      <HeartPulse className="mx-auto text-gold" size={44} strokeWidth={1.4} />
      <h1 className="font-display text-4xl text-em mt-3">{t("rep.noTitle")}</h1>
      <p className="mt-3">{t("rep.noText")}</p>
      <Link to="/hjerteanalyse" className="btn btn-em mt-6">{t("rep.toAnalysis")} <ArrowRight size={18} /></Link>
    </div>
  );
}

const Sec = ({ icon: I, eyebrow, title, children, id, className = "" }) => (
  <section className={`card-parch p-5 sm:p-8 print-sec ${className}`} id={id} data-testid={id}>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h2 className="font-display text-3xl sm:text-4xl text-em mt-1 flex items-center gap-3">{I && <I className="text-gold shrink-0 no-print" size={28} strokeWidth={1.5} />}{title}</h2>
    <div className="goldline my-4" />
    {children}
  </section>
);

export function Disclaimer({ compact }) {
  const { t } = useI18n();
  return (
    <div className={`flex gap-3 items-start rounded-xl border border-gold/50 bg-[#f7eedb] ${compact ? "p-3 text-sm" : "p-4"}`} data-testid="report-disclaimer">
      <Info className="text-gold shrink-0 mt-0.5" size={20} />
      <p className="text-ink/90">{t("rep.disclaimer")}</p>
    </div>
  );
}

// Toppen av rapporten: radar, resultattabell og prioriterte områder (tre kolonner).
export function ReportTop({ an, onMore }) {
  const { t } = useI18n();
  return (
    <div className="grid lg:grid-cols-2 xl:grid-cols-[minmax(0,.95fr)_minmax(0,1.35fr)_minmax(0,.85fr)] gap-5 items-start" data-testid="report-overview">
      <section className="card-parch p-4 sm:p-5 print-sec print-avoid">
        <h2 className="font-display text-2xl font-semibold text-em">{t("rep.heartMap")}</h2>
        <RadarChart results={an.results} className="mt-1" />
        <p className="text-xs text-rich/80">{t("rep.radarNote")}</p>
      </section>
      <section className="card-parch p-4 sm:p-6 print-sec lg:row-span-2 xl:row-span-1">
        <h2 className="font-display text-2xl font-semibold text-em mb-3">{t("rep.overviewTitle")}</h2>
        <ResultTable results={an.results} />
      </section>
      <section className="card-parch p-4 sm:p-5 print-sec print-avoid">
        <h2 className="font-display text-2xl font-semibold text-em mb-3">{an.maintenance ? t("rep.maintArea") : t("rep.prioAreas")}</h2>
        {an.priorities.length ? <PriorityList an={an} onMore={onMore} /> : <p className="text-sm">{t("rep.tooManyUnsure")}</p>}
        {an.uniform && <p className="mt-3 text-sm text-[#8a5a2c]" data-testid="report-uniform">{t("rep.uniform")}</p>}
      </section>
    </div>
  );
}

// ───────── Rapport ─────────
export function ReportBody({ an }) {
  const { t, fmtDate, fmtMean, lang } = useI18n();
  const { getModule, pad } = useContent();
  const A = useAnalysisText();
  const pats = A.patterns(patterns(an)), refl = A.reflections(reflections(an)), recs = A.recommendations(recommendations(an)), mods = A.recModules(recommendedModules(an));
  const prio = an.priorities.map((c) => an.results.find((r) => r.cat === c));
  return (
    <div className="space-y-6">
      <Sec icon={Target} eyebrow={t("rep.deep")} title={an.maintenance ? t("rep.maintArea") : t("rep.prioDeep")} id="report-priorities">
        {an.maintenance
          ? <p className="mb-4 text-ink/85">{t("rep.maintIntro")}</p>
          : <p className="mb-4 text-ink/85">{t("rep.prioIntro", { n: prio.length })}</p>}
        <div className="grid gap-4">
          {prio.map((r, k) => {
            const m = getModule(r.cat);
            return (
              <article key={r.cat} className="panel p-4 sm:p-6 grid sm:grid-cols-[150px_minmax(0,1fr)] gap-5 print-avoid" data-testid={`priority-${r.cat}`}>
                <div className="tone arch aspect-[4/5] border border-gold/60 hidden sm:block no-print"><img src={m.img} alt="" /></div>
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="badge">{t("rep.priorityN", { n: k + 1 })}</span>
                    <h3 className="font-display text-3xl font-semibold text-em leading-tight">{m.name} – {m.short}</h3>
                    <span className="ar text-2xl text-gold">{m.ar}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-3 max-w-md"><LevelMeter li={r.li} /><span className="text-sm font-semibold whitespace-nowrap" style={{ color: levelInk(r.li) }}>{levelName(r.li)} · {t("rep.meanShort", { v: fmtMean(r.mean) })}</span></div>
                  <p className="mt-3">{A.levelText(r.li)}</p>
                  {r.high.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-semibold text-rich">{t("rep.mostRecognised")}</p>
                      <ul className="mt-2 space-y-2">
                        {r.high.map((q) => <li key={q.id} className="text-[.97rem] border-l-2 border-gold pl-3"><span className="italic">{t("rep.quote", { q: A.questionText(q) })}</span> <span className="text-sm text-rich whitespace-nowrap">– {t("rep.yourAnswer", { a: A.answerLabel(an.answers[q.id]).toLocaleLowerCase(lang) })}</span></li>)}
                      </ul>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm"><ModuleLink cat={r.cat}>{t("rep.toModule", { name: m.name })}</ModuleLink></div>
                </div>
              </article>
            );
          })}
        </div>
      </Sec>

      <Sec icon={BookOpen} eyebrow={t("rep.individual")} title={t("rep.meaning")} id="report-details">
        <div className="grid md:grid-cols-2 gap-3">
          {an.results.map((r) => {
            const m = getModule(r.cat);
            return (
              <article key={r.cat} className="panel p-4 print-avoid" data-testid={`detail-${r.cat}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-em">{m.name} <span className="text-base font-normal text-rich">– {m.short}</span></h3>
                  <span className="ar text-lg text-gold">{m.ar}</span>
                </div>
                <div className="flex items-center gap-3 mt-2"><LevelMeter li={r.li} /><span className="text-xs font-semibold whitespace-nowrap" style={{ color: levelInk(r.li) }}>{levelName(r.li)} · {fmtMean(r.mean)}</span></div>
                <p className="text-sm mt-2 text-ink/80">{m.desc}</p>
                <p className="text-[.95rem] mt-2">{r.li >= 0 ? A.levelText(r.li) : t("rep.tooFewText")}</p>
                {r.unsure > 0 && r.li >= 0 && <p className="text-xs text-rich/80 mt-1">{t("rep.unsureN", { n: r.unsure })}</p>}
                {r.subs.length > 0 && <p className="text-sm mt-2 text-rich"><b>{t("rep.especially")}:</b> {r.subs.map((s) => A.subText(s)[0]).join(", ").toLocaleLowerCase(lang)}.</p>}
              </article>
            );
          })}
        </div>
      </Sec>

      <Sec icon={Network} eyebrow={t("rep.patternsEy")} title={t("rep.patternsTitle")} id="report-patterns">
        {pats.length === 0
          ? <p>{t("rep.noPatterns")}</p>
          : <div className="grid md:grid-cols-2 gap-3">{pats.map((p, k) => (
            <article key={k} className="panel p-4 print-avoid" data-testid={`pattern-${p.kind}`}>
              <h3 className="font-display text-xl font-semibold text-em flex items-center gap-2"><Rosette className="w-4 h-4 text-gold shrink-0" />{p.t}</h3>
              <p className="mt-2 text-[.97rem]">{p.d}</p>
              {p.cats.length > 0 && <p className="mt-2 text-sm text-rich">{t("rep.concerns")}: {p.cats.map((c) => getModule(c).name).join(", ")}</p>}
            </article>
          ))}</div>}
      </Sec>

      <Sec icon={NotebookPen} eyebrow={t("rep.reflEy")} title={t("rep.reflTitle")} id="report-reflections">
        <p className="mb-4 text-ink/85">{t("rep.reflIntro")}</p>
        <ol className="space-y-3 counter-list">
          {refl.map((x, k) => (
            <li key={k} className="panel p-4 flex gap-3 print-avoid">
              <span className="num shrink-0 text-em">{k + 1}</span>
              <div>
                {x.quote && <p className="text-sm text-rich mb-1">{t("rep.youAnswered", { a: A.answerLabel(x.v).toLocaleLowerCase(lang) })} <span className="italic">{t("rep.quote", { q: x.quote })}</span></p>}
                <p className="font-display text-xl text-em leading-snug">{x.prompt}</p>
                {x.cat && !x.quote && <p className="text-xs text-rich mt-1">{t("rep.fromModule", { name: getModule(x.cat).name })}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Sec>

      <div className="grid lg:grid-cols-2 gap-6">
        <Sec icon={Sprout} eyebrow={t("rep.studyEy")} title={t("rep.recMods")} id="report-modules">
          <div className="space-y-4">
            {mods.map(({ cat, parts }) => {
              const m = getModule(cat);
              return (
                <div key={cat} className="print-avoid">
                  <Link to={`/moduler/${cat}`} className="font-display text-2xl font-semibold text-em hover:text-gold">{t("rep.moduleN", { n: pad(m.num), name: m.name })}</Link>
                  <ul className="mt-2 space-y-1">{parts.map((p) => <li key={p.to}><Link to={p.to} className="flex items-center gap-2 text-rich hover:text-gold"><ArrowRight size={14} className="text-gold shrink-0" />{p.title}</Link></li>)}</ul>
                </div>
              );
            })}
            {an.elevated.filter((c) => !an.priorities.includes(c)).length > 0 && (
              <p className="text-sm text-ink/80 pt-3 border-t border-gold/30">{t("rep.laterRead")} {an.elevated.filter((c) => !an.priorities.includes(c)).map((c, k, arr) => <span key={c}><Link to={`/moduler/${c}`} className="underline text-rich">{getModule(c).name}</Link>{k < arr.length - 1 ? ", " : "."}</span>)}</p>
            )}
          </div>
        </Sec>
        <Sec icon={Lightbulb} eyebrow={t("rep.practiceEy")} title={t("rep.recsTitle")} id="report-recommendations">
          <ul className="space-y-3">
            {recs.map((x, k) => (
              <li key={k} className="flex gap-3 print-avoid">
                <Leaf className="text-gold shrink-0 mt-1" size={18} />
                <div><span className="font-semibold text-em">{x.t}{x.minor ? ` (${getModule(x.cat).name})` : ""}:</span> {x.d} <Link to={x.to} className="text-sm text-rich underline whitespace-nowrap">{t("rep.readMore")}</Link></div>
              </li>
            ))}
          </ul>
        </Sec>
      </div>

      {an.strong.length > 0 && (
        <Sec icon={Star} eyebrow={t("rep.strengthsEy")} title={t("rep.strengthsTitle")} id="report-strengths">
          <p>{t("rep.strongA")} <b>{an.strong.map((c) => getModule(c).name).join(", ")}</b>{t("rep.strongB")}</p>
        </Sec>
      )}
    </div>
  );
}


// ───────── Slagplan ─────────
export function PlanBody({ plan, checks, onToggle, print }) {
  const { t } = useI18n();
  const { getModule } = useContent();
  const m = getModule(plan.primary);
  const done = plan.days.filter((d) => checks[d.id]).length;
  return (
    <div className="space-y-6">
      <section className="card-em p-5 sm:p-8 print-sec print-light" data-testid="plan-summary">
        <p className="eyebrow">{t("rep.planEy")}</p>
        <h2 className="font-display text-4xl text-champ mt-1">{plan.maintenance ? t("rep.maintTitle") : t("rep.pathTitle")}</h2>
        <div className="grid sm:grid-cols-3 gap-4 mt-5">
          <div className="sm:col-span-2">
            <p className="text-sm text-ivory/70">{t("rep.mainArea")}</p>
            <p className="font-display text-3xl text-ivory">{m.name} – {m.short}</p>
            {plan.secondary.length > 0 && <><p className="text-sm text-ivory/70 mt-3">{t("rep.secondary")}</p><p className="font-display text-xl text-ivory">{plan.secondary.map((s) => `${getModule(s).name} – ${getModule(s).short}`).join(" · ")}</p></>}
          </div>
          {!print && <div className="sm:text-right">
            <p className="text-sm text-ivory/70">{t("rep.completed")}</p>
            <p className="font-display text-5xl text-champ" data-testid="plan-progress">{done}<span className="text-2xl text-ivory/70"> / 30</span></p>
            <div className="h-1.5 rounded-full bg-gold/20 mt-2 overflow-hidden"><div className="h-full bg-champ transition-all" style={{ width: `${(done / 30) * 100}%` }} /></div>
          </div>}
        </div>
        <p className="text-ivory/80 mt-5 text-[.97rem]">{t("rep.planIntro")}</p>
      </section>

      <section className="card-parch p-5 sm:p-8 print-sec" data-testid="plan-weeks">
        <p className="eyebrow">{t("rep.weekGoals")}</p>
        <h2 className="font-display text-3xl sm:text-4xl text-em mt-1">{t("rep.fourWeeks")}</h2>
        <div className="goldline my-4" />
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {plan.weeks.map((w, k) => (
            <li key={k} className="panel p-4 print-avoid">
              <span className="text-xs uppercase tracking-wider text-gold">{t("rep.dayRange", { a: w.days[0], b: w.days[1] })}</span>
              <h3 className="font-display text-xl font-semibold text-em leading-tight mt-1">{w.t.split(" – ")[1] || w.t}</h3>
              <p className="text-sm mt-1 text-ink/85">{w.goal}</p>
            </li>
          ))}
        </ol>
      </section>

      {plan.weeks.map((w, k) => (
        <section key={k} className="card-parch p-5 sm:p-8 print-sec" data-testid={`plan-week-${k + 1}`}>
          <h2 className="font-display text-3xl text-em">{w.t}</h2>
          <p className="text-rich mt-1"><b>{t("rep.goal")}:</b> {w.goal}</p>
          <div className="goldline my-4" />
          <ol className="space-y-3">
            {plan.days.slice(w.days[0] - 1, w.days[1]).map((d) => {
              const on = !!checks[d.id];
              return (
                <li key={d.id} className={`rounded-xl border p-4 grid grid-cols-[auto_minmax(0,1fr)] gap-4 print-avoid transition-colors ${on ? "bg-champ/25 border-gold" : d.review ? "bg-[#f7eedb] border-gold/60" : "bg-white/55 border-gold/40"}`} data-testid={`plan-day-${d.n}`}>
                  {print
                    ? <span className="w-11 h-11 rounded-full border border-gold grid place-items-center font-display text-lg font-bold text-em">{d.n}</span>
                    : <button onClick={() => onToggle(d.id)} role="checkbox" aria-checked={on} aria-label={t("rep.dayDoneAria", { n: d.n })} className={`w-11 h-11 rounded-full border grid place-items-center font-display text-lg font-bold transition-colors ${on ? "bg-em border-em text-champ" : "border-gold text-em hover:bg-white"}`} data-testid={`plan-check-${d.n}`}>{on ? <Check size={20} /> : d.n}</button>}
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gold">{t("rep.dayN", { n: d.n })}{d.review ? ` · ${t("rep.weekReview")}` : ""}</p>
                    <h3 className="font-display text-xl font-semibold text-em leading-tight">{d.title}</h3>
                    {d.read && <p className="mt-2 text-[.97rem] flex gap-2"><BookOpen size={17} className="text-gold shrink-0 mt-1" /><span><b>{t("rep.read")}:</b> <Link to={d.read.to} className="underline text-rich hover:text-gold">{d.read.label}</Link></span></p>}
                    <p className="mt-1.5 text-[.97rem] flex gap-2"><Leaf size={17} className="text-gold shrink-0 mt-1" /><span><b>{t("rep.action")}:</b> {d.action}</span></p>
                    <p className="mt-1.5 text-[.97rem] flex gap-2"><NotebookPen size={17} className="text-gold shrink-0 mt-1" /><span><b>{t("rep.reflection")}:</b> <i>{d.reflect}</i></span></p>
                    {(d.extra || []).map((x, j) => <p key={j} className="mt-1.5 text-[.95rem] flex gap-2 text-rich"><Sprout size={17} className="text-gold shrink-0 mt-1" /><span><b>{getModule(x.area).name}:</b> <Link to={x.to} className="hover:text-gold">{x.text}</Link></span></p>)}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

// ───────── Eksport: utskrift og nedlasting ─────────
function exportHtml(root, title, lang, hint) {
  const css = [...document.styleSheets].map((ss) => { try { return [...ss.cssRules].map((r) => r.cssText).join("\n"); } catch { return ""; } }).join("\n");
  const clone = root.cloneNode(true);
  clone.querySelectorAll(".no-print, .no-export").forEach((n) => n.remove());
  clone.querySelectorAll("a").forEach((a) => { const s = document.createElement("span"); s.className = a.className; s.innerHTML = a.innerHTML; a.replaceWith(s); });
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,500;0,700;1,400&family=Amiri:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap"><style>${css}</style></head><body class="export-doc"><p class="export-hint">${hint}</p>${clone.outerHTML}</body></html>`;
}

function useDownloads() {
  const [api, setApi] = useState(null);
  useEffect(() => {
    let live = true;
    if (window.claude && typeof window.claude.use === "function") window.claude.use("downloads").then((d) => live && setApi(d)).catch(() => {});
    return () => { live = false; };
  }, []);
  return api;
}

export function ExportBar({ rootRef, label = "rapport", toPrint }) {
  const { t, lang } = useI18n();
  const nav = useNavigate();
  const dl = useDownloads();
  const [msg, setMsg] = useState("");
  const filename = `hjerteanalyse-${new Date().toISOString().slice(0, 10)}.html`;
  const doPrint = () => {
    if (toPrint) { nav("/hjerteanalyse/utskrift"); return; }
    setMsg("");
    try { window.print(); } catch { /* blokkert i enkelte innebygde visninger */ }
  };
  const doDownload = async () => {
    const root = rootRef.current;
    if (!root) return;
    const html = exportHtml(root, t("rep.exportTitle"), lang, t("rep.exportHint"));
    try {
      if (dl) { await dl.save({ filename, data: html }); setMsg(t("rep.saved")); return; }
      const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: filename });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setMsg(t("rep.downloaded"));
    } catch (e) {
      setMsg(e && e.code === "declined" ? t("rep.declined") : t("rep.dlFailed"));
    }
  };
  return (
    <div className="no-print">
      <div className="flex flex-wrap gap-3">
        <button className="btn btn-gold" onClick={doPrint} data-testid={`export-print-${label}`}><Printer size={18} /> {toPrint ? t("rep.printBoth") : t("rep.printPdf")}</button>
        {!toPrint && <button className="btn btn-ghost" onClick={doDownload} data-testid="export-download"><Download size={18} /> {t("rep.download")}</button>}
      </div>
      {msg && <p className="text-sm text-champ mt-2" role="status">{msg}</p>}
    </div>
  );
}

export function Tabs({ active }) {
  const { t } = useI18n();
  const T = [["/hjerteanalyse/rapport", t("rep.tabReport"), HeartPulse, "rapport"], ["/hjerteanalyse/slagplan", t("rep.tabPlan"), CalendarCheck, "slagplan"], ["/hjerteanalyse/historikk", t("rep.tabHistory"), History, "historikk"]];
  return (
    <nav className="flex flex-wrap gap-2 no-print" aria-label={t("rep.tabsAria")}>
      {T.map(([to, l, I, k]) => <Link key={k} to={to} className={`navitem !flex-row !gap-2 !text-[.95rem] ${active === k ? "active" : ""}`} data-testid={`tab-${k}`}><I />{l}</Link>)}
    </nav>
  );
}

function Manage({ update }) {
  const { t } = useI18n();
  const nav = useNavigate();
  const { auth } = useJourney();
  const [ask, setAsk] = useState(false);
  return (
    <section className="card-parch p-5 sm:p-7 no-print" data-testid="report-manage">
      <h2 className="font-display text-2xl text-em">{t("rep.yourAnswers")}</h2>
      <p className="text-sm mt-1 text-ink/80">{auth.isUser ? t("rep.manageUser") : t("rep.manageGuest")}</p>
      <div className="flex flex-wrap gap-3 mt-4">
        <Link to="/hjerteanalyse/sporsmal" onClick={() => update((s) => ({ ...s, draft: { answers: { ...s.submitted.answers }, index: 50 } }))} className="btn btn-line" data-testid="report-edit"><Pencil size={18} /> {t("rep.editAnswers")}</Link>
        <button className="btn btn-line" onClick={() => { update((s) => ({ ...s, draft: { answers: {}, index: 0 } })); nav("/hjerteanalyse/sporsmal"); }} data-testid="report-retake"><RotateCcw size={18} /> {t("rep.retake")}</button>
        {!ask
          ? <button className="btn btn-line !text-[#9b3b2b]" onClick={() => setAsk(true)} data-testid="report-delete"><Trash2 size={18} /> {t("rep.delete")}</button>
          : <span className="flex flex-wrap items-center gap-2"><span className="text-sm">{t("rep.sure")}</span><button className="btn btn-em !py-2" onClick={() => { update(() => ({ draft: { answers: {}, index: 0 }, submitted: null })); nav("/hjerteanalyse"); }} data-testid="report-delete-confirm">{t("rep.yesDelete")}</button><button className="btn btn-line !py-2" onClick={() => setAsk(false)}>{t("rep.cancel")}</button></span>}
      </div>
    </section>
  );
}

function CenterHead({ title, sub, an }) {
  const { t, fmtDate } = useI18n();
  return (
    <div className="text-center px-4 pt-8 sm:pt-10">
      <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-champ font-semibold leading-tight">{title}</h1>
      <p className="font-display text-xl sm:text-2xl text-champ/90 mt-1">{sub}</p>
      <p className="text-ivory/60 text-sm mt-1">{t("rep.doneOn", { date: fmtDate(an.date) })}</p>
    </div>
  );
}

export function ReportPage() {
  const { t } = useI18n();
  const { an, update } = useSubmitted();
  const deep = useRef(null);
  if (!an) return <NoResult />;
  return (
    <div data-testid="analysis-report">
      <CenterHead title={t("rep.reportTitle")} sub={t("rep.reportSub")} an={an} />
      <div className="max-w-[1500px] mx-auto px-4 lg:px-8 mt-5 flex flex-wrap items-center justify-center gap-3"><Tabs active="rapport" /><ExportBar label="rapport" toPrint /></div>
      <div className="max-w-[1500px] mx-auto px-4 lg:px-8 py-6 space-y-6">
        <ReportTop an={an} onMore={() => deep.current && deep.current.scrollIntoView({ behavior: "smooth" })} />
        <Disclaimer />
        <div ref={deep} className="scroll-mt-24"><ReportBody an={an} /></div>
        <section className="card-em p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 no-print">
          <div><h2 className="font-display text-3xl text-champ">{t("rep.nextStep")}</h2><p className="text-ivory/80 mt-1">{t("rep.nextStepText")}</p></div>
          <Link to="/hjerteanalyse/slagplan" className="btn btn-gold" data-testid="report-to-plan">{t("rep.seePlan")} <ArrowRight size={18} /></Link>
        </section>
        <Manage update={update} />
      </div>
    </div>
  );
}

function ProgressRing({ value }) {
  const { t } = useI18n();
  const r = 44, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 110 110" className="w-28 h-28 mx-auto" role="img" aria-label={t("rep.pctAria", { n: Math.round(value * 100) })}>
      <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(201,164,92,.22)" strokeWidth="9" />
      <circle cx="55" cy="55" r={r} fill="none" stroke="url(#pr-g)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * value} ${c}`} transform="rotate(-90 55 55)" style={{ transition: "stroke-dasharray .5s" }} />
      <defs><linearGradient id="pr-g" x1="0" x2="1"><stop offset="0" stopColor="#F2D897" /><stop offset="1" stopColor="#C9A45C" /></linearGradient></defs>
      <text x="55" y="61" textAnchor="middle" fill="#E8C77F" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="24" fontWeight="700">{t("rep.pct", { n: Math.round(value * 100) })}</text>
    </svg>
  );
}

// Daglig refleksjon: skrives og redigeres direkte i slagplanen, og lagres automatisk.
function DayReflection({ planId, dayId, value, open, onToggle }) {
  const { t } = useI18n();
  const { dispatch } = useJourney();
  const [text, setText] = useState(value);
  const timer = useRef(null);
  useEffect(() => { setText(value); }, [value, planId, dayId]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const save = (v) => { clearTimeout(timer.current); if (v !== value) dispatch(ops.reflect(planId, dayId, v)); };
  const change = (v) => { setText(v); clearTimeout(timer.current); timer.current = setTimeout(() => save(v), 900); };
  return (
    <div className="pl-8 mt-1">
      <button type="button" onClick={onToggle} className="text-xs text-rich hover:text-gold inline-flex items-center gap-1" aria-expanded={open} data-testid={`plan-reflect-toggle-${dayId}`}>
        <NotebookPen size={13} /> {value ? t("rep.myRefl") : t("rep.writeRefl")}{value && !open ? ` – ${value.slice(0, 60)}${value.length > 60 ? "…" : ""}` : ""}<ChevronDown size={13} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-1.5">
          <textarea value={text} onChange={(e) => change(e.target.value)} onBlur={() => save(text)} rows={3} className="w-full rounded-lg border border-gold/50 bg-white/80 p-2 text-[.95rem] focus:outline-none focus:ring-2 focus:ring-gold/50" placeholder={t("rep.reflPh")} aria-label={t("rep.reflAria")} data-testid={`plan-reflect-${dayId}`} />
          <p className="text-[11px] text-rich/70">{t("rep.autosave")}</p>
        </div>
      )}
    </div>
  );
}

function OtherPlans({ current }) {
  const { t, fmtDate } = useI18n();
  const { state: J } = useJourney();
  const others = J.plans.filter((p) => p.id !== current && J.analyses.some((a) => a.id === p.analysisId)).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  if (!others.length) return null;
  return (
    <div className="mt-4 text-left border-t border-gold/30 pt-3" data-testid="plan-others">
      <p className="text-champ text-sm font-semibold">{t("rep.otherPlans")}</p>
      <ul className="mt-1 space-y-1">
        {others.map((p) => <li key={p.id}><Link to={`/hjerteanalyse/slagplan?id=${p.id}`} className="text-xs text-ivory/80 hover:text-champ underline">{t(p.active ? "rep.otherActive" : "rep.otherStarted", { date: fmtDate(p.startedAt), n: Object.keys(p.checks).length })}</Link></li>)}
      </ul>
    </div>
  );
}

const weekOf = (plan, n) => Math.max(0, plan.weeks.findIndex((w) => n >= w.days[0] && n <= w.days[1]));

export function PlanPage() {
  const [params] = useSearchParams();
  const { state: J, dispatch, auth } = useJourney();
  const { t, fmtDate, lang } = useI18n();
  const { getModule } = useContent();
  const pv = useMemo(() => planView(J, params.get("id"), lang), [J, params, lang]);
  const nav = useNavigate();
  const an = pv && pv.an, plan = pv && pv.plan;
  const checks = pv ? pv.record.checks : {};
  const firstOpen = plan ? (plan.days.find((d) => !checks[d.id]) || plan.days[29]).n : 1;
  const [tab, setTab] = useState(() => (plan ? weekOf(plan, firstOpen) : 0));
  const [openRefl, setOpenRefl] = useState(null);
  if (!an) return <NoResult />;
  if (!plan) return <NoResult />;
  const rec = pv.record;
  const toggle = (id) => dispatch(ops.check(rec.id, id, !checks[id]));
  const done = plan.days.filter((d) => checks[d.id]).length;
  const w = plan.weeks[tab];
  const days = plan.days.slice(w.days[0] - 1, w.days[1]);
  const reads = [];
  days.forEach((d) => { if (d.read) reads.push({ area: plan.primary, label: d.read.label, to: d.read.to, n: d.n }); (d.extra || []).forEach((x) => reads.push({ area: x.area, label: x.text, to: x.to, n: d.n })); });
  const partNo = (to) => { const [, , slug, part] = to.split("/"); const m = getModule(slug); const k = m.parts.findIndex((p) => p.slug === part); return k >= 0 ? t("rep.partN", { n: k + 1 }) : t("rep.quiz"); };
  const jump = (n) => { setTab(weekOf(plan, n)); setTimeout(() => { const el = document.querySelector(`[data-testid="plan-day-${n}"]`); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 60); };
  return (
    <div className="relative overflow-hidden" data-testid="analysis-plan">
      <div className="hidden xl:block absolute top-0 bottom-0 left-0 w-[26%] tone"><img src={IMG_PATH} alt="" style={{ objectPosition: "74% 50%" }} /></div>
      <div className="hidden xl:block absolute top-0 bottom-0 left-0 w-[26%] bg-gradient-to-r from-transparent via-forest/50 to-forest" />
      <div className="relative">
        <CenterHead title={t("rep.planTitle")} sub={t("rep.planSub")} an={an} />
        {!rec.active && (
          <div className="max-w-3xl mx-auto mt-4 px-4"><div className="card-parch p-4 flex flex-wrap items-center justify-between gap-3" data-testid="plan-old-banner">
            <p className="text-sm"><b>{t("rep.oldPlan")}</b> – {t("rep.oldPlanText", { date: fmtDate(rec.startedAt) })}</p>
            <button className="btn btn-em !py-2" onClick={() => dispatch(ops.activatePlan(rec.id))} data-testid="plan-activate">{t("rep.activate")}</button>
          </div></div>
        )}
        <div className="max-w-[1500px] mx-auto px-4 lg:px-8 mt-5 flex flex-wrap items-center justify-center gap-3"><Tabs active="slagplan" /></div>
        <div className="max-w-[1500px] mx-auto px-4 lg:px-8 py-6 xl:pl-[18%] grid lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
          <section className="card-parch p-4 sm:p-6" data-testid="plan-main">
            <p className="text-sm text-rich text-center sm:text-left"><b>{t("rep.mainArea")}:</b> {getModule(plan.primary).name} – {getModule(plan.primary).short}{plan.secondary.length > 0 && <> · <b>{t("rep.secondaryShort")}:</b> {plan.secondary.map((c) => getModule(c).name).join(", ")}</>}{plan.maintenance && ` · ${t("rep.maintPlan")}`}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4" role="tablist" aria-label={t("rep.weeksAria")}>
              {plan.weeks.map((x, k) => (
                <button key={k} role="tab" aria-selected={k === tab} onClick={() => setTab(k)} className={`rounded-lg border px-3 py-2 text-center transition-colors ${k === tab ? "bg-[linear-gradient(180deg,#F3DCA0,#D9B66C)] border-[#a9843f] text-em shadow-[0_4px_12px_rgba(201,164,92,.35)]" : "bg-white/60 border-gold/40 text-ink hover:bg-white"}`} data-testid={`plan-tab-${k + 1}`}>
                  <span className="block font-display text-lg font-semibold leading-tight">{t("rep.weekN", { n: k + 1 })}</span>
                  <span className="block text-xs">{x.tab}</span>
                </button>
              ))}
            </div>
            <h2 className="font-display text-3xl font-semibold text-em mt-6" data-testid="plan-week-title">{w.t}</h2>
            <p className="mt-1 text-ink/85">{w.desc}</p>
            <p className="mt-1 text-sm text-rich"><b>{t("rep.weekGoal")}:</b> {w.goal}</p>
            <div className="grid md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-4 mt-5">
              <div className="panel p-4">
                <h3 className="font-display text-xl font-semibold text-em flex items-center gap-2"><CalendarCheck size={20} className="text-gold" /> {t("rep.weekTasks")}</h3>
                <ol className="mt-3 space-y-2.5">
                  {days.map((d) => {
                    const on = !!checks[d.id];
                    return (
                      <li key={d.id} className={`rounded-lg p-2.5 transition-colors ${on ? "bg-champ/25" : d.review ? "bg-[#f3e8d2]" : ""}`} data-testid={`plan-day-${d.n}`}>
                        <label className="flex gap-3 items-start cursor-pointer">
                          <input type="checkbox" checked={on} onChange={() => toggle(d.id)} className="mt-1 w-5 h-5 shrink-0 accent-[#104536]" data-testid={`plan-check-${d.n}`} aria-label={t("rep.dayDoneAria", { n: d.n })} />
                          <span>
                            <span className="text-xs uppercase tracking-wider text-gold">{t("rep.dayN", { n: d.n })} · {d.title}</span>
                            <span className={`block text-[.97rem] ${on ? "line-through decoration-gold/70 text-ink/60" : ""}`}>{d.action}</span>
                            <span className="block text-sm text-rich italic mt-0.5">{t("rep.reflection")}: {d.reflect}</span>
                          </span>
                        </label>
                        <DayReflection planId={rec.id} dayId={d.id} value={(rec.reflections[d.id] || {}).body || ""} open={openRefl === d.id} onToggle={() => setOpenRefl(openRefl === d.id ? null : d.id)} />
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div className="panel p-4 self-start">
                <h3 className="font-display text-xl font-semibold text-em flex items-center gap-2"><BookOpen size={20} className="text-gold" /> {t("rep.recTeach")}</h3>
                {reads.length ? (
                  <ul className="mt-3 divide-y divide-gold/25">
                    {reads.map((x, k) => (
                      <li key={k} className="py-2">
                        <Link to={x.to} className="flex items-start gap-2 text-[.95rem] hover:text-gold group">
                          <span className="min-w-0"><b className="text-em">{getModule(x.area).name} – {partNo(x.to)}:</b> <span className="text-ink/85">{x.label}</span><span className="block text-xs text-rich">{t("rep.dayN", { n: x.n })}</span></span>
                          <ArrowRight size={15} className="text-gold shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-3 text-sm text-ink/80">{t("rep.practiceWeek")}</p>}
              </div>
            </div>
          </section>

          <aside className="card-em p-5 text-center lg:sticky lg:top-24" data-testid="plan-progress-card">
            <h2 className="font-display text-2xl text-champ">{t("rep.myProgress")}</h2>
            <p className="text-ivory/80 text-sm" data-testid="plan-current-day">{t("rep.dayOf", { n: firstOpen })}</p>
            <div className="mt-3"><ProgressRing value={done / 30} /></div>
            <p className="text-ivory/70 text-xs mt-1" data-testid="plan-progress">{t("rep.daysDone", { n: done })}</p>
            <div className="grid grid-cols-7 gap-1.5 mt-4">
              {plan.days.map((d) => {
                const on = !!checks[d.id], cur = d.n === firstOpen && !on;
                return <button key={d.id} onClick={() => jump(d.n)} aria-label={t(on ? "rep.dotDone" : "rep.dayN", { n: d.n })} className={`aspect-square rounded-full text-[11px] grid place-items-center border transition-colors ${on ? "bg-[#2f7a5a] border-[#5fae86] text-ivory" : cur ? "bg-champ text-em border-champ font-bold" : "border-gold/50 text-ivory/80 hover:bg-gold/15"}`} data-testid={`plan-dot-${d.n}`}>{on ? <Check size={13} /> : d.n}</button>;
              })}
            </div>
            <button className="btn btn-gold w-full mt-5" onClick={() => nav("/hjerteanalyse/utskrift")} data-testid="plan-pdf"><Download size={18} /> {t("rep.pdf")}</button>
            <p className="text-ivory/60 text-xs mt-3">{auth.isUser ? t("rep.progUser") : t("rep.progGuest")}</p>
            <p className="text-ivory/60 text-xs mt-1">{t("rep.startedOn", { date: fmtDate(rec.startedAt) })}</p>
            <OtherPlans current={rec.id} />
          </aside>
        </div>
      </div>
    </div>
  );
}

export function PrintPage() {
  const { an, plan: nbPlan } = useSubmitted();
  const { t, fmtDate } = useI18n();
  const A = useAnalysisText();
  const plan = useMemo(() => A.plan(nbPlan), [A, nbPlan]);
  const ref = useRef(null);
  if (!an) return <NoResult />;
  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-8" data-testid="analysis-print">
      <div className="no-print card-em p-5 sm:p-6 mb-6">
        <Breadcrumb items={[{ label: t("an.title"), to: "/hjerteanalyse" }, { label: t("rep.crumbReport"), to: "/hjerteanalyse/rapport" }, { label: t("rep.crumbPrint") }]} />
        <h1 className="font-display text-3xl text-champ mt-3">{t("rep.printTitle")}</h1>
        <p className="text-ivory/85 mt-1 mb-4 text-[.97rem]">{t("rep.printHelp")}</p>
        <ExportBar rootRef={ref} label="utskrift" />
      </div>
      <div ref={ref} className="print-root" data-testid="print-root">
        <header className="card-parch p-6 sm:p-8 print-sec text-center">
          <Emblem className="w-12 h-12 mx-auto text-gold" />
          <p className="font-display tracking-[.2em] text-sm text-gold mt-2">{t("rep.brandCaps")}</p>
          <h1 className="font-display text-5xl text-em mt-1">{t("an.title")}</h1>
          <p className="text-rich mt-1">{t("rep.printSub")} · {fmtDate(an.date)}</p>
          <Divider className="max-w-xs mx-auto my-4" />
          <Disclaimer compact />
        </header>
        <div className="mt-6"><ReportTop an={an} /></div>
        <div className="mt-6"><ReportBody an={an} /></div>
        <div className="mt-6 print-break"><PlanBody plan={plan} checks={{}} onToggle={() => {}} print /></div>
        <p className="text-center text-xs text-ivory/60 mt-8 print-foot">{t("rep.printFoot")}</p>
      </div>
    </div>
  );
}
