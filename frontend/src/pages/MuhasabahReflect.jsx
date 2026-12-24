// Dagens refleksjon: kort, grundig og fri muhāsabah. Alle spørsmål er frivillige.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Clock, Feather, BookOpenText, PenLine, Plus, Trash2, ChevronLeft, ChevronRight, Check, ArrowRight, Lightbulb, X, CircleCheck, Save, Info } from "lucide-react";
import { useMuhasabah } from "../muhasabah/MuhasabahProvider";
import { MuShell, StorageNotice, VerseCard, Reminders, Chip, AutoText, AREA_ICONS, SideCard, ModuleLink, fmtDay, cap } from "../components/Muhasabah";
import { useMuhasabahContent } from "../i18n/muhasabah";
import { useI18n } from "../i18n";
import { newEntry, ops, today, isEmptyEntry, intentionGoals, areasTouched, latestDraft, KINDS, kindLabel, MAX_INTENTIONS, entryTitle, moduleLabel } from "../muhasabah/model";
import { uid } from "../journey/model";
import { MODULES } from "../data";
import { PlanFocus } from "./Muhasabah";

// Tekstene ligger i navnerommet «mur» (`<kind>Time` og `<kind>D`).
const MODES = [
  { kind: "kort", icon: Clock },
  { kind: "grundig", icon: BookOpenText },
  { kind: "fri", icon: Feather },
];

export default function Reflect() {
  const { t } = useI18n();
  const [params, setParams] = useSearchParams();
  const { state } = useMuhasabah();
  const [fresh, setFresh] = useState(null);
  const id = params.get("id");
  const modus = params.get("modus");
  const dato = params.get("dato");
  const day = /^\d{4}-\d{2}-\d{2}$/.test(dato || "") ? dato : today();

  const start = useCallback((kind) => {
    const e = newEntry(kind, day);
    setFresh(e);
    setParams({ id: e.id }, { replace: !!modus });
  }, [day, setParams, modus]);
  useEffect(() => { if (!id && KINDS[modus] && modus !== "ukentlig") start(modus); }, [id, modus, start]);

  const existing = id ? state.entries.find((e) => e.id === id) : null;
  const initial = existing || (fresh && fresh.id === id ? fresh : null);
  if (id && initial) return <Editor key={id} initial={initial} />;

  const draft = latestDraft(state);
  return (
    <MuShell title={t("mucomp.navToday")} sub={cap(fmtDay(day))}>
      <StorageNotice />
      {id && <p className="panel bg-white/60 p-3 mb-4 text-sm" data-testid="mu-not-found">{t("mur.notFound")}</p>}
      {draft && (
        <div className="card-em p-4 sm:p-5 mb-5 flex flex-wrap items-center gap-4" data-testid="mu-continue">
          <PenLine className="text-champ shrink-0" size={26} />
          <div className="flex-1 min-w-[12rem]"><p className="eyebrow !tracking-[.2em]">{t("mur.started")}</p><p className="font-display text-2xl text-champ">{entryTitle(draft)}</p><p className="text-sm text-ivory/75">{kindLabel(draft.kind)} · {fmtDay(draft.date, { day: "numeric", month: "long" })}</p></div>
          <Link to={`/muhasabah/dagens?id=${draft.id}`} className="btn btn-gold">{t("mupage.continue")} <ArrowRight size={18} /></Link>
        </div>
      )}
      <h2 className="font-display text-3xl text-champ mb-3">{t("mur.chooseHow")}</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {MODES.map((m) => (
          <button key={m.kind} onClick={() => start(m.kind)} className="card-parch p-5 text-left hover:-translate-y-0.5 transition-transform focus:outline-none focus:ring-2 focus:ring-gold" data-testid={`mu-mode-${m.kind}`}>
            <m.icon className="text-gold" size={28} strokeWidth={1.5} />
            <p className="font-display text-2xl font-semibold text-em mt-2">{kindLabel(m.kind)}</p>
            <p className="text-sm text-rich">{t(`mur.${m.kind}Time`)}</p>
            <p className="mt-2 text-[.97rem]">{t(`mur.${m.kind}D`)}</p>
            <span className="btn btn-em !py-1.5 mt-4 text-sm">{t("mur.start")} <ArrowRight size={16} /></span>
          </button>
        ))}
      </div>
      <p className="text-sm text-ivory/75 mt-4">{t("mur.timesNote")}{day !== today() ? ` ${t("mur.recordedOn", { date: fmtDay(day) })}` : ""}</p>
    </MuShell>
  );
}

