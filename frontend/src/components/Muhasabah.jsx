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
import { useI18n } from "../i18n";
import { fmtDate, getLang } from "../i18n/core";
import { useMuhasabahContent } from "../i18n/muhasabah";
import { monthGrid, today, monthKey, daysWithEntries, goalsFor, entrySections, kindLabel, statusText, entryTitle, ops, sharesOf, parseDay } from "../muhasabah/model";

export const AREA_ICONS = { Compass, Moon, Scale, HeartPulse, Users, Hourglass, Sun, RefreshCw, Lightbulb, Target };

// Datoer vises på valgt språk (komponentene som bruker dem, abonnerer på språket).
export const fmtDay = (day, opts = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) => (day ? fmtDate(parseDay(day), opts) : "");
export const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase(getLang()) + s.slice(1) : s);
export const monthLabel = (ym) => { const [y, m] = ym.split("-").map(Number); return cap(fmtDate(new Date(y, m - 1, 1), { month: "long", year: "numeric" })); };
// Ukedager fra mandag (2024-01-01 var en mandag).
const weekdays = () => Array.from({ length: 7 }, (_, i) => cap(fmtDate(new Date(2024, 0, 1 + i), { weekday: "short" }).replace(".", "")));

// ───────── Navigasjon ─────────
// `lk` er nøkkelen til etiketten i navnerommet «mucomp».
export const MU_NAV = [
  { to: "/muhasabah", lk: "navOverview", icon: LayoutGrid, end: true, id: "oversikt" },
  { to: "/muhasabah/dagens", lk: "navToday", icon: PenLine, id: "dagens" },
  { to: "/muhasabah/dagbok", lk: "navDiary", icon: BookOpenText, id: "dagbok" },
  { to: "/muhasabah/kalender", lk: "navCalendar", icon: CalendarDays, id: "kalender" },
  { to: "/muhasabah/ukentlig", lk: "navWeekly", icon: ListChecks, id: "ukentlig" },
  { to: "/muhasabah/mal", lk: "navGoals", icon: Target, id: "mal" },
];

export function MuNav({ onPick }) {
  const { t } = useI18n();
  const item = ({ isActive }) => `flex items-center gap-3 px-4 py-2.5 rounded-full text-[.97rem] transition-colors ${isActive ? "bg-[linear-gradient(180deg,#F3DCA0,#D9B66C)] text-em font-semibold" : "text-ivory/90 hover:bg-gold/15"}`;
  return (
    <nav aria-label="Muhāsabah" className="space-y-1">
      {MU_NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} onClick={onPick} className={item} data-testid={`mu-nav-${n.id}`}><n.icon size={18} className="shrink-0" />{t(`mucomp.${n.lk}`)}</NavLink>)}
      <div className="goldline !my-3" />
      <NavLink to="/muhasabah/om" onClick={onPick} className={item} data-testid="mu-nav-om"><BookHeart size={18} />{t("mucomp.whatIs")}</NavLink>
      <NavLink to="/min-reise" end onClick={onPick} className={item} data-testid="mu-nav-reise"><Sprout size={18} />{t("mucomp.myJourney")}</NavLink>
    </nav>
  );
}

export function MuShell({ children, title, sub, actions, hero = false, eyebrow = "Muhāsabah" }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 py-6 flex flex-col lg:flex-row gap-6" data-testid="mu-shell">
      <aside className="lg:w-[250px] shrink-0 no-print">
        <button className="lg:hidden w-full btn btn-ghost justify-between" onClick={() => setOpen(!open)} aria-expanded={open} data-testid="mu-menu-toggle">
          <span className="flex items-center gap-2"><BookHeart size={18} /> {t("mucomp.menu")}</span>{open ? <X size={18} /> : <ChevronDown size={18} />}
        </button>
        <div className={`${open ? "block" : "hidden"} lg:block sidebar-panel mt-3 lg:mt-0 lg:sticky lg:top-24 overflow-hidden`}>
          <div className="p-4">
            <div className="text-center pb-3">
              <BookHeart className="mx-auto text-champ" size={30} strokeWidth={1.4} />
              <div className="font-display text-3xl text-champ leading-tight mt-1">Muhāsabah</div>
              <div className="font-display italic text-gold">{t("mucomp.journeyIn")}</div>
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
  const { t } = useI18n();
  const { HERO } = useMuhasabahContent();
  return (
    <header className="relative overflow-hidden rounded-[22px] border border-gold/60 mb-5 no-print min-h-[220px] sm:min-h-[260px] flex items-center" data-testid="mu-hero">
      <div className="tone absolute inset-0"><img src={IMG.hero} alt="" className="!h-full" /></div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,28,23,.95)_0%,rgba(3,28,23,.82)_45%,rgba(3,28,23,.35)_100%)]" />
      <div className="relative px-5 sm:px-10 py-8 max-w-3xl">
        <p className="eyebrow">{t("mucomp.practice")}</p>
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
  const { t } = useI18n();
  const { mode, storage, sync } = useMuhasabah();
  const icon = mode === "sky" ? (sync.status === "saving" ? <Loader2 size={13} className="animate-spin" /> : sync.status === "error" ? <CloudOff size={13} /> : <Lock size={13} />) : mode === "demo" ? <FlaskConical size={13} /> : <Info size={13} />;
  const label = mode === "sky" && sync.status === "saving" ? t("mucomp.saving") : mode === "sky" && sync.status === "error" ? sync.error : storage.label;
  return <span className={`text-xs text-champ/90 inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-2.5 py-1 bg-black/20 ${className}`} role="status" title={storage.detail} data-testid="mu-storage">{icon}{label}</span>;
}

