import { Link } from "react-router-dom";
import { ChevronRight, Home, Trophy, ExternalLink } from "lucide-react";
import { pad } from "../data";
import { ModuleProgressBadge } from "./LessonTools";
import { useI18n } from "../i18n";

export function ModuleCard({ m, i = 0 }) {
  const { t } = useI18n();
  return (
    <Link to={`/moduler/${m.slug}`} className="mod-card reveal" style={{ animationDelay: `${i * 60}ms` }} data-testid={`module-card-${m.slug}`}>
      <span className="mod-num">{pad(m.num)}</span>
      <div className="tone arch aspect-[4/3]"><img src={m.img} alt={t("common.illustrationFor", { name: m.name })} loading="lazy" /></div>
      <div className="text-center mt-3 px-1">
        <h3 className="font-display text-xl font-semibold text-em leading-tight">{m.name}</h3>
        {m.num > 1 && <p className="ar text-gold text-lg leading-snug">{m.ar}</p>}
        <p className="text-sm text-rich/80">{m.short}</p>
        <ModuleProgressBadge slug={m.slug} />
      </div>
    </Link>
  );
}

export function TreatmentCard({ n, t: title, d, to }) {
  const { t } = useI18n();
  return (
    <Link to={to} className="flex gap-4 items-start panel p-4 hover:bg-white transition-colors group" data-testid={`treatment-card-${n}`}>
      <span className="w-11 h-11 shrink-0 rounded-full grid place-items-center font-display text-xl font-bold text-em bg-[radial-gradient(circle,#F2D897,#C9A45C)] border border-[#a9843f]">{n}</span>
      <div className="min-w-0">
        <div className="font-display text-xl font-semibold text-em leading-tight">{t("common.cureN", { n, t: title })}</div>
        <p className="text-sm text-ink/80 mt-1">{d}</p>
      </div>
      <ChevronRight className="ml-auto text-gold shrink-0 group-hover:translate-x-1 transition-transform" />
    </Link>
  );
}

export function Breadcrumb({ items }) {
  const { t } = useI18n();
  return (
    <nav className="flex flex-wrap items-center gap-1 text-sm text-rich" aria-label={t("common.breadcrumb")} data-testid="breadcrumb">
      <Link to="/" className="hover:text-gold" aria-label={t("nav.home")}><Home size={16} /></Link>
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1"><ChevronRight size={14} className="text-gold" />
          {it.to ? <Link to={it.to} className="hover:text-gold hover:underline">{it.label}</Link> : <span className="text-ink/70">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function QuizCta({ m }) {
  const { t } = useI18n();
  return (
    <div className="card-em p-6" data-testid="quiz-cta">
      <div className="flex items-center gap-3"><Trophy className="text-champ" size={34} /><h3 className="font-display text-2xl text-champ">{t("common.quiz")}</h3></div>
      <div className="goldline my-3" />
      <p className="text-ivory/85">{t("common.quizInfo")}</p>
      <Link to={`/moduler/${m.slug}/kunnskapstest`} className="btn btn-gold w-full mt-4" data-testid="start-quiz-button">{t("common.startQuiz")} <ChevronRight size={18} /></Link>
    </div>
  );
}

export function BookCover({ b, small }) {
  return (
    <div className={`relative rounded-[4px_10px_10px_4px] border-2 border-[#b8924a] shadow-[6px_8px_18px_rgba(0,0,0,.45)] grid place-items-center text-center ${small ? "w-12 h-16 p-1" : "aspect-[3/4] p-5"}`} style={{ background: `linear-gradient(135deg, ${b.color}, #0b0b08 140%)` }}>
      <div className="absolute inset-2 border border-[#E8C77F]/60 rounded" />
      {!small && <div className="relative"><p className="font-display text-champ text-xl leading-tight font-semibold">{b.title}</p><div className="goldline my-3" /><p className="text-[11px] text-ivory/80 tracking-wider uppercase">{b.author}</p></div>}
    </div>
  );
}

export function BookRow({ b }) {
  return (
    <a href={b.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 panel p-3 hover:bg-white transition-colors" data-testid={`book-row-${b.key}`}>
      <BookCover b={b} small />
      <div className="min-w-0"><div className="font-display text-lg font-semibold text-em leading-tight">{b.title}</div><div className="text-xs text-rich">{b.author}</div></div>
      <ExternalLink size={16} className="ml-auto text-gold shrink-0" />
    </a>
  );
}

export function NotFound() {
  const { t } = useI18n();
  return (
    <div className="max-w-xl mx-auto my-20 card-parch p-10 text-center" data-testid="not-found">
      <h1 className="font-display text-4xl text-em">{t("common.notFoundTitle")}</h1>
      <p className="mt-3">{t("common.notFoundText")}</p>
      <Link to="/" className="btn btn-em mt-6">{t("common.backHome")}</Link>
    </div>
  );
}