function Editor({ initial }) {
  const { getState, dispatch, dispatchMany, mode, canStore } = useMuhasabah();
  const { t, fmtDate } = useI18n();
  const { SHORT_QUESTIONS, THEMES } = useMuhasabahContent();
  const navigate = useNavigate();
  const [e, setE] = useState(initial);
  const [savedAt, setSavedAt] = useState(null);
  const [area, setArea] = useState(0);
  const [confirmDel, setConfirmDel] = useState(false);
  const latest = useRef(e);
  const dirty = useRef(false);
  latest.current = e;

  const persist = useCallback(() => {
    if (!dirty.current) return;
    const cur = latest.current;
    const known = getState().entries.some((x) => x.id === cur.id);
    if (!known && isEmptyEntry(cur)) return;
    dispatch(ops.saveEntry(cur));
    dirty.current = false;
    setSavedAt(new Date());
  }, [dispatch, getState]);

  // Lagrer utkastet automatisk kort tid etter at du slutter å skrive.
  useEffect(() => { if (!dirty.current) return undefined; const tm = setTimeout(persist, 800); return () => clearTimeout(tm); }, [e, persist]);
  useEffect(() => () => persist(), [persist]);

  const update = (fn) => { dirty.current = true; setE((p) => fn(p)); };
  const setField = (k, v) => update((p) => ({ ...p, [k]: v }));
  const setA = (group, key, v) => update((p) => ({ ...p, answers: { ...p.answers, [group]: { ...(p.answers[group] || {}), [key]: v } } }));
  const toggleTheme = (th) => setField("themes", e.themes.includes(th) ? e.themes.filter((x) => x !== th) : [...e.themes, th]);

  const finish = () => {
    const { entry, ops: gops } = intentionGoals({ ...latest.current, status: "ferdig" }, getState().goals);
    dirty.current = false;
    dispatchMany([ops.saveEntry(entry), ...gops]);
    navigate(`/muhasabah/dagbok?id=${entry.id}&fullfort=1`);
  };
  const saveDraft = () => { dirty.current = true; update((p) => ({ ...p, status: "utkast" })); setTimeout(persist, 0); };
  const remove = () => { dirty.current = false; dispatch(ops.deleteEntry(e.id)); navigate("/muhasabah/dagbok"); };

  const status = mode === "gjest" || canStore ? (savedAt ? t("mur.savedAt", { time: fmtDate(savedAt, { hour: "2-digit", minute: "2-digit" }) }) : t("mur.autosave")) : t("mur.notSaved");
  const touched = areasTouched(e);
  const a = e.answers;

  return (
    <MuShell title={kindLabel(e.kind)} sub={cap(fmtDay(e.date))} eyebrow={t("mucomp.navToday")}>
      <StorageNotice compact />
      <div className="grid xl:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
        <div className="min-w-0 space-y-4">
          <section className="card-parch p-4 sm:p-5" data-testid="mu-editor">
            <div className="grid sm:grid-cols-[1fr_auto] gap-3">
              <label className="block"><span className="text-sm font-semibold text-em">{t("mur.titleOpt")}</span>
                <input value={e.title} onChange={(ev) => setField("title", ev.target.value)} maxLength={300} placeholder={t("mur.titlePh")} className="mt-1 w-full rounded-xl border border-gold/50 bg-white/75 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold/60" data-testid="mu-title" /></label>
              <label className="block"><span className="text-sm font-semibold text-em">{t("mur.date")}</span>
                <input type="date" value={e.date} max={today()} onChange={(ev) => ev.target.value && setField("date", ev.target.value)} className="mt-1 w-full rounded-xl border border-gold/50 bg-white/75 px-3 py-2" data-testid="mu-date" /></label>
            </div>
            <p className="text-sm text-rich mt-2 flex items-center gap-2" role="status" data-testid="mu-save-status"><Save size={14} className="text-gold" />{status}</p>
          </section>

          {e.kind === "kort" && (
            <section className="card-parch p-4 sm:p-5 space-y-4" data-testid="mu-kort">
              <p className="text-[.97rem]">{t("mur.kortIntro")}</p>
              {SHORT_QUESTIONS.map((q, i) => (
                <label key={q.id} className="block"><span className="font-display text-xl text-em font-semibold">{i + 1}. {q.q}</span>
                  <AutoText value={(a.kort || {})[q.id]} onChange={(v) => setA("kort", q.id, v)} placeholder={t("mupage.thoughtsPh")} testid={`mu-kort-${q.id}`} label={q.q} className="mt-1" /></label>
              ))}
            </section>
          )}

          {e.kind === "fri" && (
            <section className="card-parch p-4 sm:p-5" data-testid="mu-fri">
              <p className="font-display text-xl text-em font-semibold mb-2">{t("mur.writeFree")}</p>
              <AutoText value={(a.fri || {}).tekst} onChange={(v) => setA("fri", "tekst", v)} rows={12} placeholder={t("mur.friPh")} testid="mu-fri-tekst" label={t("mu.kind_fri")} />
            </section>
          )}

          {e.kind === "grundig" && <Grundig e={e} area={area} setArea={setArea} touched={touched} setA={setA} update={update} />}

          <section className="card-parch p-4 sm:p-5" data-testid="mu-tags">
            <p className="text-sm font-semibold text-em mb-2">{t("mur.themesOpt")}</p>
            <div className="flex flex-wrap gap-2">{THEMES.map((th) => <Chip key={th.id} on={e.themes.includes(th.id)} onClick={() => toggleTheme(th.id)} testid={`mu-theme-${th.id}`}>{th.label}</Chip>)}</div>
            <p className="text-sm font-semibold text-em mt-4 mb-2">{t("mur.linkModule")}</p>
            <div className="flex flex-wrap items-center gap-2">
              {e.moduleIds.map((m) => <span key={m} className="text-sm pl-3 pr-1 py-0.5 rounded-full border border-gold/50 bg-white/70 inline-flex items-center gap-1">{moduleLabel(m)}<button className="p-0.5 rounded-full hover:bg-champ/40" onClick={() => setField("moduleIds", e.moduleIds.filter((x) => x !== m))} aria-label={t("mur.remove", { name: moduleLabel(m) })}><X size={14} /></button></span>)}
              <select value="" onChange={(ev) => ev.target.value && setField("moduleIds", [...e.moduleIds, ev.target.value].slice(0, 20))} className="rounded-lg border border-gold/50 bg-white px-2 py-1.5 text-sm" aria-label={t("mur.pickModuleAria")} data-testid="mu-module-select">
                <option value="">{t("mur.pickModule")}</option>
                {MODULES.filter((m) => !e.moduleIds.includes(m.slug)).map((m) => <option key={m.slug} value={m.slug}>{moduleLabel(m.slug)}</option>)}
              </select>
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button className="btn btn-gold" onClick={finish} data-testid="mu-finish"><CircleCheck size={18} /> {t("mur.finish")}</button>
            <button className="btn btn-line" onClick={saveDraft} data-testid="mu-save-draft"><Save size={16} /> {t("mur.saveDraft")}</button>
            <Link className="btn btn-ghost" to="/muhasabah" onClick={persist}>{t("mur.stopNow")}</Link>
            <span className="flex-1" />
            {!confirmDel ? <button className="btn btn-ghost !text-[#f1c9bd]" onClick={() => setConfirmDel(true)} data-testid="mu-delete"><Trash2 size={16} /> {t("hist.delete")}</button> : (
              <span className="flex items-center gap-2 text-sm text-ivory">{t("mur.deleteForGood")}
                <button className="btn btn-line !py-1" onClick={remove} data-testid="mu-delete-confirm">{t("hist.yesDelete")}</button>
                <button className="btn btn-ghost !py-1" onClick={() => setConfirmDel(false)}>{t("common.cancel")}</button></span>
            )}
          </div>
          {e.kind === "grundig" && <p className="text-sm text-ivory/75">{t("mur.intentNote")}</p>}
        </div>

        <aside className="space-y-4 min-w-0">
          <SideCard title={t("mupage.reminders")} icon={Lightbulb} id="mu-reminders"><Reminders /></SideCard>
          <PlanFocus compact />
          <VerseCard k="q59_18" dark />
        </aside>
      </div>
    </MuShell>
  );
}

