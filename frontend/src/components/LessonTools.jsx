// Diskrete verktøy i undervisningen: marker som fullført, bokmerke og «Skriv notat».
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Bookmark, BookmarkCheck, NotebookPen, X, Plus, Undo2 } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { ops, moduleProgress } from "../journey/model";
import { NoteEditor } from "./NoteEditor";
import { relDay } from "./Journey";

export function BookmarkButton({ path, title, moduleId, className = "" }) {
  const { state, dispatch } = useJourney();
  const on = state.bookmarks.some((b) => b.path === path);
  return (
    <button type="button" onClick={() => dispatch(on ? ops.removeBookmark(path) : ops.addBookmark(path, title, moduleId))} aria-pressed={on}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${on ? "bg-champ/50 border-gold text-em" : "bg-white/60 border-gold/50 text-rich hover:bg-white"} ${className}`} data-testid="bookmark-toggle">
      {on ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}{on ? "Bokmerket" : "Bokmerke"}
    </button>
  );
}

export function NotesDrawer({ moduleId, lessonId, context, onClose }) {
  const { state } = useJourney();
  const notes = state.notes.filter((n) => n.moduleId === moduleId && (n.lessonId || null) === (lessonId || null)).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  // Et nytt notat lagres først når brukeren skriver noe, slik at det ikke blir liggende tomme notater.
  const [current, setCurrent] = useState(notes[0] ? notes[0].id : null);
  const [draft, setDraft] = useState(() => (notes.length ? null : ops.newNote(moduleId, lessonId)));
  const id = current || (draft && draft.id);
  const note = state.notes.find((n) => n.id === id) || draft;
  const create = () => { const n = ops.newNote(moduleId, lessonId); setDraft(n); setCurrent(null); };
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="fixed inset-0 z-50 no-print" data-testid="notes-drawer">
      <button className="absolute inset-0 bg-black/40" aria-label="Lukk notatpanelet" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label="Skriv notat" className="absolute right-0 bottom-0 sm:top-0 w-full sm:w-[460px] max-h-[88vh] sm:max-h-none sm:h-full card-parch !rounded-b-none sm:!rounded-r-none p-4 sm:p-5 overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-em flex items-center gap-2"><NotebookPen className="text-gold" size={22} /> Mine notater</h2>
          <button className="iconbtn !text-em !border-gold/60" onClick={onClose} aria-label="Lukk" data-testid="notes-drawer-close"><X size={18} /></button>
        </div>
        <p className="text-xs text-rich mb-3">{context}</p>
        {notes.length > 1 && (
          <div className="flex flex-wrap gap-1.5 mb-3">{notes.map((n) => <button key={n.id} onClick={() => setCurrent(n.id)} className={`text-xs px-2.5 py-1 rounded-full border ${n.id === id ? "bg-em text-champ border-em" : "border-gold/60 bg-white/60"}`}>{n.title || "Uten tittel"}</button>)}</div>
        )}
        {note && <NoteEditor key={note.id} note={note} autoFocus compact onDeleted={() => { const rest = notes.filter((n) => n.id !== note.id); setCurrent(rest[0] ? rest[0].id : null); if (!rest.length) setDraft(ops.newNote(moduleId, lessonId)); }} />}
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="btn btn-line !py-1.5 !px-3 text-sm" onClick={create} data-testid="notes-drawer-new"><Plus size={15} /> Nytt notat</button>
          <Link to={`/min-reise/notater?modul=${moduleId}${lessonId ? `&leksjon=${lessonId}` : ""}`} className="btn btn-line !py-1.5 !px-3 text-sm" onClick={onClose}>Åpne notatboken</Link>
        </div>
      </aside>
    </div>
  );
}

export function NoteButton({ moduleId, lessonId, context }) {
  const { state } = useJourney();
  const [open, setOpen] = useState(false);
  const n = state.notes.filter((x) => x.moduleId === moduleId && (x.lessonId || null) === (lessonId || null)).length;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-white/60 px-3 py-1.5 text-sm text-rich hover:bg-white" data-testid="note-open">
        <NotebookPen size={16} /> Skriv notat{n ? ` (${n})` : ""}
      </button>
      {open && <NotesDrawer moduleId={moduleId} lessonId={lessonId} context={context} onClose={() => setOpen(false)} />}
    </>
  );
}

// Verktøylinje øverst i en leksjon. Registrerer også siste besøkte leksjon.
export function LessonToolbar({ m, part, unit, idx }) {
  const { state, dispatch } = useJourney();
  const done = !!(state.lessons[m.slug] || {})[part.slug];
  useEffect(() => {
    const l = state.last;
    if (!l || l.moduleId !== m.slug || l.lessonId !== part.slug) dispatch(ops.last(m.slug, part.slug));
  }, [m.slug, part.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-wrap items-center gap-2 mt-4 no-print" data-testid="lesson-toolbar">
      <span className={`inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full ${done ? "bg-[#2f7a5a] text-ivory" : "bg-white/60 border border-gold/50 text-ink/70"}`} data-testid="lesson-status">
        {done ? <CheckCircle2 size={16} /> : <Circle size={16} />}{done ? "Fullført" : "Ikke fullført"}
      </span>
      <BookmarkButton path={`/moduler/${m.slug}/${part.slug}`} title={`${part.title} – ${m.name}`} moduleId={m.slug} />
      <NoteButton moduleId={m.slug} lessonId={part.slug} context={`Modul ${String(m.num).padStart(2, "0")} – ${m.name} · ${unit} ${idx + 1}: ${part.title}`} />
    </div>
  );
}

// Knapp nederst i leksjonen. En leksjon regnes ikke som fullført bare fordi den åpnes.
export function CompleteLesson({ m, part }) {
  const { state, dispatch } = useJourney();
  const at = (state.lessons[m.slug] || {})[part.slug];
  const p = moduleProgress(state, m.slug);
  return (
    <div className={`mt-8 rounded-xl border p-4 flex flex-wrap items-center gap-3 no-print ${at ? "border-[#2f7a5a]/50 bg-[#eef5ee]" : "border-gold/50 bg-white/50"}`} data-testid="lesson-complete-box">
      <div className="flex-1 min-w-[14rem]">
        <p className="font-display text-xl font-semibold text-em">{at ? "Du har fullført denne delen" : "Ferdig med denne delen?"}</p>
        <p className="text-sm text-ink/80">{at ? `Markert ${relDay(at).toLowerCase()}. ` : ""}Modulen: {p.done} av {p.total} fullført{p.quiz.passed ? ", kunnskapstesten er bestått" : ""}.</p>
      </div>
      {at
        ? <button className="btn btn-line !py-2" onClick={() => dispatch(ops.lesson(m.slug, part.slug, false))} data-testid="lesson-uncomplete"><Undo2 size={17} /> Fjern markering</button>
        : <button className="btn btn-em !py-2" onClick={() => dispatch(ops.lesson(m.slug, part.slug, true))} data-testid="lesson-complete"><CheckCircle2 size={18} /> Marker som fullført</button>}
    </div>
  );
}

// Fremdrift for en modul (moduloversikt og modulside).
export function ModuleProgressBadge({ slug, light }) {
  const { state } = useJourney();
  const p = moduleProgress(state, slug);
  if (!p || (!p.started && !p.completed)) return null;
  return (
    <div className={`mt-2 ${light ? "text-ivory" : ""}`} data-testid={`module-progress-${slug}`}>
      <div className="flex items-center justify-between text-xs mb-1"><span className={p.completed ? "text-[#2f7a5a] font-semibold" : "text-rich"}>{p.completed ? "Fullført" : `${p.done} av ${p.total} fullført`}</span><span className="text-rich tabular-nums">{p.pct} %</span></div>
      <div className="h-1.5 rounded-full bg-gold/25 overflow-hidden"><div className={`h-full rounded-full ${p.completed ? "bg-[#2f7a5a]" : "bg-gradient-to-r from-[#d9b66c] to-[#c9a45c]"}`} style={{ width: `${p.pct}%` }} /></div>
    </div>
  );
}
