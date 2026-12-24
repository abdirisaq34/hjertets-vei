// Byggeklosser for Muhāsabah: skall med sidemeny, lagringsstatus, samtykke, kalender,
// visning av refleksjoner og frivillig deling med mentor.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  LayoutGrid, PenLine, BookOpenText, CalendarDays, ListChecks, Target, BookHeart, Sprout, ChevronDown, X, Check, Loader2, CloudOff,
  Lock, ShieldCheck, Info, LogIn, ChevronLeft, ChevronRight, Share2, Undo2, Compass, Moon, Scale, HeartPulse, Users, Hourglass, Sun,
  RefreshCw, Lightbulb, FlaskConical, BookOpen, Sparkles,
} from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { useMuhasabah } from "../muhasabah/MuhasabahProvider";
import { MosqueSilhouette, Divider } from "./Ornaments";
import { IMG } from "../data/images";
import { HERO, verse, REMINDERS, themeLabel } from "../data/muhasabah";
import { monthGrid, today, monthKey, daysWithEntries, goalsFor, entrySections, KINDS, STATUS, entryTitle, ops, sharesOf, parseDay } from "../muhasabah/model";

export const AREA_ICONS = { Compass, Moon, Scale, HeartPulse, Users, Hourglass, Sun, RefreshCw, Lightbulb, Target };

const MONTHS = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
export const fmtDay = (day, opts = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => (day ? parseDay(day).toLocaleDateString("nb-NO", opts) : "");
export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const monthLabel = (ym) => { const [y, m] = ym.split("-").map(Number); return `${cap(MONTHS[m - 1])} ${y}`; };

// ───────── Navigasjon ─────────
export const MU_NAV = [
  { to: "/muhasabah", label: "Oversikt", icon: LayoutGrid, end: true, id: "oversikt" },
  { to: "/muhasabah/dagens", label: "Dagens refleksjon", icon: PenLine, id: "dagens" },
  { to: "/muhasabah/dagbok", label: "Min dagbok", icon: BookOpenText, id: "dagbok" },
  { to: "/muhasabah/kalender", label: "Refleksjonskalender", icon: CalendarDays, id: "kalender" },
  { to: "/muhasabah/ukentlig", label: "Ukentlig Muhāsabah", icon: ListChecks, id: "ukentlig" },
  { to: "/muhasabah/mal", label: "Mine mål", icon: Target, id: "mal" },
];

export function MuNav({ onPick }) {
  const item = ({ isActive }) => `flex items-center gap-3 px-4 py-2.5 rounded-full text-[.97rem] transition-colors ${isActive ? "bg-[linear-gradient(180deg,#F3DCA0,#D9B66C)] text-em font-semibold" : "text-ivory/90 hover:bg-gold/15"}`;
  return (
    <nav aria-label="Muhāsabah" className="space-y-1">
      {MU_NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} onClick={onPick} className={item} data-testid={`mu-nav-${n.id}`}><n.icon size={18} className="shrink-0" />{n.label}</NavLink>)}
      <div className="goldline !my-3" />
      <NavLink to="/muhasabah/om" onClick={onPick} className={item} data-testid="mu-nav-om"><BookHeart size={18} />Hva er Muhāsabah?</NavLink>
      <NavLink to="/min-reise" end onClick={onPick} className={item} data-testid="mu-nav-reise"><Sprout size={18} />Min reise</NavLink>
    </nav>
  );
}

export function MuShell({ children, title, sub, actions, hero = false, eyebrow = "Muhāsabah" }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 py-6 flex flex-col lg:flex-row gap-6" data-testid="mu-shell">
      <aside className="lg:w-[250px] shrink-0 no-print">
        <button className="lg:hidden w-full btn btn-ghost justify-between" onClick={() => setOpen(!open)} aria-expanded={open} data-testid="mu-menu-toggle">
          <span className="flex items-center gap-2"><BookHeart size={18} /> Muhāsabah – meny</span>{open ? <X size={18} /> : <ChevronDown size={18} />}
        </button>
        <div className={`${open ? "block" : "hidden"} lg:block sidebar-panel mt-3 lg:mt-0 lg:sticky lg:top-24 overflow-hidden`}>
          <div className="p-4">
            <div className="text-center pb-3">
              <BookHeart className="mx-auto text-champ" size={30} strokeWidth={1.4} />
              <div className="font-display text-3xl text-champ leading-tight mt-1">Muhāsabah</div>
              <div className="font-display italic text-gold">En reise innover</div>
            </div>
            <MuNav onPick={() => setOpen(false)} />
            <div className="hidden lg:block mt-6 text-center opacity-90"><MosqueSilhouette className="w-full" /></div>
          </div>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        {hero ? <MuHero /> : (
          <header className="mb-5 no-print flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              {title && <h1 className="font-display text-4xl sm:text-5xl text-champ font-semibold leading-tight mt-1 break-words">{title}</h1>}
              {sub && <p className="text-ivory/80 mt-1">{sub}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">{actions}<StorageStatus /></div>
          </header>
        )}
        {children}
      </div>
    </div>
  );
}