function Grundig({ e, area, setArea, touched, setA, update }) {
  const { t } = useI18n();
  const { AREAS } = useMuhasabahContent();
  const ar = AREAS[area];
  const I = AREA_ICONS[ar.icon];
  const v = e.answers[ar.key] || {};
  return (
    <>
      <nav className="card-em p-2" aria-label={t("mur.areasAria")} data-testid="mu-areas">
        <ol className="grid grid-cols-5 lg:grid-cols-10 gap-1">
          {AREAS.map((x, i) => { const XI = AREA_ICONS[x.icon]; const on = i === area; return (
            <li key={x.key}><button onClick={() => setArea(i)} aria-current={on ? "step" : undefined} className={`w-full h-full flex flex-col items-center gap-1 px-1 py-2 rounded-xl text-center transition-colors ${on ? "bg-[linear-gradient(180deg,#F3DCA0,#D9B66C)] text-em" : "text-ivory/85 hover:bg-gold/15"}`} data-testid={`mu-area-tab-${x.key}`}>
              <span className="relative"><XI size={20} strokeWidth={1.6} />{touched.includes(x.key) && <Check size={12} className="absolute -right-2.5 -top-1.5 text-[#7fd3a8]" aria-label={t("mur.hasText")} />}</span>
              <span className="text-[11px] leading-tight font-semibold break-words hyphens-auto">{x.n}. {x.key === "sykdommer" ? t("mur.diseasesShort") : x.title}</span>
            </button></li>); })}
        </ol>
      </nav>

      <section className="card-parch p-4 sm:p-6" data-testid={`mu-area-${ar.key}`}>
        <p className="eyebrow !text-rich">{t("mur.areaOf", { n: ar.n })}</p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-em flex items-center gap-3 mt-1"><I className="text-gold" size={30} strokeWidth={1.5} />{ar.sub}</h2>
        <p className="mt-2 text-[1.02rem]">{ar.lead}</p>
        {ar.verse && <VerseCard k={ar.verse} className="mt-4" />}

        {ar.key === "nafs" && <NafsModel v={v} setA={setA} />}
        {ar.key === "sykdommer" && <Diseases v={v} setA={setA} />}
        {ar.key === "intensjon" && <Intentions v={v} setA={setA} />}

        {ar.questions.length > 0 && (
          <div className="mt-5 space-y-4">
            {ar.key === "nafs" && <h3 className="font-display text-2xl text-em font-semibold">{t("mur.questionsReflect")}</h3>}
            {ar.questions.map((q) => (
              <label key={q.id} className="block"><span className="font-semibold text-em">{q.q}</span>
                <AutoText value={v[q.id]} onChange={(x) => setA(ar.key, q.id, x)} rows={2} placeholder={t("mupage.thoughtsPh")} label={q.q} testid={`mu-q-${ar.key}-${q.id}`} className="mt-1" /></label>
            ))}
          </div>
        )}
        {ar.key === "niyyah" && <p className="mt-4 text-sm panel bg-white/60 p-3"><Info size={14} className="inline -mt-0.5 mr-1 text-gold" />{t("mur.niyyahNote")}</p>}
        {ar.key === "tawbah" && <p className="mt-4 text-sm panel bg-white/60 p-3"><Info size={14} className="inline -mt-0.5 mr-1 text-gold" />{t("mur.tawbahNote")}</p>}
        {ar.key === "shukr" && <VerseCard k="q13_28" className="mt-4" />}

        <div className="flex flex-wrap items-center justify-between gap-2 mt-6 pt-4 border-t border-gold/40">
          <button className="btn btn-line !py-1.5" disabled={area === 0} onClick={() => setArea(area - 1)} data-testid="mu-area-prev"><ChevronLeft size={16} /> {t("an.prev")}</button>
          <span className="text-sm text-rich">{t("mur.skip")}</span>
          <button className="btn btn-em !py-1.5" disabled={area === AREAS.length - 1} onClick={() => setArea(area + 1)} data-testid="mu-area-next">{t("mur.next")} <ChevronRight size={16} /></button>
        </div>
      </section>
    </>
  );
}

