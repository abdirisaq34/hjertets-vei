import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, RotateCcw, BookOpen, Award, AlertTriangle } from "lucide-react";
import { useI18n, useContent } from "../i18n";
import { useJourney } from "../journey/JourneyProvider";
import { ops, quizInfo } from "../journey/model";

function History({ m }) {
  const { state, auth } = useJourney();
  const { t } = useI18n();
  const q = quizInfo(state, m.slug);
  if (!q.attempts.length) return null;
  return (
    <p className="text-sm mt-3 opacity-90" data-testid="quiz-history-summary">
      {t("quiz.best", { score: q.best.score, total: q.best.total })} · {t("quiz.attempts", { n: q.attempts.length })} {auth.isUser ? t("quiz.savedAccount") : t("quiz.savedTemp")} · <Link to="/min-reise/tester" className="underline">{t("quiz.history")}</Link>
    </p>
  );
}

function Result({ m, ans, onRetry }) {
  const score = ans.filter((a, k) => a === m.quiz[k].a).length;
  const passed = score >= 5;
  const { t } = useI18n();
  const { MODULES } = useContent();
  const next = MODULES[MODULES.findIndex((x) => x.slug === m.slug) + 1];
  return (
    <div className="space-y-6" data-testid="quiz-result">
      <div className={`${passed ? "card-em" : "card-parch"} p-8 text-center`}>
        {passed ? <Award size={64} className="mx-auto text-champ" /> : <AlertTriangle size={60} className="mx-auto text-[#8a5a2c]" />}
        <h2 className={`font-display text-4xl mt-3 ${passed ? "text-champ" : "text-em"}`} data-testid="quiz-result-status">{passed ? t("quiz.passed") : t("quiz.notPassed")}</h2>
        <p className="text-2xl font-display mt-1" data-testid="quiz-result-score">{t("quiz.score", { score, total: m.quiz.length, pct: score * 10 })}</p>
        <p className={`mt-2 max-w-lg mx-auto ${passed ? "text-ivory/85" : ""}`}>{passed ? t("quiz.passedText") : t("quiz.failedText")}</p>
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          {passed && next && <Link to={`/moduler/${next.slug}`} className="btn btn-gold" data-testid="quiz-next-module-button">{t("quiz.nextModule")} <ArrowRight size={18} /></Link>}
          {passed && !next && <Link to="/moduler" className="btn btn-gold" data-testid="quiz-all-modules-button">{t("quiz.allModules")} <ArrowRight size={18} /></Link>}
          {!passed && <Link to={`/moduler/${m.slug}`} className="btn btn-em" data-testid="quiz-back-to-lessons-button"><BookOpen size={18} /> {t("quiz.backToLessons")}</Link>}
          <button onClick={onRetry} className={`btn ${passed ? "btn-ghost" : "btn-line"}`} data-testid="quiz-retry-button"><RotateCcw size={18} /> {t("quiz.retry")}</button>
        </div>
        <History m={m} />
      </div>
      <div className="card-parch p-5 sm:p-8">
        <h3 className="font-display text-3xl text-em mb-4">{t("quiz.review")}</h3>
        <ol className="space-y-4">
          {m.quiz.map((q, k) => {
            const ok = ans[k] === q.a;
            return (
              <li key={k} className="panel p-4" data-testid={`quiz-review-${k}`}>
                <div className="flex gap-2 items-start font-semibold">{ok ? <CheckCircle2 className="text-rich shrink-0" /> : <XCircle className="text-[#9b3b2b] shrink-0" />}<span>{k + 1}. {q.q}</span></div>
                {!ok && <p className="mt-2 text-sm text-[#9b3b2b]">{t("quiz.yourAnswer")} {ans[k] === null ? t("quiz.unanswered") : q.o[ans[k]]}</p>}
                <p className="mt-1 text-sm text-rich"><b>{t("quiz.correct")}</b> {q.o[q.a]}</p>
                <p className="mt-2 text-[0.98rem]">{q.e}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export function Quiz({ m }) {
  const { dispatch } = useJourney();
  const { t } = useI18n();
  const n = m.quiz.length;
  const [i, setI] = useState(0);
  const [ans, setAns] = useState(Array(n).fill(null));
  const [done, setDone] = useState(false);
  const reset = () => { setI(0); setAns(Array(n).fill(null)); setDone(false); window.scrollTo(0, 0); };
  if (done) return <Result m={m} ans={ans} onRetry={reset} />;
  const q = m.quiz[i];
  const open = ans.filter((a) => a === null).length;
  const pick = (k) => setAns(ans.map((a, j) => (j === i ? k : a)));
  return (
    <div className="card-parch p-5 sm:p-8" data-testid="quiz-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="badge" data-testid="quiz-counter">{t("quiz.counter", { i: i + 1, n })}</span>
        <span className="text-sm text-rich">{t("quiz.answered", { a: n - open, n })}</span>
      </div>
      <div className="h-1.5 rounded-full bg-gold/20 mt-4 overflow-hidden"><div className="h-full bg-gradient-to-r from-rich to-gold transition-all" style={{ width: `${((i + 1) / n) * 100}%` }} /></div>
      <h2 className="font-display text-2xl sm:text-3xl text-em mt-6 leading-snug" data-testid="quiz-question">{q.q}</h2>
      <div className="mt-5 space-y-3" role="radiogroup" aria-label={q.q}>
        {q.o.map((o, k) => (
          <button key={k} role="radio" aria-checked={ans[i] === k} onClick={() => pick(k)} className={`w-full text-left flex gap-3 items-center rounded-xl border px-4 py-3 transition-colors ${ans[i] === k ? "bg-champ/40 border-gold" : "bg-white/60 border-gold/40 hover:bg-white"}`} data-testid={`quiz-option-${k}`}>
            <span className={`w-5 h-5 rounded-full border-2 shrink-0 grid place-items-center ${ans[i] === k ? "border-rich" : "border-gold/70"}`}>{ans[i] === k && <span className="w-2.5 h-2.5 rounded-full bg-rich" />}</span>
            <span>{o}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-between gap-3 mt-8">
        <button className="btn btn-line" disabled={i === 0} onClick={() => setI(i - 1)} data-testid="quiz-prev-button"><ArrowLeft size={18} /> {t("quiz.prev")}</button>
        {i < n - 1
          ? <button className="btn btn-em" onClick={() => setI(i + 1)} data-testid="quiz-next-button">{t("quiz.next")} <ArrowRight size={18} /></button>
          : <button className="btn btn-gold" onClick={() => { dispatch(ops.quiz(m.slug, ans.filter((a, k) => a === m.quiz[k].a).length, n)); setDone(true); window.scrollTo(0, 0); }} data-testid="quiz-submit-button">{t("quiz.submit")}</button>}
      </div>
      {i === n - 1 && open > 0 && <p className="text-sm text-[#8a5a2c] mt-3 text-right" data-testid="quiz-unanswered-warning">{t("quiz.unansweredWarning", { n: open })}</p>}
      <div className="flex flex-wrap gap-2 mt-6 justify-center">
        {m.quiz.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={t("quiz.goTo", { n: k + 1 })} className={`w-8 h-8 rounded-full text-sm border ${k === i ? "bg-em text-champ border-em" : ans[k] !== null ? "bg-champ/50 border-gold" : "border-gold/50"}`} data-testid={`quiz-jump-${k}`}>{k + 1}</button>)}
      </div>
    </div>
  );
}
