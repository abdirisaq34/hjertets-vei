import { Link, useParams } from "react-router-dom";
import { ArrowRight, Trophy, BookOpen, ScrollText, Sprout, Search, HeartHandshake, Scale, Network, TrendingUp, Leaf, ClipboardCheck, Library, Heart, Layers, Sparkles, Compass } from "lucide-react";
import { useContent, useI18n } from "../i18n";
import { ModuleShell } from "../components/Sidebar";
import { Breadcrumb, TreatmentCard, QuizCta, BookRow, NotFound } from "../components/Cards";
import { ConnectionDiagram, StagesDiagram, Diagram } from "../components/Diagrams";
import { BookmarkButton, ModuleProgressBadge, NoteButton } from "../components/LessonTools";
import { useJourney } from "../journey/JourneyProvider";
import { CheckCircle2 } from "lucide-react";

export const ICONS = { BookOpen, ScrollText, Sprout, Search, HeartHandshake, Scale, Network, TrendingUp, Leaf, ClipboardCheck, Library, Heart, Layers, Sparkles, Compass };
const H2 = ({ children }) => <h2 className="font-display text-3xl font-semibold text-em mb-4">{children}</h2>;

export default function ModulePage() {
  const { slug } = useParams();
  const { state } = useJourney();
  const { getModule, pad, label, BOOKS } = useContent();
  const { t } = useI18n();
  const m = getModule(slug);
  if (!m) return <NotFound />;
  const doneMap = state.lessons[m.slug] || {};
  const intro = m.slug === "hjertet";
  const unit = t(intro ? "model.lesson" : "model.part");
  return (
    <ModuleShell current={slug}>
      <div className="card-parch p-4 sm:p-6" data-testid="module-page">
        <Breadcrumb items={[{ label: t("nav.modules"), to: "/moduler" }, { label: t("pages.moduleColon", { n: pad(m.num), name: m.name }) }]} />
        <section className="grid md:grid-cols-[300px_1fr] gap-6 mt-4 items-center">
          <div className="tone arch aspect-[4/5] md:aspect-[3/4] border-2 border-gold/70"><img src={m.img} alt={t("pages.illustration", { name: m.name })} /></div>
          <div>
            <span className="badge">{t("pages.moduleOf", { n: m.num, total: 11 })}</span>
            <div className="flex flex-wrap items-center gap-4 mt-3">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-em leading-tight" data-testid="module-title">{label(m)}</h1>
              <span className="ar text-3xl sm:text-4xl text-gold border border-gold/60 rounded-full px-5 py-1 bg-ivory">{m.ar}</span>
            </div>
            <p className="mt-4 text-[1.08rem] leading-relaxed">{m.intro}</p>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link to={`/moduler/${m.slug}/${m.parts[0].slug}`} className="btn btn-em" data-testid="module-start-button">{t(intro ? "pages.startFirstLesson" : "pages.startFirstPart")} <ArrowRight size={18} /></Link>
              <Link to={`/moduler/${m.slug}/kunnskapstest`} className="btn btn-line" data-testid="module-quiz-button"><Trophy size={18} /> {t("common.quiz")}</Link>
            </div>
            <div className="flex flex-wrap gap-2 mt-4 no-print">
              <BookmarkButton path={`/moduler/${m.slug}`} title={t("pages.moduleDash", { n: pad(m.num), name: m.name })} moduleId={m.slug} />
              <NoteButton moduleId={m.slug} lessonId={null} context={t("notes.ctxModule", { code: pad(m.num), name: m.name })} />
            </div>
            <div className="max-w-sm"><ModuleProgressBadge slug={m.slug} /></div>
          </div>
        </section>
      </div>

      <div className="grid xl:grid-cols-[1fr_380px] gap-6 mt-6">
        <div className="space-y-6">
          <section className="card-parch p-5 sm:p-7" data-testid="module-parts">
            <H2>{t("pages.parts")}</H2>
            <div className="grid sm:grid-cols-2 gap-3">
              {m.parts.map((p, i) => {
                const I = ICONS[p.icon] || BookOpen;
                return (
                  <Link key={p.slug} to={`/moduler/${m.slug}/${p.slug}`} className="panel p-4 flex gap-3 items-center hover:bg-white transition-colors group" data-testid={`part-card-${p.slug}`}>
                    {doneMap[p.slug] ? <CheckCircle2 className="text-[#2f7a5a] shrink-0" size={26} strokeWidth={1.6} aria-label={t("common.completed")} /> : <I className="text-gold shrink-0" size={26} strokeWidth={1.5} />}
                    <div><div className="text-xs uppercase tracking-wider text-gold">{unit} {i + 1}</div><div className="font-display text-lg font-semibold text-em leading-tight">{p.title}</div></div>
                    <ArrowRight size={16} className="ml-auto text-gold group-hover:translate-x-1 transition-transform shrink-0" />
                  </Link>
                );
              })}
            </div>
          </section>
          {intro ? (
            <section className="card-parch p-5 sm:p-7 space-y-6"><Diagram k="nafs" /><Diagram k="heartStates" /></section>
          ) : (
            <>
              <section className="card-parch p-5 sm:p-7"><H2>{t("pages.connection")}</H2><ConnectionDiagram focus={m.slug} /></section>
              <section className="card-parch p-5 sm:p-7"><H2>{t("pages.development")}</H2><StagesDiagram stages={m.stages} /></section>
            </>
          )}
        </div>
        <div className="space-y-6">
          <section className="card-parch p-5 sm:p-6" data-testid="module-treatments">
            <h2 className="font-display text-2xl font-semibold text-em mb-4 flex items-center gap-2"><Leaf className="text-gold" /> {intro ? t("pages.pillars") : t("pages.treatment")}</h2>
            <div className="space-y-3">{m.cards.map((c, i) => <TreatmentCard key={i} n={i + 1} t={c.t} d={c.d} to={`/moduler/${m.slug}/${c.to}`} />)}</div>
          </section>
          <section className="card-parch p-5 sm:p-6">
            <h2 className="font-display text-2xl font-semibold text-em mb-4 flex items-center gap-2"><Library className="text-gold" /> {t("pages.sourcesReading")}</h2>
            <div className="space-y-2">{(m.books || []).map((b) => <BookRow key={b.b} b={{ key: b.b, ...BOOKS[b.b] }} />)}</div>
            {!intro && <Link to={`/moduler/${m.slug}/kilder`} className="text-sm text-rich underline mt-3 inline-block" data-testid="module-sources-link">{t("pages.allSources")}</Link>}
          </section>
          <QuizCta m={m} />
        </div>
      </div>
    </ModuleShell>
  );
}