// ───────── Nafs: Situasjon → Impuls → Mitt valg → Lærdom → Neste handling ─────────
function NafsModel({ v, setA }) {
  const { t } = useI18n();
  const { NAFS_STEPS, NAFS_CARDS } = useMuhasabahContent();
  const list = v.situasjoner || [];
  const [example, setExample] = useState(false);
  const set = (next) => setA("nafs", "situasjoner", next);
  const add = () => set([...list, { id: uid(), situasjon: "", impuls: "", valg: "", laerdom: "", neste: "" }]);
  const edit = (i, k, x) => set(list.map((s, j) => (j === i ? { ...s, [k]: x } : s)));
  const del = (i) => set(list.filter((_, j) => j !== i));
  return (
    <div className="mt-5" data-testid="mu-nafs-model">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-2xl text-em font-semibold">{t("mur.situationsToday")}</h3>
        <button className="btn btn-line !py-1 text-sm" onClick={() => setExample(!example)} aria-expanded={example} data-testid="mu-nafs-example">{example ? t("mur.hideExample") : t("mur.showExample")}</button>
      </div>
      <ol className="hidden md:grid grid-cols-5 gap-2 mt-2 text-center" aria-hidden="true">
        {NAFS_STEPS.map((s, i) => <li key={s.key} className="relative text-sm font-semibold text-em bg-champ/40 rounded-lg py-1.5">{i + 1}. {s.label}{i < 4 && <ChevronRight size={16} className="absolute -right-3.5 top-1/2 -translate-y-1/2 text-gold" />}</li>)}
      </ol>
      {example && (
        <div className="grid md:grid-cols-5 gap-2 mt-2" data-testid="mu-nafs-example-box">
          {NAFS_STEPS.map((s) => <div key={s.key} className="panel bg-white/50 p-2 text-sm"><span className="md:hidden font-semibold text-em">{s.label}: </span><i>{s.example}</i></div>)}
        </div>
      )}
      <div className="space-y-3 mt-3">
        {list.map((s, i) => (
          <div key={s.id} className="rounded-xl border border-gold/60 bg-white/45 p-3" data-testid={`mu-nafs-sit-${i}`}>
            <div className="flex items-center justify-between mb-2"><p className="font-semibold text-em">{t("mu.situationN", { n: i + 1 })}</p>
              <button className="iconbtn !w-8 !h-8 !text-em !border-gold/50" onClick={() => del(i)} aria-label={t("mur.removeSit", { n: i + 1 })}><Trash2 size={15} /></button></div>
            <div className="grid md:grid-cols-5 gap-2">
              {NAFS_STEPS.map((st) => (
                <label key={st.key} className="block"><span className="md:sr-only text-sm font-semibold text-em">{st.label}</span>
                  <AutoText value={s[st.key]} onChange={(x) => edit(i, st.key, x)} rows={3} placeholder={st.prompt} label={t("mur.stepLabel", { label: st.label, n: i + 1 })} testid={`mu-nafs-${i}-${st.key}`} className="text-sm" /></label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button className="btn btn-em !py-1.5 mt-3 text-sm" onClick={add} data-testid="mu-nafs-add"><Plus size={16} /> {list.length ? t("mur.addAnother") : t("mur.addSit")}</button>

      <h3 className="font-display text-2xl text-em font-semibold mt-6">{t("mur.nafsStatesQ")}</h3>
      <p className="text-sm text-rich">{t("mur.nafsStatesNote")}</p>
      <div className="grid md:grid-cols-3 gap-3 mt-2">
        {NAFS_CARDS.map((c) => (
          <div key={c.key} className="card-em p-4 flex flex-col" data-testid={`mu-nafs-card-${c.key}`}>
            <p className="ar text-2xl text-champ text-center">{c.ar}</p>
            <p className="font-display text-xl text-champ text-center">{c.name}</p>
            <p className="text-sm text-ivory/85 mt-1 flex-1">{c.d}</p>
            <VerseRef k={c.verse} />
            <Link to={c.to} className="text-sm text-champ underline underline-offset-2 mt-2">{t("mupage.readLesson")}</Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerseRef({ k }) {
  const { t } = useI18n();
  const { verse } = useMuhasabahContent();
  const x = verse(k);
  return x ? <p className="text-xs text-champ/80 mt-2 italic">{t("mucomp.quote", { q: x.no })} — {x.ref}</p> : null;
}

// ───────── Hjertets sykdommer ─────────
function Diseases({ v, setA }) {
  const { t } = useI18n();
  const { DISEASE_CARDS } = useMuhasabahContent();
  const chosen = v.valgt || [];
  const notes = v.notater || {};
  const toggle = (slug) => setA("sykdommer", "valgt", chosen.includes(slug) ? chosen.filter((x) => x !== slug) : [...chosen, slug]);
  return (
    <div className="mt-5" data-testid="mu-diseases">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {DISEASE_CARDS.map((d) => { const on = chosen.includes(d.slug); return (
          <button key={d.slug} onClick={() => toggle(d.slug)} aria-pressed={on} className={`rounded-xl border p-3 text-center transition-colors ${on ? "bg-em text-champ border-em" : "bg-white/55 border-gold/50 hover:bg-champ/30"}`} data-testid={`mu-disease-${d.slug}`}>
            <span className="ar block text-xl">{d.ar}</span>
            <span className="block font-semibold">{d.name}</span>
            <span className={`block text-xs ${on ? "text-ivory/85" : "text-rich"}`}>{d.short}</span>
          </button>); })}
      </div>
      {chosen.map((slug) => { const d = DISEASE_CARDS.find((x) => x.slug === slug); if (!d) return null; return (
        <div key={slug} className="rounded-xl border border-gold/60 bg-white/50 p-4 mt-3" data-testid={`mu-disease-panel-${slug}`}>
          <p className="font-display text-2xl text-em font-semibold">{d.name} – {d.short}</p>
          <p className="mt-1">{d.text}</p>
          {d.questions.length > 0 && <><p className="font-semibold text-em mt-3">{t("mur.questionsReflect")}</p><ul className="list-disc pl-5 space-y-0.5">{d.questions.map((q) => <li key={q}>{q}</li>)}</ul></>}
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3"><ModuleLink to={d.to}>{t("mur.toModule")}</ModuleLink>{d.cures.map((c) => <ModuleLink key={c.to} to={c.to}>{c.label}</ModuleLink>)}</div>
          <label className="block mt-3"><span className="text-sm font-semibold text-em">{t("mur.yourRefl")}</span>
            <AutoText value={notes[slug]} onChange={(x) => setA("sykdommer", "notater", { ...notes, [slug]: x })} rows={2} placeholder={t("mur.diseasePh")} testid={`mu-disease-note-${slug}`} className="mt-1" /></label>
        </div>); })}
    </div>
  );
}

// ───────── Morgendagens intensjon ─────────
function Intentions({ v, setA }) {
  const { t } = useI18n();
  const { AREAS } = useMuhasabahContent();
  const list = [...(v.mal || [])];
  while (list.length < MAX_INTENTIONS) list.push("");
  const ar = AREAS.find((x) => x.key === "intensjon");
  const set = (i, x) => setA("intensjon", "mal", list.map((y, j) => (j === i ? x : y)));
  const fill = (x) => { const i = list.findIndex((y) => !y.trim()); if (i >= 0) set(i, x); };
  return (
    <div className="mt-5 space-y-2" data-testid="mu-intentions">
      {list.map((x, i) => (
        <label key={i} className="flex items-center gap-2"><span className="w-7 h-7 rounded-full grid place-items-center bg-champ/50 text-em font-semibold shrink-0">{i + 1}</span>
          <input value={x} onChange={(ev) => set(i, ev.target.value)} maxLength={300} placeholder={t("mur.intentPh")} aria-label={t("mu.intentionN", { n: i + 1 })} className="flex-1 min-w-0 rounded-xl border border-gold/50 bg-white/75 px-3 py-2" data-testid={`mu-intention-${i}`} /></label>
      ))}
      <p className="text-sm text-rich pt-1">{t("mur.examples")}</p>
      <div className="flex flex-wrap gap-2">{ar.examples.map((x) => <Chip key={x} on={false} onClick={() => fill(x)}>{x}</Chip>)}</div>
    </div>
  );
}

export { MODES };