export function MuHero() {
  return (
    <header className="relative overflow-hidden rounded-[22px] border border-gold/60 mb-5 no-print min-h-[220px] sm:min-h-[260px] flex items-center" data-testid="mu-hero">
      <div className="tone absolute inset-0"><img src={IMG.hero} alt="" className="!h-full" /></div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,28,23,.95)_0%,rgba(3,28,23,.82)_45%,rgba(3,28,23,.35)_100%)]" />
      <div className="relative px-5 sm:px-10 py-8 max-w-3xl">
        <p className="eyebrow">Tazkiyah al-Nafs i praksis</p>
        <h1 className="font-display text-4xl sm:text-6xl text-champ font-semibold leading-[1.05] mt-2">{HERO.title}</h1>
        <Divider className="my-3 max-w-[16rem]" />
        <p className="font-display italic text-lg sm:text-xl text-ivory/90">«{HERO.sub}»</p>
        <div className="mt-4"><StorageStatus /></div>
      </div>
    </header>
  );
}

// ───────── Lagringsstatus og samtykke ─────────
export function StorageStatus({ className = "" }) {
  const { mode, storage, sync } = useMuhasabah();
  const icon = mode === "sky" ? (sync.status === "saving" ? <Loader2 size={13} className="animate-spin" /> : sync.status === "error" ? <CloudOff size={13} /> : <Lock size={13} />) : mode === "demo" ? <FlaskConical size={13} /> : <Info size={13} />;
  const label = mode === "sky" && sync.status === "saving" ? "Lagrer …" : mode === "sky" && sync.status === "error" ? sync.error : storage.label;
  return <span className={`text-xs text-champ/90 inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-2.5 py-1 bg-black/20 ${className}`} role="status" title={storage.detail} data-testid="mu-storage">{icon}{label}</span>;
}

