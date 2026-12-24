import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ClipboardList, HeartPulse, Info, Lock, Map, NotebookPen, RotateCcw, Sparkles, CalendarCheck, CalendarDays, Heart, Save, UserRound, Pencil, Clock } from "lucide-react";
import { QUESTIONS, SCALE, TOTAL, UNSURE, countAnswered } from "../data/analysis";
import { useJourney } from "../journey/JourneyProvider";
import { ops, sortedAnalyses } from "../journey/model";
import { QuranBlock } from "../components/Blocks";
import { Breadcrumb } from "../components/Cards";
import { Rosette } from "../components/Ornaments";
import { GoldenHeart } from "../components/AnalysisViz";
import { useI18n } from "../i18n";
import { useAnalysisText } from "../i18n/analysis";
import { IMG } from "../data/images";

// Lagret tilstand: et utkast som fylles ut, og den sist leverte analysen.
// Lagres via brukerens reise (gjest: i nettleseren, innlogget: i kontoen).
const EMPTY_DRAFT = { answers: {}, index: 0 };
const viewOf = (J, id) => {
  const list = sortedAnalyses(J);
  const a = (id && list.find((x) => x.id === id)) || list[0] || null;
  return { draft: J.draft || EMPTY_DRAFT, submitted: a ? { id: a.id, answers: a.answers, date: a.date } : null };
};

export function useAnalysisStore(id) {
  const { state: J, getState, dispatch } = useJourney();
  const state = useMemo(() => viewOf(J, id), [J, id]);
  const update = useCallback((fn) => {
    const cur = viewOf(getState(), id);
    const n = fn(cur);
    if (n.draft !== cur.draft && JSON.stringify(n.draft) !== JSON.stringify(cur.draft)) dispatch(ops.draft(n.draft));
    if (n.submitted !== cur.submitted) {
      if (n.submitted && (!cur.submitted || n.submitted.date !== cur.submitted.date)) dispatch(ops.submitAnalysis(n.submitted.answers, n.submitted.date));
      else if (!n.submitted && cur.submitted) dispatch(ops.deleteAnalysis(cur.submitted.id));
    }
  }, [getState, dispatch, id]);
  return [state, update];
}

function StorageNote({ className = "" }) {
  const { t } = useI18n();
  const { auth } = useJourney();
  return <p className={className}><Lock size={13} /> {auth.isUser ? t("an.storeUser") : t("an.storeGuest")}</p>;
}

const STEPS = [
  { i: ClipboardList, k: "step1" },
  { i: Map, k: "step2" },
  { i: NotebookPen, k: "step3" },
  { i: CalendarCheck, k: "step4" },
];

const USES = ["use1", "use2", "use3"];

