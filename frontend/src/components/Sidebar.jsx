import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronDown, Trophy, Check } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { moduleProgress } from "../journey/model";
import { pad, label } from "../data";
import { useI18n, useContent } from "../i18n";
import { MosqueSilhouette } from "./Ornaments";

function Sidebar({ current, part }) {
  const [open, setOpen] = useState(false);
  const { state } = useJourney();
  const { t } = useI18n();
  const { MODULES, QURAN } = useContent();
  return (
    <aside className="lg:w-[290px] shrink-0">
      <button className="lg:hidden w-full btn btn-ghost justify-between" onClick={() => setOpen(!open)} data-testid="sidebar-toggle">
        {t("common.sidebarToggle")} <ChevronDown size={18} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`${open ? "block" : "hidden"} lg:block sidebar-panel mt-3 lg:mt-0 lg:sticky lg:top-24 overflow-hidden`} data-testid="module-sidebar">
        <div className="p-4 lg:max-h-[calc(100vh-7rem)] overflow-y-auto">
          <Link to="/moduler" className="flex items-center gap-2 text-sm text-champ hover:underline" data-testid="sidebar-back-link"><ArrowLeft size={16} /> {t("common.toModules")}</Link>
          <div className="mt-4 pb-3 border-b border-gold/30">
            <div className="font-display text-xl text-champ leading-tight">{t("nav.program")}</div>
            <div className="text-sm text-ivory/70">{t("common.programSub")}</div>
          </div>
          <nav className="mt-3 space-y-1">
            {MODULES.map((m) => (
              <div key={m.slug}>
                <Link to={`/moduler/${m.slug}`} className={`sb-mod ${m.slug === current ? "active" : ""}`} data-testid={`sidebar-module-${m.slug}`}>
                  <span className="num">{moduleProgress(state, m.slug).completed ? <Check size={14} aria-label={t("common.completed")} /> : pad(m.num)}</span><span>{label(m)}</span>
                </Link>
                {m.slug === current && (
                  <ol className="ml-6 my-2 pl-3 border-l border-gold/30 space-y-0.5">
                    {m.parts.map((p, i) => (
                      <li key={p.slug}><Link to={`/moduler/${m.slug}/${p.slug}`} className={`sb-part ${p.slug === part ? "active" : ""}`} data-testid={`sidebar-part-${p.slug}`}>{(state.lessons[m.slug] || {})[p.slug] ? <Check size={13} className="inline -mt-0.5 mr-1 text-[#7fd1a6]" aria-label={t("common.completed")} /> : null}{i + 1}. {p.title}</Link></li>
                    ))}
                    <li><Link to={`/moduler/${m.slug}/kunnskapstest`} className={`sb-part flex items-center gap-2 ${part === "kunnskapstest" ? "active" : ""}`} data-testid="sidebar-quiz-link"><Trophy size={14} className="text-gold" /> {t("common.finalQuiz")}</Link></li>
                  </ol>
                )}
              </div>
            ))}
          </nav>
          <div className="mt-6 text-center">
            <MosqueSilhouette className="w-full opacity-90" />
            <p className="font-display italic text-ivory/80 leading-snug mt-2">«{QURAN.q91_9_10.no}»</p>
            <p className="text-xs text-gold mt-1">{t("common.verse91")}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function ModuleShell({ current, part, children }) {
  return (
    <div className="max-w-[1500px] mx-auto px-3 sm:px-5 lg:px-6 py-6 flex flex-col lg:flex-row gap-6">
      <Sidebar current={current} part={part} />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