export function StorageNotice({ compact = false }) {
  const { mode, storage, needsConsent, giveConsent, pendingGuest, transferGuest, discardGuest, canStore } = useMuhasabah();
  const { canLogin } = useJourney();
  const [ask, setAsk] = useState(false);
  const box = "rounded-xl border border-gold/50 bg-[#f7eedb] p-4 text-ink/85";
  return (
    <div className="space-y-3 mb-5 no-print">
      {mode === "gjest" && (
        <div className={`${box} flex flex-wrap items-center gap-3`} data-testid="mu-guest-notice">
          <Info className="text-gold shrink-0" size={18} />
          <p className="flex-1 min-w-[12rem] text-sm">{storage.detail}{canLogin && !compact ? " Logger du inn med Google, kan du velge å lagre refleksjonene privat i kontoen din." : ""}</p>
          {canLogin && <Link to="/logg-inn" className="btn btn-em !py-1.5 !px-4 text-sm"><LogIn size={16} /> Logg inn</Link>}
        </div>
      )}
      {needsConsent && (
        <div className={box} data-testid="mu-consent">
          <div className="flex items-start gap-3">
            <ShieldCheck className="text-gold shrink-0 mt-0.5" size={22} />
            <div className="flex-1 min-w-0">
              <p className="font-display text-xl text-em font-semibold">Vil du lagre refleksjonene dine?</p>
              <p className="text-sm mt-1">Refleksjoner kan være personlige. Derfor lagres de bare hvis du samtykker til det. Uten samtykke finnes det du skriver, bare til du laster siden på nytt eller logger ut.</p>
              {ask && (
                <ul className="text-sm mt-2 space-y-1 list-disc pl-5" data-testid="mu-consent-details">
                  <li>Refleksjoner og mål lagres i kontoen din i Hjerteakademiets database (Supabase).</li>
                  <li>Tilgangsregler i databasen sørger for at bare du kan lese dem. De er ikke ende-til-ende-kryptert.</li>
                  <li>Mentor og administrator har ingen tilgang. Du kan senere velge å dele én bestemt, ferdig refleksjon med en mentor.</li>
                  <li>Ingenting sendes til analyseverktøy, kunstig intelligens eller andre tjenester.</li>
                  <li>Du kan eksportere og slette refleksjonene, og trekke samtykket tilbake når som helst. Da slettes alt som er lagret.</li>
                </ul>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                {ask ? <button className="btn btn-gold !py-2" onClick={giveConsent} data-testid="mu-consent-accept"><Check size={16} /> Jeg samtykker – lagre refleksjonene mine</button>
                  : <button className="btn btn-gold !py-2" onClick={() => setAsk(true)} data-testid="mu-consent-open">Les mer og samtykk</button>}
                {ask && <button className="btn btn-line !py-2" onClick={() => setAsk(false)}>Ikke nå</button>}
              </div>
            </div>
          </div>
        </div>
      )}
      {mode === "utilgjengelig" && <div className={`${box} text-sm`} data-testid="mu-unavailable"><Info size={16} className="inline -mt-0.5 mr-1 text-gold" />{storage.detail}</div>}
      {pendingGuest && (
        <div className={`${box} flex flex-wrap items-center gap-3`} data-testid="mu-transfer">
          <Sprout className="text-gold shrink-0" size={20} />
          <p className="flex-1 min-w-[12rem] text-sm">Du har refleksjoner fra økten før du logget inn.{canStore ? " Vil du overføre dem til kontoen din?" : " Gi samtykke til lagring først hvis du vil ta vare på dem i kontoen."}</p>
          {canStore && <button className="btn btn-gold !py-1.5 text-sm" onClick={transferGuest} data-testid="mu-transfer-accept">Overfør</button>}
          <button className="btn btn-line !py-1.5 text-sm" onClick={discardGuest} data-testid="mu-transfer-discard">Forkast</button>
        </div>
      )}
    </div>
  );
}

// ───────── Små elementer ─────────
export function VerseCard({ k, className = "", dark = false }) {
  const v = verse(k);
  if (!v) return null;
  return (
    <figure className={`${dark ? "card-em" : "panel bg-white/60"} p-4 ${className}`} data-testid={`mu-verse-${k}`}>
      <p className={`ar text-xl leading-[2] text-center ${dark ? "text-champ" : "text-em"}`}>{v.ar}</p>
      <blockquote className={`italic text-center text-[.97rem] mt-1 ${dark ? "text-ivory/90" : "text-ink/85"}`}>«{v.no}»</blockquote>
      <figcaption className={`text-center text-xs mt-1 ${dark ? "text-champ/80" : "text-rich"}`}>— {v.ref}</figcaption>
    </figure>
  );
}

export function Reminders() {
  return (
    <ul className="space-y-1.5 text-sm">{REMINDERS.map((r) => <li key={r} className="flex gap-2"><Check size={16} className="text-[#2f7a5a] shrink-0 mt-0.5" />{r}</li>)}</ul>
  );
}

export function Chip({ on, onClick, children, testid }) {
  return <button type="button" onClick={onClick} aria-pressed={on} className={`text-sm px-3 py-1 rounded-full border transition-colors ${on ? "bg-em text-champ border-em" : "bg-white/60 border-gold/50 hover:bg-champ/30"}`} data-testid={testid}>{children}</button>;
}

export const StatusTag = ({ status }) => <span className={`text-xs px-2 py-0.5 rounded-full border whitespace-nowrap ${status === "ferdig" ? "bg-[#e3f0e8] border-[#9cc7ad] text-[#1f6b4d]" : "bg-champ/40 border-gold text-em"}`}>{STATUS[status]}</span>;

export function AutoText({ value, onChange, placeholder, rows = 3, testid, label, className = "" }) {
  const ref = useRef(null);
  useEffect(() => { const t = ref.current; if (t) { t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight + 2, 640)}px`; } }, [value]);
  return <textarea ref={ref} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} aria-label={label || placeholder} maxLength={20000}
    className={`w-full rounded-xl border border-gold/50 bg-white/75 px-3 py-2 text-[1rem] leading-relaxed focus:outline-none focus:ring-2 focus:ring-gold/60 resize-y ${className}`} data-testid={testid} />;
}

// ───────── Kalender ─────────
export function MonthCalendar({ ym, onMonth, selected, onSelect, compact = false }) {
  const { state } = useMuhasabah();
  const [y, m] = ym.split("-").map(Number);
  const grid = useMemo(() => monthGrid(y, m - 1), [y, m]);
  const marked = daysWithEntries(state, ym);
  const t = today();
  const step = (d) => { const x = new Date(y, m - 1 + d, 1); onMonth(monthKey(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-01`)); };
  return (
    <div className={`card-em ${compact ? "p-3" : "p-4 sm:p-5"}`} data-testid="mu-calendar">
      <div className="flex items-center justify-between mb-2">
        <button className="iconbtn !w-9 !h-9" onClick={() => step(-1)} aria-label="Forrige måned" data-testid="mu-cal-prev"><ChevronLeft size={18} /></button>
        <p className="font-display text-2xl text-champ" data-testid="mu-cal-month">{monthLabel(ym)}</p>
        <button className="iconbtn !w-9 !h-9" onClick={() => step(1)} aria-label="Neste måned" data-testid="mu-cal-next"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-champ/80 mb-1">{["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-1">
        {grid.flat().map((d, i) => {
          if (!d) return <span key={`x${i}`} />;
          const has = marked.has(d), sel = d === selected, isT = d === t, goals = goalsFor(state, d).length > 0;
          return (
            <button key={d} onClick={() => onSelect && onSelect(d)} aria-pressed={sel} aria-label={`${fmtDay(d)}${has ? ", har refleksjon" : ""}${goals ? ", har mål" : ""}`}
              className={`relative ${compact ? "h-9" : "h-11 sm:h-12"} rounded-lg border text-sm transition-colors ${sel ? "bg-[linear-gradient(180deg,#F3DCA0,#D9B66C)] text-em border-gold font-semibold" : isT ? "border-champ text-champ" : "border-gold/25 text-ivory/90 hover:bg-gold/15"}`} data-testid={`mu-day-${d}`}>
              {Number(d.slice(8))}
              <span className="absolute left-1/2 -translate-x-1/2 bottom-1 flex gap-0.5">
                {has && <span className="w-1.5 h-1.5 rounded-full bg-champ" data-testid="mu-day-mark" />}
                {goals && <span className="w-1.5 h-1.5 rounded-full border border-champ/80" />}
              </span>
            </button>
          );
        })}
      </div>
      {!compact && <p className="text-xs text-champ/70 mt-3 flex flex-wrap gap-x-4 gap-y-1"><span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-champ" /> Refleksjon</span><span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full border border-champ" /> Planlagt mål</span></p>}
    </div>
  );
}

