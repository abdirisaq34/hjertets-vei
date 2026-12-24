// «Min notatbok»: personlige notater organisert etter modul og leksjon.
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { NotebookPen, Plus, Search, Printer, Download, ChevronDown, FileText, Lock } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { getCatalog, ops, filterNotes, getCatalogModule } from "../journey/model";
import { useI18n, t, getLang, fmtDate as fmtD } from "../i18n";
import { JourneyShell, Card, Empty, GuestNotice, fmtDate, fmtDateTime, relDay } from "../components/Journey";
import { NoteEditor, NoteBody, noteContext } from "../components/NoteEditor";
import { saveFile, today } from "../lib/download";

const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function notesHtml(notes) {
  const fmt = (b) => esc(b).split("\n").map((l) => (/^##? /.test(l) ? `<h3>${l.replace(/^##? /, "")}</h3>` : /^\s*[-*] /.test(l) ? `<li>${l.replace(/^\s*[-*] /, "")}</li>` : l.trim() ? `<p>${l}</p>` : "")).join("\n").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return `<!DOCTYPE html><html lang="${getLang()}"><head><meta charset="utf-8"><title>${esc(t("notebook.title"))} – ${esc(t("common.brandName"))}</title><style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 20px;color:#18231E}h1{color:#062C24}h2{color:#062C24;border-bottom:1px solid #C9A45C;padding-bottom:4px;margin-top:36px}.meta{color:#104536;font-size:13px}h3{color:#062C24}</style></head><body><h1>${esc(t("notebook.title"))}</h1><p class="meta">${esc(t("common.brandName"))} · ${esc(t("notebook.exported", { date: fmtD(new Date(), { day: "numeric", month: "numeric", year: "numeric" }) }))}</p>${notes.map((n) => `<h2>${esc(n.title || t("lesson.untitled"))}</h2><p class="meta">${esc(noteContext(n))} · ${esc(t("notebook.lastEdited", { when: fmtDateTime(n.updatedAt) }))}</p>${fmt(n.body)}`).join("\n")}</body></html>`;
}

export default function Notebook() {
  const { t } = useI18n();
  const CATALOG = getCatalog();
  const { state, auth } = useJourney();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [moduleId, setModuleId] = useState(params.get("modul") || "");
  const [lessonId, setLessonId] = useState(params.get("leksjon") || "");
  const [openTree, setOpenTree] = useState(params.get("modul") || null);
  const [msg, setMsg] = useState("");
  const selectedId = params.get("notat");
  const list = useMemo(() => filterNotes(state.notes, { q, moduleId, lessonId }), [state.notes, q, moduleId, lessonId]);
  const [draft, setDraft] = useState(null);
  const selected = state.notes.find((n) => n.id === selectedId) || (draft && draft.id === selectedId ? draft : null);
  const mod = moduleId ? getCatalogModule(moduleId) : null;
  const count = (mid, lid) => state.notes.filter((n) => n.moduleId === mid && (lid === undefined || (lid === "_modul" ? !n.lessonId : n.lessonId === lid))).length;
  const select = (id) => { const p = new URLSearchParams(params); if (id) p.set("notat", id); else p.delete("notat"); setParams(p, { replace: false }); };
  const create = () => {
    const mid = moduleId || (selected && selected.moduleId) || "hjertet";
    // Lagres først når noe er skrevet.
    const n = ops.newNote(mid, lessonId && lessonId !== "_modul" ? lessonId : null);
    setDraft(n);
    select(n.id);
  };
  const recent = [...state.notes].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 4);
  const doExport = async () => {
    try { await saveFile(`min-notatbok-${today()}.html`, notesHtml(list), "text/html"); setMsg(t("notebook.exportedMsg")); }
    catch { setMsg(t("account.exportFailed")); }
  };
  const doPrint = () => { try { window.print(); } catch { setMsg(t("notebook.noPrint")); } };

  return (
    <JourneyShell title={t("notebook.title")} sub={t("notebook.sub")} actions={<button className="btn btn-gold !py-2 no-print" onClick={create} data-testid="notebook-new"><Plus size={18} /> {t("lesson.newNote")}</button>}>
      <GuestNotice className="mb-4 no-print" />
      <div className="grid xl:grid-cols-[260px_minmax(0,1fr)_minmax(0,1.25fr)] lg:grid-cols-[240px_minmax(0,1fr)] gap-5 items-start no-print">
        <Card icon={NotebookPen} title={t("nav.modules")} id="notebook-tree" className="lg:row-span-2 xl:row-span-1">
          <button className={`w-full text-left px-2 py-1.5 rounded-lg text-sm ${!moduleId ? "bg-champ/40 font-semibold" : "hover:bg-white/60"}`} onClick={() => { setModuleId(""); setLessonId(""); }}>{t("notebook.allNotesN", { n: state.notes.length })}</button>
          <ul className="mt-1 space-y-0.5 max-h-[60vh] overflow-y-auto pr-1">
            {CATALOG.map((m) => (
              <li key={m.id}>
                <div className="flex items-center">
                  <button className={`flex-1 text-left px-2 py-1.5 rounded-lg text-sm ${moduleId === m.id && !lessonId ? "bg-champ/40 font-semibold" : "hover:bg-white/60"}`} onClick={() => { setModuleId(m.id); setLessonId(""); setOpenTree(m.id); }} data-testid={`notebook-module-${m.id}`}>
                    <span className="text-gold font-semibold">{m.code}</span> {m.name} <span className="text-rich/70">({count(m.id)})</span>
                  </button>
                  <button className="p-1 text-rich" onClick={() => setOpenTree(openTree === m.id ? null : m.id)} aria-label={t("notebook.showLessons", { name: m.name })} aria-expanded={openTree === m.id}><ChevronDown size={15} className={`transition-transform ${openTree === m.id ? "rotate-180" : ""}`} /></button>
                </div>
                {openTree === m.id && (
                  <ul className="ml-4 pl-2 border-l border-gold/30 my-1">
                    <li><button className={`w-full text-left px-2 py-1 rounded text-xs ${moduleId === m.id && lessonId === "_modul" ? "bg-champ/40 font-semibold" : "hover:bg-white/60"}`} onClick={() => { setModuleId(m.id); setLessonId("_modul"); }}>{t("notebook.wholeModuleN", { n: count(m.id, "_modul") })}</button></li>
                    {m.lessons.map((l) => <li key={l.id}><button className={`w-full text-left px-2 py-1 rounded text-xs ${moduleId === m.id && lessonId === l.id ? "bg-champ/40 font-semibold" : "hover:bg-white/60"}`} onClick={() => { setModuleId(m.id); setLessonId(l.id); }}>{l.n}. {l.title} ({count(m.id, l.id)})</button></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Card>

        <Card icon={FileText} title={mod ? `${mod.code} – ${mod.name}` : t("notebook.allNotes")} id="notebook-list">
          <div className="flex gap-2 items-center">
            <label className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-rich" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("notebook.searchPh")} className="w-full rounded-full border border-gold/50 bg-white/80 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold/50" aria-label={t("notebook.searchLabel")} data-testid="notebook-search" /></label>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <select value={moduleId} onChange={(e) => { setModuleId(e.target.value); setLessonId(""); }} className="rounded-lg border border-gold/50 bg-white/80 px-2 py-1.5 text-sm" aria-label={t("notebook.filterModule")} data-testid="notebook-filter-module">
              <option value="">{t("notebook.allModules")}</option>
              {CATALOG.map((m) => <option key={m.id} value={m.id}>{m.code} {m.name}</option>)}
            </select>
            <select value={lessonId} onChange={(e) => setLessonId(e.target.value)} disabled={!mod} className="rounded-lg border border-gold/50 bg-white/80 px-2 py-1.5 text-sm disabled:opacity-50" aria-label={t("notebook.filterLesson")} data-testid="notebook-filter-lesson">
              <option value="">{t("notebook.allLessons")}</option>
              <option value="_modul">{t("notebook.wholeModule")}</option>
              {mod && mod.lessons.map((l) => <option key={l.id} value={l.id}>{l.n}. {l.title}</option>)}
            </select>
          </div>
          {list.length === 0 ? (
            <Empty icon={NotebookPen} title={state.notes.length ? t("notebook.noMatch") : t("notebook.empty")} action={<button className="btn btn-em !py-2" onClick={create}><Plus size={16} /> {t("notebook.writeOne")}</button>}>
              {state.notes.length ? t("notebook.tryOther") : t("notebook.emptyText")}
            </Empty>
          ) : (
            <ul className="mt-3 divide-y divide-gold/25" data-testid="notebook-items">
              {list.map((n) => (
                <li key={n.id}>
                  <button onClick={() => select(n.id)} className={`w-full text-left py-2.5 px-2 rounded-lg ${selectedId === n.id ? "bg-champ/35" : "hover:bg-white/60"}`} data-testid="notebook-item">
                    <span className="font-semibold text-em flex items-center gap-1.5">{n.private && <Lock size={13} className="text-rich shrink-0" />}{n.title || t("lesson.untitled")}</span>
                    <span className="block text-xs text-rich">{noteContext(n)}</span>
                    <span className="block text-sm text-ink/75 truncate">{n.body.replace(/[#*-]/g, "").slice(0, 120) || "…"}</span>
                    <span className="block text-xs text-rich/70">{t("notebook.edited", { when: relDay(n.updatedAt).toLowerCase() })}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gold/30">
            <button className="btn btn-line !py-1.5 !px-3 text-sm" onClick={doExport} disabled={!list.length} data-testid="notebook-export"><Download size={15} /> {t("notebook.export")}</button>
            <button className="btn btn-line !py-1.5 !px-3 text-sm" onClick={doPrint} disabled={!list.length} data-testid="notebook-print"><Printer size={15} /> {t("notebook.print")}</button>
          </div>
          {msg && <p className="text-sm text-rich mt-2" role="status">{msg}</p>}
        </Card>

        <div className="space-y-5 min-w-0 lg:col-start-2 xl:col-start-auto">
          {selected ? (
            <Card id="notebook-editor"><NoteEditor key={selected.id} note={selected} onDeleted={() => select(null)} /></Card>
          ) : (
            <Card icon={NotebookPen} title={t("notebook.recent")} id="notebook-recent">
              {recent.length === 0 ? <p className="text-sm text-ink/75">{t("notebook.none")} {auth.isUser ? t("notebook.savedUser") : t("notebook.savedGuest")}</p> : (
                <ul className="space-y-3">{recent.map((n) => <li key={n.id}><button className="w-full text-left panel bg-white/60 p-3 hover:bg-white" onClick={() => select(n.id)}><span className="font-display text-xl font-semibold text-em">{n.title || t("lesson.untitled")}</span><span className="block text-xs text-rich">{noteContext(n)} · {fmtDate(n.updatedAt)}</span><NoteBody body={n.body.slice(0, 280)} className="mt-1 text-sm line-clamp-4" /></button></li>)}</ul>
              )}
            </Card>
          )}
        </div>
      </div>
      <div className="print-only" data-testid="notebook-printable">
        <h1 className="font-display text-4xl text-em">{t("notebook.title")}</h1>
        {list.map((n) => <section key={n.id} className="print-avoid mt-6"><h2 className="font-display text-2xl text-em">{n.title || t("lesson.untitled")}</h2><p className="text-xs">{noteContext(n)} · {t("notebook.lastEdited", { when: fmtDateTime(n.updatedAt) })}</p><NoteBody body={n.body} /></section>)}
      </div>
    </JourneyShell>
  );
}
