import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, LayoutGrid, Trophy } from "lucide-react";
import { getModule, pad, label } from "../data";
import { ModuleShell } from "../components/Sidebar";
import { Breadcrumb, QuizCta, BookRow, NotFound } from "../components/Cards";
import { Blocks } from "../components/Blocks";
import { ConnectionDiagram } from "../components/Diagrams";
import { Divider } from "../components/Ornaments";
import { BOOKS } from "../data/books";
import { LessonToolbar, CompleteLesson } from "../components/LessonTools";

export default function LessonPage() {
  const { slug, part } = useParams();
  const m = getModule(slug);
  const idx = m ? m.parts.findIndex((p) => p.slug === part) : -1;
  if (idx < 0) return <NotFound />;
  const p = m.parts[idx], prev = m.parts[idx - 1], next = m.parts[idx + 1];
  const unit = m.num === 1 ? "Leksjon" : "Del";
  return (
    <ModuleShell current={slug} part={part}>
      <div className="grid 2xl:grid-cols-[1fr_330px] gap-6">
        <article className="card-parch px-5 py-6 sm:px-10 sm:py-9" data-testid="lesson-page">
          <Breadcrumb items={[{ label: "Moduler", to: "/moduler" }, { label: `Modul ${pad(m.num)} – ${m.name}`, to: `/moduler/${m.slug}` }, { label: p.title }]} />
          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="badge" data-testid="lesson-badge">Modul {pad(m.num)} – {unit} {idx + 1} av {m.parts.length}</span>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-em mt-3 leading-tight" data-testid="lesson-title">{p.title}</h1>
              <p className="text-rich mt-1">{label(m)}</p>
              <LessonToolbar m={m} part={p} unit={unit} idx={idx} />
            </div>
            <span className="ar text-4xl text-gold">{m.ar}</span>
          </div>
          <Divider className="my-6" />
          <div className="prose-ha max-w-[46rem]"><Blocks blocks={p.blocks} mod={m} /></div>
          <CompleteLesson key={p.slug} m={m} part={p} />
          <p className="text-xs text-rich/70 mt-10 border-t border-gold/30 pt-4 max-w-[46rem]">Brødteksten er redaksjonelle forklaringer skrevet for Hjerteakademiet. Bokser merket «Klassisk perspektiv» gjengir hovedtrekk fra den klassiske tradisjonen, og «Eksempel fra hverdagen» er moderne pedagogiske eksempler. Innholdet bør gjennomgå faglig kontroll før offisiell publisering.</p>
          <nav className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center" aria-label="Leksjonsnavigasjon">
            <div>{prev ? <Link to={`/moduler/${m.slug}/${prev.slug}`} className="btn btn-line w-full sm:w-auto" data-testid="prev-lesson-button"><ArrowLeft size={18} /> Forrige {unit.toLowerCase()}</Link> : <span />}</div>
            <div className="text-center">
              <Link to={`/moduler/${m.slug}`} className="inline-flex items-center gap-2 text-sm text-rich hover:text-gold" data-testid="back-to-module-link"><LayoutGrid size={16} /> Tilbake til moduloversikten</Link>
              <div className="flex justify-center gap-1.5 mt-2 flex-wrap">{m.parts.map((x, i) => <Link key={x.slug} to={`/moduler/${m.slug}/${x.slug}`} aria-label={`${unit} ${i + 1}`} className={`w-2.5 h-2.5 rounded-full ${i === idx ? "bg-rich" : "bg-gold/40 hover:bg-gold"}`} />)}</div>
            </div>
            <div className="sm:text-right">
              {next ? <Link to={`/moduler/${m.slug}/${next.slug}`} className="btn btn-em w-full sm:w-auto" data-testid="next-lesson-button">Neste {unit.toLowerCase()} <ArrowRight size={18} /></Link>
                : <Link to={`/moduler/${m.slug}/kunnskapstest`} className="btn btn-gold w-full sm:w-auto" data-testid="lesson-to-quiz-button"><Trophy size={18} /> Til kunnskapstesten</Link>}
            </div>
          </nav>
        </article>
        <aside className="hidden 2xl:block space-y-6">
          <div className="card-parch p-5 sticky top-24 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-em">Sammenheng i hjertesykdommene</h2>
            <ConnectionDiagram focus={m.num === 1 ? null : m.slug} compact />
            <div className="goldline" />
            <h2 className="font-display text-xl font-semibold text-em">Kilder og videre lesning</h2>
            <div className="space-y-2">{(m.books || []).slice(0, 2).map((b) => <BookRow key={b.b} b={{ key: b.b, ...BOOKS[b.b] }} />)}</div>
            <QuizCta m={m} />
          </div>
        </aside>
      </div>
    </ModuleShell>
  );
}