// ───────── Visning av en refleksjon ─────────
export function EntryBody({ entry }) {
  const sec = entrySections(entry);
  if (!sec.length) return <p className="text-ink/70 italic">Ingen tekst er skrevet ennå.</p>;
  return (
    <div className="space-y-4" data-testid="mu-entry-body">
      {sec.map((s) => (
        <section key={s.section}>
          <h3 className="inline-block font-display text-lg font-semibold text-em bg-champ/45 rounded-md px-2 py-0.5">{s.section}</h3>
          <div className="mt-1.5 space-y-2">
            {s.items.map((i, k) => <div key={k}>{i.q && <p className="text-sm text-rich italic">{i.q}</p>}<p className="whitespace-pre-line break-words">{i.a}</p></div>)}
          </div>
        </section>
      ))}
    </div>
  );
}

export function EntryMeta({ entry }) {
  return (
    <p className="text-sm text-rich flex flex-wrap items-center gap-x-2 gap-y-1">
      <CalendarDays size={14} className="text-gold" />{cap(fmtDay(entry.date))}<span>·</span>{KINDS[entry.kind]}<StatusTag status={entry.status} />
      {(entry.themes || []).map((t) => <span key={t} className="text-xs px-2 py-0.5 rounded-full border border-gold/40 bg-white/60">{themeLabel(t)}</span>)}
    </p>
  );
}

