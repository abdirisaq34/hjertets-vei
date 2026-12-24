// Notatredigering med enkel formatering (overskrift, fet, kursiv, punktliste)
// og automatisk lagring. Brukes i «Min notatbok» og i leksjonenes notatpanel.
import { Fragment, useEffect, useRef, useState } from "react";
import { Bold, Italic, Heading2, List, Eye, Pencil, Trash2, Lock, Check, Loader2 } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { ops, getCatalogModule, getLesson } from "../journey/model";
import { fmtDateTime } from "./Journey";
import { useI18n } from "../i18n";
import { t as tr } from "../i18n/core";

// Trygg visning av notattekst (ingen HTML fra brukeren settes inn i siden).
function inline(text, key) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    out.push(t.startsWith("**") ? <strong key={`${key}-${i++}`}>{t.slice(2, -2)}</strong> : <em key={`${key}-${i++}`}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function NoteBody({ body, className = "" }) {
  const lines = String(body || "").split("\n");
  const blocks = [];
  let list = null;
  lines.forEach((ln, k) => {
    if (/^\s*[-*] /.test(ln)) { if (!list) { list = []; blocks.push({ list }); } list.push(ln.replace(/^\s*[-*] /, "")); return; }
    list = null;
    if (/^##? /.test(ln)) blocks.push({ h: ln.replace(/^##? /, "") });
    else if (ln.trim()) blocks.push({ p: ln });
    else blocks.push({ br: k });
  });
  return (
    <div className={`note-body space-y-1.5 text-[.98rem] leading-relaxed ${className}`}>
      {blocks.map((b, k) => (
        <Fragment key={k}>
          {b.h && <h3 className="font-display text-xl font-semibold text-em mt-2">{inline(b.h, k)}</h3>}
          {b.p && <p>{inline(b.p, k)}</p>}
          {b.list && <ul className="list-disc pl-5 space-y-0.5">{b.list.map((x, j) => <li key={j}>{inline(x, `${k}-${j}`)}</li>)}</ul>}
          {b.br !== undefined && <div className="h-1" />}
        </Fragment>
      ))}
    </div>
  );
}

export function noteContext(n) {
  const m = getCatalogModule(n.moduleId);
  const l = n.lessonId ? getLesson(n.moduleId, n.lessonId) : null;
  return m ? tr(l ? "notes.ctxLesson" : "notes.ctxModule", { code: m.code, name: m.name, unit: m.unit, n: l && l.n, title: l && l.title }) : "";
}

export function NoteEditor({ note, onDeleted, autoFocus, compact }) {
  const { dispatch, auth } = useJourney();
  const { t } = useI18n();
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [priv, setPriv] = useState(!!note.private);
  const [preview, setPreview] = useState(false);
  const [status, setStatus] = useState("idle");
  const [ask, setAsk] = useState(false);
  const timer = useRef(null);
  const ta = useRef(null);
  const latest = useRef({ title, body, priv });
  latest.current = { title, body, priv };
  const noteRef = useRef(note);
  noteRef.current = note;
  const deleted = useRef(false);
  const live = useRef(true);

  // Bruk alltid key={note.id} på komponenten, slik at et nytt notat gir en ny redigerer.
  const flush = () => {
    clearTimeout(timer.current);
    const v = latest.current, n = noteRef.current;
    if (deleted.current || (v.title === n.title && v.body === n.body && v.priv === !!n.private)) { if (live.current) setStatus("idle"); return; }
    dispatch(ops.saveNote({ ...n, title: v.title, body: v.body, private: v.priv }));
    if (live.current) setStatus("idle");
  };
  const schedule = () => { setStatus("pending"); clearTimeout(timer.current); timer.current = setTimeout(flush, 700); };
  useEffect(() => () => { live.current = false; flush(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const wrap = (pre, post = pre, placeholder = t("notes.textPlaceholder")) => {
    const el = ta.current; if (!el) return;
    const s = el.selectionStart, e = el.selectionEnd;
    const sel = body.slice(s, e) || placeholder;
    const next = body.slice(0, s) + pre + sel + post + body.slice(e);
    setBody(next); latest.current.body = next; schedule();
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + pre.length, s + pre.length + sel.length); });
  };
  const linePrefix = (prefix) => {
    const el = ta.current; if (!el) return;
    const s = el.selectionStart;
    const start = body.lastIndexOf("\n", s - 1) + 1;
    const next = body.slice(0, start) + prefix + body.slice(start);
    setBody(next); latest.current.body = next; schedule();
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + prefix.length, s + prefix.length); });
  };
  const T = ({ icon: I, label, onClick }) => <button type="button" onClick={onClick} className="w-8 h-8 rounded-md grid place-items-center hover:bg-gold/20 text-em" aria-label={label} title={label}><I size={16} /></button>;

  return (
    <div className="flex flex-col gap-2" data-testid="note-editor">
      <input value={title} onChange={(e) => { setTitle(e.target.value); latest.current.title = e.target.value; schedule(); }} onBlur={flush} maxLength={300} placeholder={t("notes.titlePlaceholder")} aria-label={t("notes.titlePlaceholder")} autoFocus={autoFocus}
        className="w-full font-display text-2xl font-semibold text-em bg-transparent border-b border-gold/50 focus:outline-none focus:border-gold py-1" aria-label="Notattittel" data-testid="note-title" />
      <p className="text-xs text-rich">{noteContext(note)}</p>
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-gold/40 bg-white/60 px-1 py-0.5">
        <T icon={Heading2} label={t("notes.heading")} onClick={() => linePrefix("## ")} />
        <T icon={Bold} label={t("notes.bold")} onClick={() => wrap("**")} />
        <T icon={Italic} label={t("notes.italic")} onClick={() => wrap("*")} />
        <T icon={List} label={t("notes.list")} onClick={() => linePrefix("- ")} />
        <span className="flex-1" />
        <button type="button" onClick={() => { flush(); setPreview(!preview); }} className="text-sm px-2 py-1 rounded-md hover:bg-gold/20 inline-flex items-center gap-1" data-testid="note-preview-toggle">{preview ? <><Pencil size={14} /> {t("notes.edit")}</> : <><Eye size={14} /> {t("notes.preview")}</>}</button>
      </div>
      {preview
        ? <div className={`rounded-lg border border-gold/40 bg-white/70 p-3 overflow-auto ${compact ? "min-h-[180px]" : "min-h-[280px]"}`}><NoteBody body={body} /></div>
        : <textarea ref={ta} value={body} onChange={(e) => { setBody(e.target.value); latest.current.body = e.target.value; schedule(); }} onBlur={flush} maxLength={100000}
            placeholder={t("notes.bodyPlaceholder")} rows={compact ? 8 : 14}
            className="w-full rounded-lg border border-gold/40 bg-white/80 p-3 text-[.98rem] leading-relaxed focus:outline-none focus:ring-2 focus:ring-gold/50 resize-y" aria-label={t("notes.bodyLabel")} data-testid="note-body" />}
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {auth.isUser && <label className="inline-flex items-center gap-2 cursor-pointer" title={t("notes.privateTitle")}><input type="checkbox" checked={priv} onChange={(e) => { setPriv(e.target.checked); latest.current.priv = e.target.checked; flush(); }} className="w-4 h-4 accent-[#104536]" data-testid="note-private" /><Lock size={14} /> {t("notes.private")}</label>}
        <span className="text-xs text-rich/80 inline-flex items-center gap-1 ml-auto" role="status" data-testid="note-status">
          {status === "pending" ? <><Loader2 size={12} className="animate-spin" /> {t("notes.saving")}</> : <><Check size={12} /> {auth.isUser ? t("notes.savedAuto") : t("notes.savedTemp")} · {t("notes.changed", { when: fmtDateTime(note.updatedAt) })}</>}
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs text-rich/70">
        <span>{t("notes.created", { when: fmtDateTime(note.createdAt) })}</span>
        <span className="flex-1" />
        {!ask ? <button type="button" className="text-[#9b3b2b] inline-flex items-center gap-1 hover:underline" onClick={() => setAsk(true)} data-testid="note-delete"><Trash2 size={14} /> {t("notes.delete")}</button>
          : <span className="inline-flex items-center gap-2">{t("notes.deleteQ")} <button type="button" className="btn btn-em !py-1 !px-3 text-xs" onClick={() => { clearTimeout(timer.current); deleted.current = true; dispatch(ops.deleteNote(note.id)); if (onDeleted) onDeleted(); }} data-testid="note-delete-confirm">{t("notes.deleteYes")}</button><button type="button" className="btn btn-line !py-1 !px-3 text-xs" onClick={() => setAsk(false)}>{t("common.cancel")}</button></span>}
      </div>
    </div>
  );
}