export function StorageNotice({ compact = false }) {
  const { t } = useI18n();
  const { mode, storage, needsConsent, giveConsent, pendingGuest, transferGuest, discardGuest, canStore } = useMuhasabah();
  const { canLogin } = useJourney();
  const [ask, setAsk] = useState(false);
  const box = "rounded-xl border border-gold/50 bg-[#f7eedb] p-4 text-ink/85";
  return (
    <div className="space-y-3 mb-5 no-print">
      {mode === "gjest" && (
        <div className={`${box} flex flex-wrap items-center gap-3`} data-testid="mu-guest-notice">
          <Info className="text-gold shrink-0" size={18} />
          <p className="flex-1 min-w-[12rem] text-sm">{storage.detail}{canLogin && !compact ? ` ${t("mucomp.guestLogin")}` : ""}</p>
          {canLogin && <Link to="/logg-inn" className="btn btn-em !py-1.5 !px-4 text-sm"><LogIn size={16} /> {t("mucomp.login")}</Link>}
        </div>
      )}
      {needsConsent && (
        <div className={box} data-testid="mu-consent">
          <div className="flex items-start gap-3">
            <ShieldCheck className="text-gold shrink-0 mt-0.5" size={22} />
            <div className="flex-1 min-w-0">
              <p className="font-display text-xl text-em font-semibold">{t("mucomp.consentTitle")}</p>
              <p className="text-sm mt-1">{t("mucomp.consentText")}</p>
              {ask && (
                <ul className="text-sm mt-2 space-y-1 list-disc pl-5" data-testid="mu-consent-details">
                  <li>{t("mucomp.consent1")}</li>
                  <li>{t("mucomp.consent2")}</li>
                  <li>{t("mucomp.consent3")}</li>
                  <li>{t("mucomp.consent4")}</li>
                  <li>{t("mucomp.consent5")}</li>
                </ul>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                {ask ? <button className="btn btn-gold !py-2" onClick={giveConsent} data-testid="mu-consent-accept"><Check size={16} /> {t("mucomp.consentAccept")}</button>
                  : <button className="btn btn-gold !py-2" onClick={() => setAsk(true)} data-testid="mu-consent-open">{t("mucomp.consentOpen")}</button>}
                {ask && <button className="btn btn-line !py-2" onClick={() => setAsk(false)}>{t("mucomp.notNow")}</button>}
              </div>
            </div>
          </div>
        </div>
      )}
      {mode === "utilgjengelig" && <div className={`${box} text-sm`} data-testid="mu-unavailable"><Info size={16} className="inline -mt-0.5 mr-1 text-gold" />{storage.detail}</div>}
      {pendingGuest && (
        <div className={`${box} flex flex-wrap items-center gap-3`} data-testid="mu-transfer">
          <Sprout className="text-gold shrink-0" size={20} />
          <p className="flex-1 min-w-[12rem] text-sm">{t("mucomp.pending")}{canStore ? ` ${t("mucomp.pendingTransfer")}` : ` ${t("mucomp.pendingConsent")}`}</p>
          {canStore && <button className="btn btn-gold !py-1.5 text-sm" onClick={transferGuest} data-testid="mu-transfer-accept">{t("mucomp.transfer")}</button>}
          <button className="btn btn-line !py-1.5 text-sm" onClick={discardGuest} data-testid="mu-transfer-discard">{t("mucomp.discard")}</button>
        </div>
      )}
    </div>
  );
}

// ───────── Små elementer ─────────
export function VerseCard({ k, className = "", dark = false }) {
  const { t, lang } = useI18n();
  const { verse } = useMuhasabahContent();
  const v = verse(k);
  if (!v) return null;
  return (
    <figure className={`${dark ? "card-em" : "panel bg-white/60"} p-4 ${className}`} data-testid={`mu-verse-${k}`}>
      <p className={`ar text-xl leading-[2] text-center ${dark ? "text-champ" : "text-em"}`}>{v.ar}</p>
      <blockquote className={`italic text-center text-[.97rem] mt-1 ${dark ? "text-ivory/90" : "text-ink/85"}`}>{t("mucomp.quote", { q: v.no })}</blockquote>
      <figcaption className={`text-center text-xs mt-1 ${dark ? "text-champ/80" : "text-rich"}`}>— {v.ref}</figcaption>
      {lang !== "nb" && <p className={`text-center text-[11px] mt-1 ${dark ? "text-ivory/60" : "text-rich/70"}`}>{t("blocks.meaningLabel")}</p>}
    </figure>
  );
}

export function Reminders() {
  const { REMINDERS } = useMuhasabahContent();
  return (
    <ul className="space-y-1.5 text-sm">{REMINDERS.map((r) => <li key={r} className="flex gap-2"><Check size={16} className="text-[#2f7a5a] shrink-0 mt-0.5" />{r}</li>)}</ul>
  );
}

export function Chip({ on, onClick, children, testid }) {
  return <button type="button" onClick={onClick} aria-pressed={on} className={`text-sm px-3 py-1 rounded-full border transition-colors ${on ? "bg-em text-champ border-em" : "bg-white/60 border-gold/50 hover:bg-champ/30"}`} data-testid={testid}>{children}</button>;
}

export const StatusTag = ({ status }) => { useI18n(); return <span className={`text-xs px-2 py-0.5 rounded-full border whitespace-nowrap ${status === "ferdig" ? "bg-[#e3f0e8] border-[#9cc7ad] text-[#1f6b4d]" : "bg-champ/40 border-gold text-em"}`}>{statusText(status)}</span>; };

export function AutoText({ value, onChange, placeholder, rows = 3, testid, label, className = "" }) {
  const ref = useRef(null);
  useEffect(() => { const t = ref.current; if (t) { t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight + 2, 640)}px`; } }, [value]);
  return <textarea ref={ref} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} aria-label={label || placeholder} maxLength={20000}
    className={`w-full rounded-xl border border-gold/50 bg-white/75 px-3 py-2 text-[1rem] leading-relaxed focus:outline-none focus:ring-2 focus:ring-gold/60 resize-y ${className}`} data-testid={testid} />;
}

// ───────── Kalender ─────────
export function MonthCalendar({ ym, onMonth, selected, onSelect, compact = false }) {
  const { t } = useI18n();
  const { state } = useMuhasabah();
  const [y, m] = ym.split("-").map(Number);
  const grid = useMemo(() => monthGrid(y, m - 1), [y, m]);
  const marked = daysWithEntries(state, ym);
  const td = today();
  const step = (d) => { const x = new Date(y, m - 1 + d, 1); onMonth(monthKey(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-01`)); };
  return (
    <div className={`card-em ${compact ? "p-3" : "p-4 sm:p-5"}`} data-testid="mu-calendar">
      <div className="flex items-center justify-between mb-2">
        <button className="iconbtn !w-9 !h-9" onClick={() => step(-1)} aria-label={t("mucomp.prevMonth")} data-testid="mu-cal-prev"><ChevronLeft size={18} /></button>
        <p className="font-display text-2xl text-champ" data-testid="mu-cal-month">{monthLabel(ym)}</p>
        <button className="iconbtn !w-9 !h-9" onClick={() => step(1)} aria-label={t("mucomp.nextMonth")} data-testid="mu-cal-next"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-champ/80 mb-1">{weekdays().map((d) => <span key={d}>{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-1">
        {grid.flat().map((d, i) => {
          if (!d) return <span key={`x${i}`} />;
          const has = marked.has(d), sel = d === selected, isT = d === td, goals = goalsFor(state, d).length > 0;
          return (
            <button key={d} onClick={() => onSelect && onSelect(d)} aria-pressed={sel} aria-label={`${fmtDay(d)}${has ? t("mucomp.hasEntry") : ""}${goals ? t("mucomp.hasGoal") : ""}`}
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
      {!compact && <p className="text-xs text-champ/70 mt-3 flex flex-wrap gap-x-4 gap-y-1"><span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-champ" /> {t("mucomp.legendRefl")}</span><span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full border border-champ" /> {t("mucomp.legendGoal")}</span></p>}
    </div>
  );
}

// ───────── Visning av en refleksjon ─────────
export function EntryBody({ entry }) {
  const { t } = useI18n();
  const sec = entrySections(entry);
  if (!sec.length) return <p className="text-ink/70 italic">{t("mucomp.noText")}</p>;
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
  useI18n();
  const { themeLabel } = useMuhasabahContent();
  return (
    <p className="text-sm text-rich flex flex-wrap items-center gap-x-2 gap-y-1">
      <CalendarDays size={14} className="text-gold" />{cap(fmtDay(entry.date))}<span>·</span>{kindLabel(entry.kind)}<StatusTag status={entry.status} />
      {(entry.themes || []).map((th) => <span key={th} className="text-xs px-2 py-0.5 rounded-full border border-gold/40 bg-white/60">{themeLabel(th)}</span>)}
    </p>
  );
}

// ───────── Frivillig deling med mentor ─────────
export function SharePanel({ entry }) {
  const { t } = useI18n();
  const { state, dispatch, canShare, listMentors, mode } = useMuhasabah();
  const [open, setOpen] = useState(false);
  const [mentors, setMentors] = useState(null);
  const [pick, setPick] = useState("");
  const [err, setErr] = useState("");
  const shares = sharesOf(state, entry.id);
  useEffect(() => {
    if (!open) return undefined;
    let live = true;
    listMentors().then((m) => { if (live) { setMentors(m); setPick(m[0] ? m[0].id : ""); } }).catch(() => live && setErr("mucomp.mentorsError"));
    return () => { live = false; };
  }, [open, listMentors]);
  if (!canShare) return mode === "gjest" ? null : null;
  const mentor = (mentors || []).find((x) => x.id === pick);
  return (
    <div className="card-parch p-4 no-print" data-testid="mu-share">
      <p className="font-semibold text-em flex items-center gap-2"><Lock size={16} className="text-gold" /> {shares.length ? t("mucomp.sharedWith") : t("mucomp.private")}</p>
      {shares.map((x) => (
        <div key={x.mentorId} className="flex flex-wrap items-center gap-2 mt-2 text-sm">
          <ShieldCheck size={16} className="text-[#2f7a5a]" />{t("mucomp.sharedWithName")} <b>{x.mentorName}</b>
          <button className="btn btn-line !py-1 !px-3 text-xs" onClick={() => dispatch(ops.unshare(entry.id, x.mentorId))} data-testid="mu-unshare"><Undo2 size={14} /> {t("mucomp.withdraw")}</button>
        </div>
      ))}
      {!shares.length && <p className="text-sm text-ink/75 mt-1">{t("mucomp.onlyYou")}</p>}
      {entry.status !== "ferdig" && <p className="text-sm text-ink/75 mt-2">{t("mucomp.onlyDone")}</p>}
      {entry.status === "ferdig" && !open && <button className="btn btn-line !py-1.5 text-sm mt-3" onClick={() => setOpen(true)} data-testid="mu-share-open"><Share2 size={15} /> {t("mucomp.shareOpen")}</button>}
      {entry.status === "ferdig" && open && (
        <div className="mt-3 rounded-xl border border-gold/60 bg-[#fbf5e8] p-4 text-sm space-y-2" role="dialog" aria-label={t("mucomp.dialogAria")} data-testid="mu-share-dialog">
          <p className="font-display text-xl text-em font-semibold">{t("mucomp.dialogTitle")}</p>
          <p><b>{t("mucomp.reflection")}:</b> {t("mucomp.quote", { q: entryTitle(entry) })} ({fmtDay(entry.date, { day: "numeric", month: "long", year: "numeric" })}).</p>
          <p><b>{t("mucomp.contentLabel")}:</b> {t("mucomp.contentText")}</p>
          {mentors === null && !err && <p className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> {t("mucomp.fetching")}</p>}
          {mentors && !mentors.length && <p>{t("mucomp.noMentors")}</p>}
          {mentors && mentors.length > 0 && (
            <label className="block"><b>{t("mucomp.mentorAccess")}:</b>
              <select value={pick} onChange={(e) => setPick(e.target.value)} className="mt-1 block w-full rounded-lg border border-gold/50 bg-white px-3 py-2" data-testid="mu-share-mentor">
                {mentors.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
          )}
          <p>{t("mucomp.readOnlyA")} <b>{t("mucomp.readOnlyB")}</b>{t("mucomp.readOnlyC")}</p>
          {err && <p className="text-[#9b3b2b]">{t(err)}</p>}
          <div className="flex flex-wrap gap-2 pt-1">
            <button className="btn btn-gold !py-1.5" disabled={!mentor} onClick={() => { dispatch(ops.share(entry.id, mentor)); setOpen(false); }} data-testid="mu-share-confirm"><Share2 size={15} /> {t("mucomp.shareWith", { name: mentor ? mentor.name : t("mucomp.mentor") })}</button>
            <button className="btn btn-line !py-1.5" onClick={() => setOpen(false)}>{t("mucomp.cancel")}</button>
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