// ───────── Frivillig deling med mentor ─────────
export function SharePanel({ entry }) {
  const { state, dispatch, canShare, listMentors, mode } = useMuhasabah();
  const [open, setOpen] = useState(false);
  const [mentors, setMentors] = useState(null);
  const [pick, setPick] = useState("");
  const [err, setErr] = useState("");
  const shares = sharesOf(state, entry.id);
  useEffect(() => {
    if (!open) return undefined;
    let live = true;
    listMentors().then((m) => { if (live) { setMentors(m); setPick(m[0] ? m[0].id : ""); } }).catch(() => live && setErr("Kunne ikke hente mentorlisten."));
    return () => { live = false; };
  }, [open, listMentors]);
  if (!canShare) return mode === "gjest" ? null : null;
  const mentor = (mentors || []).find((x) => x.id === pick);
  return (
    <div className="card-parch p-4 no-print" data-testid="mu-share">
      <p className="font-semibold text-em flex items-center gap-2"><Lock size={16} className="text-gold" /> {shares.length ? "Delt med mentor" : "Privat refleksjon"}</p>
      {shares.map((x) => (
        <div key={x.mentorId} className="flex flex-wrap items-center gap-2 mt-2 text-sm">
          <ShieldCheck size={16} className="text-[#2f7a5a]" />Delt med <b>{x.mentorName}</b>
          <button className="btn btn-line !py-1 !px-3 text-xs" onClick={() => dispatch(ops.unshare(entry.id, x.mentorId))} data-testid="mu-unshare"><Undo2 size={14} /> Trekk tilbake</button>
        </div>
      ))}
      {!shares.length && <p className="text-sm text-ink/75 mt-1">Bare du kan lese denne refleksjonen.</p>}
      {entry.status !== "ferdig" && <p className="text-sm text-ink/75 mt-2">Bare ferdige refleksjoner kan deles.</p>}
      {entry.status === "ferdig" && !open && <button className="btn btn-line !py-1.5 text-sm mt-3" onClick={() => setOpen(true)} data-testid="mu-share-open"><Share2 size={15} /> Del med mentor …</button>}
      {entry.status === "ferdig" && open && (
        <div className="mt-3 rounded-xl border border-gold/60 bg-[#fbf5e8] p-4 text-sm space-y-2" role="dialog" aria-label="Del refleksjon med mentor" data-testid="mu-share-dialog">
          <p className="font-display text-xl text-em font-semibold">Del denne refleksjonen?</p>
          <p><b>Refleksjon:</b> «{entryTitle(entry)}» ({fmtDay(entry.date, { day: "numeric", month: "long", year: "numeric" })}).</p>
          <p><b>Innhold mentoren får lese:</b> hele denne refleksjonen slik den er lagret – alle svar, temaer og datoen. Ingen andre refleksjoner, utkast, mål eller statistikk deles.</p>
          {mentors === null && !err && <p className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Henter mentorer …</p>}
          {mentors && !mentors.length && <p>Det finnes ingen autoriserte mentorer å dele med ennå.</p>}
          {mentors && mentors.length > 0 && (
            <label className="block"><b>Mentor som får tilgang:</b>
              <select value={pick} onChange={(e) => setPick(e.target.value)} className="mt-1 block w-full rounded-lg border border-gold/50 bg-white px-3 py-2" data-testid="mu-share-mentor">
                {mentors.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
          )}
          <p>Mentoren får bare <b>lesetilgang</b>. Du kan trekke tilbake delingen når som helst, og da stopper tilgangen umiddelbart. Det mentoren allerede har lest eller kopiert, kan likevel ikke trekkes tilbake.</p>
          {err && <p className="text-[#9b3b2b]">{err}</p>}
          <div className="flex flex-wrap gap-2 pt-1">
            <button className="btn btn-gold !py-1.5" disabled={!mentor} onClick={() => { dispatch(ops.share(entry.id, mentor)); setOpen(false); }} data-testid="mu-share-confirm"><Share2 size={15} /> Del med {mentor ? mentor.name : "mentor"}</button>
            <button className="btn btn-line !py-1.5" onClick={() => setOpen(false)}>Avbryt</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SideCard({ icon: I = Sparkles, title, children, className = "", id }) {
  return (
    <section className={`card-parch p-4 ${className}`} data-testid={id}>
      <h2 className="font-display text-xl font-semibold text-em flex items-center gap-2 mb-2"><I size={19} className="text-gold" strokeWidth={1.6} />{title}</h2>
      {children}
    </section>
  );
}

export const ModuleLink = ({ to, children }) => <Link to={to} className="inline-flex items-center gap-1 text-sm text-rich underline underline-offset-2 hover:text-gold"><BookOpen size={14} />{children}</Link>;