export function AnalysisIntro() {
  const { t } = useI18n();
  const [state, update] = useAnalysisStore();
  const { auth, state: J } = useJourney();
  const nav = useNavigate();
  const loc = useLocation();
  const answered = countAnswered(state.draft.answers);
  const inProgress = answered > 0 && answered < TOTAL;
  const restart = () => { update((s) => ({ ...s, draft: { answers: {}, index: 0 } })); nav("/hjerteanalyse/sporsmal"); };
  const edit = () => { update((s) => ({ ...s, draft: { answers: { ...s.submitted.answers }, index: TOTAL } })); nav("/hjerteanalyse/sporsmal"); };
  const STATS = [
    [ClipboardList, "50", t("an.stat1")],
    [Heart, "10", t("an.stat2")],
    [UserRound, t("an.stat3n"), t("an.stat3")],
    [CalendarDays, t("an.stat4n"), t("an.stat4")],
  ];
  return (
    <div data-testid="analysis-intro">
      <section className="relative overflow-hidden border-b border-gold/40">
        <div className="absolute inset-y-0 left-0 w-full lg:w-[50%] tone"><img src={IMG.hjertet} alt="" style={{ objectPosition: "30% 55%" }} /></div>
        <div className="absolute inset-y-0 left-0 w-full lg:w-[50%] bg-gradient-to-r from-forest/20 via-forest/40 to-forest" />
        <div className="absolute inset-0 bg-forest/70 lg:hidden" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-transparent to-forest/40" />
        <div className="relative max-w-[1500px] mx-auto px-4 lg:px-8 py-10 sm:py-14 grid lg:grid-cols-[.72fr_1.28fr] gap-6 lg:gap-10 items-center">
          <div className="flex justify-center reveal"><GoldenHeart className="w-[62%] sm:w-[48%] lg:w-full max-w-[440px] drop-shadow-[0_0_40px_rgba(232,199,127,.35)]" /></div>
          <div>
            <div className="text-center reveal">
              <h1 className="font-display text-champ text-5xl sm:text-6xl font-semibold leading-none flex items-center justify-center gap-3 text-shadow"><HeartPulse className="w-10 h-10 sm:w-12 sm:h-12" strokeWidth={1.4} /> {t("an.title")}</h1>
              <div className="flex items-center justify-center gap-3 mt-4"><span className="goldline w-16 sm:w-24" /><p className="ar text-3xl sm:text-4xl text-champ leading-[1.8]">مُحَاسَبَةُ النَّفْسِ</p><span className="goldline w-16 sm:w-24" /></div>
              <p className="font-display text-2xl sm:text-3xl text-champ font-semibold">{t("an.heroSub")}</p>
              <p className="text-ivory/85 mt-2 max-w-2xl mx-auto text-[1.04rem] leading-relaxed">{t("an.heroLead")}</p>
            </div>
            <div className="card-parch grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-gold/30 mt-6 reveal" data-testid="analysis-stats">
              {STATS.map(([I, n, l]) => (
                <div key={l} className="p-4 text-center">
                  <I className="mx-auto text-gold" size={26} strokeWidth={1.4} />
                  <div className="font-display text-3xl font-bold text-em mt-1 leading-none">{n}</div>
                  <div className="text-sm text-ink/80 mt-1 leading-snug">{l}</div>
                </div>
              ))}
            </div>
            <div className="card-parch p-4 sm:p-5 mt-4 grid md:grid-cols-[minmax(0,1fr)_auto] gap-5 items-center reveal" data-testid="analysis-disclaimer">
              <div className="flex gap-3">
                <Info className="text-gold shrink-0 mt-1" size={24} />
                <div>
                  <p className="font-display text-xl font-semibold text-em">{t("an.know")}</p>
                  <ul className="mt-1 space-y-0.5 text-[.95rem] text-ink/90 list-disc pl-4">
                    <li>{t("an.know1")}</li>
                    <li>{t("an.know2")}</li>
                    <li>{t("an.know3")}</li>
                    <li>{t("an.know4")}</li>
                    <li>{auth.isUser ? t("an.know5u") : t("an.know5g")}</li>
                  </ul>
                </div>
              </div>
              <div className="text-center md:min-w-[250px]">
                {loc.state && loc.state.saved && <p className="text-sm text-rich mb-2 font-semibold" role="status" data-testid="analysis-saved">{t("an.saved")}</p>}
                {inProgress && !state.submitted ? (
                  <div className="grid gap-2">
                    <Link to="/hjerteanalyse/sporsmal" className="btn btn-gold" data-testid="analysis-continue">{t("an.continue", { n: answered, total: TOTAL })} <ArrowRight size={18} /></Link>
                    <button onClick={restart} className="btn btn-line" data-testid="analysis-restart"><RotateCcw size={18} /> {t("an.restart")}</button>
                  </div>
                ) : state.submitted ? (
                  <div className="grid gap-2">
                    <Link to="/hjerteanalyse/rapport" className="btn btn-gold" data-testid="analysis-see-report"><HeartPulse size={18} /> {t("an.seeReport")}</Link>
                    <Link to="/hjerteanalyse/slagplan" className="btn btn-em" data-testid="analysis-see-plan"><CalendarCheck size={18} /> {t("an.myPlan")}</Link>
                    <div className="flex gap-2 justify-center">
                      <button onClick={edit} className="btn btn-line !px-3 !py-2 text-sm" data-testid="analysis-edit"><Pencil size={16} /> {t("an.editAnswers")}</button>
                      <button onClick={restart} className="btn btn-line !px-3 !py-2 text-sm" data-testid="analysis-restart"><RotateCcw size={16} /> {t("an.retake")}</button>
                    </div>
                    {J.analyses.length > 0 && <Link to="/hjerteanalyse/historikk" className="text-sm text-rich underline" data-testid="analysis-history-link">{t("an.historyLink", { n: J.analyses.length })}</Link>}
                  </div>
                ) : (
                  <Link to="/hjerteanalyse/sporsmal" className="btn btn-gold w-full" data-testid="analysis-start">{t("an.start")} <ArrowRight size={18} /></Link>
                )}
                <p className="text-xs text-rich mt-2 flex items-center justify-center gap-1"><Clock size={13} /> {t("an.takes")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-4 lg:px-8 py-10 space-y-8">
        <section className="card-parch p-6 sm:p-10">
          <Breadcrumb items={[{ label: t("an.title") }]} />
          <div className="grid lg:grid-cols-2 gap-10 mt-5 items-center">
            <div>
              <p className="eyebrow">{t("an.purpose")}</p>
              <h2 className="font-display text-4xl text-em mt-1 leading-tight">{t("an.why")}</h2>
              <div className="prose-ha mt-4">
                <p>{t("an.whyP1")}</p>
                <p>{t("an.whyP2")}</p>
              </div>
            </div>
            <QuranBlock k="q13_11" />
          </div>
        </section>

        <section className="card-parch p-6 sm:p-10">
          <p className="eyebrow">{t("an.conduct")}</p>
          <h2 className="font-display text-4xl text-em mt-1">{t("an.howTitle")}</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {STEPS.map((s, k) => (
              <li key={s.k} className="panel p-5 relative">
                <span className="mod-num">{k + 1}</span>
                <s.i className="text-gold mt-3" size={30} strokeWidth={1.4} />
                <h3 className="font-display text-xl font-semibold text-em mt-2 leading-tight">{t(`an.${s.k}T`)}</h3>
                <p className="text-[.95rem] mt-1 text-ink/85">{t(`an.${s.k}D`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid lg:grid-cols-[1.2fr_.8fr] gap-8">
          <div className="card-parch p-6 sm:p-10">
            <p className="eyebrow">{t("an.after")}</p>
            <h2 className="font-display text-4xl text-em mt-1">{t("an.useTitle")}</h2>
            <div className="mt-5 space-y-3">
              {USES.map((u) => <div key={u} className="flex gap-3 items-start"><Sparkles className="text-gold shrink-0 mt-1" size={20} /><div><div className="font-display text-xl font-semibold text-em">{t(`an.${u}T`)}</div><p className="text-ink/85">{t(`an.${u}D`)}</p></div></div>)}
            </div>
          </div>
          <div className="card-em p-6 sm:p-8">
            <div className="flex items-center gap-3"><Rosette className="w-7 h-7 text-champ" /><h2 className="font-display text-2xl text-champ">{t("an.hope")}</h2></div>
            <div className="goldline my-3" />
            <p className="text-ivory/90 text-[.98rem]">{t("an.hopeP1")}</p>
            <p className="text-ivory/90 text-[.98rem] mt-3">{t("an.hopeP2")}</p>
            <p className="text-ivory/75 text-sm mt-4 flex gap-2"><Lock size={16} className="text-champ shrink-0 mt-0.5" />{auth.isUser ? t("an.hopeU") : t("an.hopeG")}</p>
          </div>
        </section>
      </div>
    </div>
  );
}

const DELAY = 380;
const OPTS = [...SCALE.map((l, k) => ({ v: k + 1, key: String(k + 1) })), { v: UNSURE, key: "?" }];

export function AnalysisSurvey() {
  const { t } = useI18n();
  const [state, update] = useAnalysisStore();
  const nav = useNavigate();
  const { answers } = state.draft;
  const [i, setI] = useState(() => Math.min(state.draft.index || 0, TOTAL));
  const timer = useRef(null);
  const answered = countAnswered(answers);
  const review = i >= TOTAL;
  const q = QUESTIONS[i];
  const pct = Math.round((answered / TOTAL) * 100);
  const A = useAnalysisText();

  useEffect(() => { update((s) => ({ ...s, draft: { ...s.draft, index: i } })); }, [i, update]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = useCallback((k) => { clearTimeout(timer.current); setI(Math.max(0, Math.min(TOTAL, k))); }, []);
  const pick = useCallback((v) => {
    if (!q) return;
    update((s) => ({ ...s, draft: { ...s.draft, answers: { ...s.draft.answers, [q.id]: v } } }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setI((x) => Math.min(TOTAL, x + 1)), DELAY);
  }, [q, update]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input, textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-5]$/.test(e.key) && !review) pick(Number(e.key));
      else if (e.key === "?" && !review) pick(UNSURE);
      else if (e.key === "ArrowRight") go(i + 1);
      else if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, review, pick, go]);

  const submit = () => {
    update((s) => ({ ...s, submitted: { answers: { ...s.draft.answers }, date: new Date().toISOString() } }));
    nav("/hjerteanalyse/rapport");
  };
  const saveLater = () => { clearTimeout(timer.current); nav("/hjerteanalyse", { state: { saved: true } }); };

  const missing = QUESTIONS.map((x, k) => (answers[x.id] ? null : k)).filter((k) => k !== null);

  return (
    <div className="relative overflow-hidden" data-testid="analysis-survey">
      <div className="hidden lg:block absolute inset-y-0 left-0 w-[34%] tone"><img src={IMG.library} alt="" style={{ objectPosition: "60% 40%" }} /></div>
      <div className="hidden lg:block absolute inset-y-0 left-0 w-[34%] bg-gradient-to-r from-transparent via-forest/40 to-forest" />
      <div className="relative max-w-[1500px] mx-auto px-4 lg:px-8 py-8 sm:py-12 lg:pl-[24%]">
        <div className="card-parch p-5 sm:p-9">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:gap-6">
            <span className="font-display text-lg sm:text-xl font-semibold text-em whitespace-nowrap" data-testid="survey-counter">{review ? t("an.review") : t("an.qOf", { n: i + 1, total: TOTAL })}</span>
            <div className="h-2.5 rounded-full bg-gold/20 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={answered} aria-label={t("an.progress")}>
              <div className="h-full rounded-full bg-gradient-to-r from-[#0d4434] to-[#2f7a5a] transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-sm sm:text-base text-rich whitespace-nowrap font-semibold" data-testid="survey-answered">{t("an.pctDone", { pct })}</span>
          </div>

          {!review ? (
            <div key={q.id} className="reveal" style={{ animationDuration: ".45s" }}>
              <h2 className="font-display text-2xl sm:text-[2.1rem] text-em mt-8 leading-snug text-center max-w-4xl mx-auto min-h-[5.5rem] sm:min-h-[8rem] flex items-center justify-center" data-testid="survey-question">{A.questionText(q)}</h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3" role="radiogroup" aria-label={t("an.optsAria")}>
                {OPTS.map((o) => {
                  const on = answers[q.id] === o.v, unsure = o.v === UNSURE;
                  return (
                    <button key={o.key} role="radio" aria-checked={on} onClick={() => pick(o.v)}
                      className={`flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-1 rounded-xl border px-4 py-3 sm:py-5 min-h-[56px] sm:min-h-[118px] text-left sm:text-center transition-all ${on ? "bg-em text-ivory border-em shadow-[0_8px_20px_rgba(6,44,36,.35)]" : unsure ? "bg-[#ece4d2] border-gold/40 text-ink/80 hover:bg-[#f4eddc]" : "bg-white/70 border-gold/40 text-ink hover:bg-white hover:border-gold"}`}
                      data-testid={`survey-option-${o.key === "?" ? "u" : o.key}`}>
                      <span className={`font-display text-3xl font-semibold leading-none w-8 text-center sm:w-auto ${on ? "text-champ" : "text-em"}`}>{o.key}</span>
                      <span className="text-[.95rem] leading-tight">{A.answerLabel(o.v)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-8 text-center max-w-2xl mx-auto" data-testid="survey-review">
              <h2 className="font-display text-3xl sm:text-4xl text-em">{missing.length ? t("an.almost") : t("an.allDone")}</h2>
              <p className="mt-2 text-ink/85">{missing.length
                ? t("an.missingText", { n: missing.length })
                : t("an.readyText")}</p>
              {missing.length > 0 && <div className="flex flex-wrap justify-center gap-2 mt-4">{missing.map((k) => <button key={k} onClick={() => go(k)} className="btn btn-line !py-1.5 !px-3 text-sm" data-testid={`survey-missing-${k}`}>{t("an.qN", { n: k + 1 })}</button>)}</div>}
              <button className="btn btn-gold mt-6" disabled={missing.length > 0} onClick={submit} data-testid="survey-submit"><HeartPulse size={18} /> {t("an.submit")}</button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8 items-center">
            <button className="btn btn-line justify-self-start" disabled={i === 0} onClick={() => go(i - 1)} data-testid="survey-prev"><ArrowLeft size={18} /> {t("an.prev")}</button>
            <button className="btn btn-line justify-self-center col-span-2 sm:col-span-1 order-3 sm:order-none" onClick={saveLater} data-testid="survey-save-later"><Save size={18} /> {t("an.saveLater")}</button>
            {!review
              ? <button className="btn btn-gold justify-self-end" onClick={() => go(i + 1)} data-testid="survey-next">{i === TOTAL - 1 ? t("an.toReview") : t("an.next")} <ArrowRight size={18} /></button>
              : <span />}
          </div>
        </div>

        <details className="mt-5 card-em p-4 sm:p-5" open={review || undefined} key={review ? "r" : "q"}>
          <summary className="cursor-pointer text-champ font-display text-lg select-none">{t("an.overview", { n: answered, total: TOTAL })}</summary>
          <div className="grid grid-cols-10 gap-1.5 mt-4 max-w-[520px] mx-auto">
            {QUESTIONS.map((x, k) => (
              <button key={x.id} onClick={() => go(k)} aria-label={t(answers[x.id] ? "an.jumpAnswered" : "an.jumpUnanswered", { n: k + 1 })} className={`aspect-square rounded-full text-xs border transition-colors ${k === i ? "bg-champ text-em border-champ font-bold" : answers[x.id] ? "bg-[#2f7a5a] border-[#2f7a5a] text-ivory" : "border-gold/50 text-ivory/80 hover:bg-gold/15"}`} data-testid={`survey-jump-${k}`}>{k + 1}</button>
            ))}
          </div>
          <p className="text-xs text-ivory/60 mt-4 text-center hidden sm:block">{t("an.keys")}</p>
        </details>
        <StorageNote className="text-xs text-ivory/70 mt-4 flex items-center gap-1.5 justify-center" />
      </div>
    </div>
  );
}
