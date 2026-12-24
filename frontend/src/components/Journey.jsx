// Felles byggeklosser for «Min reise», notatboken, kontoen og mentorpanelet.
import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { LayoutGrid, BookOpen, HeartPulse, CalendarCheck, NotebookPen, Bookmark, LineChart, Settings, LogOut, LogIn, Sprout, ChevronDown, CloudOff, Check, Loader2, Info, X, Award, ShieldCheck, FlaskConical, BookHeart } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { MosqueSilhouette } from "./Ornaments";
import { useI18n } from "../i18n";
import { t as tr, fmtDate as fmtD, errText } from "../i18n/core";

// ───────── Datoformat ─────────
// Datoer vises etter valgt språk (nb-NO, en-GB, so-SO).
export const fmtDate = (iso, opts = { day: "numeric", month: "long", year: "numeric" }) => (iso ? fmtD(iso, opts) : "");
export const fmtDateTime = (iso) => (iso ? fmtD(iso, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "");
export function relDay(iso) {
  if (!iso) return "";
  const d = new Date(iso), t = new Date();
  const days = Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  if (days <= 0) return tr("time.today");
  if (days === 1) return tr("time.yesterday");
  if (days < 7) return tr("time.daysAgo", { n: days });
  return fmtDate(iso, { day: "numeric", month: "short", year: "numeric" });
}

// ───────── Små komponenter ─────────
export function Avatar({ name, src, size = 40, className = "" }) {
  const [bad, setBad] = useState(false);
  const initial = String(name || "?").trim().charAt(0).toUpperCase() || "?";
  if (src && !bad) return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} className={`rounded-full object-cover border border-gold/70 shrink-0 ${className}`} style={{ width: size, height: size }} />;
  return <span aria-hidden="true" className={`rounded-full grid place-items-center font-display font-bold text-em bg-[radial-gradient(circle,#F2D897,#C9A45C)] border border-[#a9843f] shrink-0 ${className}`} style={{ width: size, height: size, fontSize: size * 0.45 }}>{initial}</span>;
}

export function Bar({ value, tone = "em", className = "", label }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const fill = tone === "gold" ? "bg-gradient-to-r from-[#d9b66c] to-[#c9a45c]" : tone === "green" ? "bg-gradient-to-r from-[#1f6b4d] to-[#2f7a5a]" : "bg-gradient-to-r from-[#0d4434] to-[#2f7a5a]";
  return (
    <div className={`h-2 rounded-full bg-gold/20 overflow-hidden ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
      <div className={`h-full rounded-full ${fill} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function StatusPill({ status }) {
  const { t } = useI18n();
  const map = { fullfort: [t("model.status_fullfort"), "bg-[#2f7a5a] text-ivory border-[#2f7a5a]"], pagar: [t("model.status_pagar"), "bg-champ/50 text-em border-gold"], "ikke-startet": [t("model.status_ikke_startet"), "bg-white/60 text-ink/70 border-gold/40"] };
  const [l, c] = map[status] || map["ikke-startet"];
  return <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border whitespace-nowrap ${c}`}>{status === "fullfort" && <Check size={12} />}{l}</span>;
}

export function Card({ icon: I, title, action, children, className = "", id }) {
  return (
    <section className={`card-parch p-4 sm:p-5 min-w-0 ${className}`} data-testid={id}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-display text-2xl font-semibold text-em flex items-center gap-2 leading-tight">{I && <I className="text-gold shrink-0" size={22} strokeWidth={1.6} />}{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const MoreLink = ({ to, children, testid }) => <Link to={to} className="text-sm text-rich underline underline-offset-2 hover:text-gold whitespace-nowrap" data-testid={testid}>{children} →</Link>;

export function StatTile({ icon: I, value, label, to, testid }) {
  const body = (
    <>
      <I className="text-champ shrink-0" size={30} strokeWidth={1.4} />
      <div className="min-w-0">
        <div className="font-display text-2xl sm:text-3xl font-bold text-ivory leading-none" data-testid={testid}>{value}</div>
        <div className="text-[13px] text-ivory/75 leading-tight mt-0.5">{label}</div>
      </div>
    </>
  );
  const cls = "rounded-2xl border border-gold/60 bg-[linear-gradient(160deg,rgba(13,61,48,.92),rgba(6,44,36,.92))] px-3 sm:px-4 py-3 flex items-center gap-3 shadow-[inset_0_0_0_3px_rgba(6,44,36,.9),inset_0_0_0_4px_rgba(201,164,92,.18)] min-w-0";
  return to ? <Link to={to} className={`${cls} hover:border-champ transition-colors`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Empty({ icon: I = Info, title, children, action }) {
  return (
    <div className="text-center py-6 px-3">
      <I className="mx-auto text-gold" size={34} strokeWidth={1.3} />
      <p className="font-display text-xl text-em mt-2">{title}</p>
      {children && <p className="text-sm text-ink/75 mt-1 max-w-md mx-auto">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

// ───────── Gjest, synkronisering og demo ─────────
export function GuestNotice({ compact, className = "" }) {
  const { auth, canLogin } = useJourney();
  const { t } = useI18n();
  if (!auth.isGuest) return null;
  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-xl border border-gold/50 bg-[#f7eedb] ${compact ? "px-3 py-2 text-sm" : "p-4"} ${className}`} data-testid="guest-notice">
      <Info className="text-gold shrink-0" size={18} />
      <p className="flex-1 min-w-[12rem] text-ink/85">{t("journey.guestA")} <b>{t("journey.guestB")}</b>{t("journey.guestC")}{canLogin ? ` ${t("journey.guestD")}` : ""}</p>
      {canLogin && <Link to="/logg-inn" className="btn btn-em !py-1.5 !px-4 text-sm" data-testid="guest-notice-login"><LogIn size={16} /> {t("nav.login")}</Link>}
    </div>
  );
}

export function SyncStatus({ className = "" }) {
  const { sync, auth } = useJourney();
  const { t } = useI18n();
  if (!auth.isUser) return null;
  if (auth.mode === "demo") return <span className={`text-xs text-champ/80 inline-flex items-center gap-1 ${className}`}><FlaskConical size={13} /> {t("journey.demoData")}</span>;
  if (sync.status === "error") return <span className={`text-xs text-[#f3b48a] inline-flex items-center gap-1 ${className}`} role="status"><CloudOff size={13} /> {errText(sync.error)}</span>;
  if (sync.status === "saving") return <span className={`text-xs text-champ/80 inline-flex items-center gap-1 ${className}`} role="status"><Loader2 size={13} className="animate-spin" /> {t("notes.saving")}</span>;
  return <span className={`text-xs text-champ/80 inline-flex items-center gap-1 ${className}`} role="status"><Check size={13} /> {t("journey.savedAccount")}</span>;
}

export function DemoBanner() {
  const { demo, auth } = useJourney();
  const { t } = useI18n();
  if (!demo) return null;
  return (
    <div className="bg-[#8a5a2c] text-ivory text-center text-xs sm:text-sm px-3 py-1.5" role="note" data-testid="demo-banner">
      <FlaskConical size={14} className="inline -mt-0.5 mr-1" />
      <b>{t("journey.demoTitle")}</b> {t("journey.demoText")}{auth.isUser ? ` ${t("journey.demoAs", { name: auth.profile.name })}` : ""}
    </div>
  );
}

// Tilbud om å overføre midlertidig gjestedata til kontoen etter innlogging.
export function ImportDialog() {
  const { importOffer: o, acceptImport, declineImport } = useJourney();
  const { t } = useI18n();
  if (!o) return null;
  const parts = [
    o.lessons && t("journey.impLessons", { n: o.lessons }), o.quizzes && t("journey.impQuizzes", { n: o.quizzes }), o.notes && t("journey.impNotes", { n: o.notes }),
    o.bookmarks && t("journey.impBookmarks", { n: o.bookmarks }), o.analyses && t("journey.impAnalyses", { n: o.analyses }), o.draft && t("journey.impDraft"),
  ].filter(Boolean);
  return (
    <div className="fixed inset-0 z-[60] bg-black/60 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="import-title" data-testid="import-dialog">
      <div className="card-parch max-w-lg w-full p-6 sm:p-8">
        <Sprout className="text-gold" size={34} strokeWidth={1.4} />
        <h2 id="import-title" className="font-display text-3xl text-em mt-2">{t("journey.impTitle")}</h2>
        <p className="mt-2 text-ink/85">{t("journey.impText", { items: parts.join(", ") })}</p>
        <p className="text-sm text-rich mt-2">{t("journey.impNote")}</p>
        <div className="flex flex-wrap gap-3 mt-5">
          <button className="btn btn-gold" onClick={acceptImport} data-testid="import-accept">{t("journey.impAccept")}</button>
          <button className="btn btn-line" onClick={declineImport} data-testid="import-decline">{t("journey.notNow")}</button>
        </div>
      </div>
    </div>
  );
}

// ───────── «Min reise»-skall med sidemeny (referansebilde 3) ─────────
const JNAV = [
  { to: "/min-reise", lk: "journey.navOverview", icon: LayoutGrid, end: true, id: "oversikt" },
  { to: "/min-reise/moduler", lk: "journey.navModules", icon: BookOpen, id: "moduler" },
  { to: "/min-reise/tester", lk: "journey.navTests", icon: Award, id: "tester" },
  { to: "/hjerteanalyse/historikk", lk: "nav.analysis", icon: HeartPulse, id: "analyse" },
  { to: "/hjerteanalyse/slagplan", lk: "journey.navPlan", icon: CalendarCheck, id: "plan" },
  { to: "/muhasabah", lk: "nav.muhasabah", icon: BookHeart, id: "muhasabah" },
  { to: "/min-reise/notater", lk: "journey.navNotes", icon: NotebookPen, id: "notater" },
  { to: "/min-reise/bokmerker", lk: "journey.navBookmarks", icon: Bookmark, id: "bokmerker" },
  { to: "/min-reise/utvikling", lk: "journey.navGrowth", icon: LineChart, id: "utvikling" },
];

export function JourneyNav({ onPick }) {
  const { auth, signOut } = useJourney();
  const { t } = useI18n();
  const item = ({ isActive }) => `flex items-center gap-3 px-4 py-2.5 rounded-full text-[.97rem] transition-colors ${isActive ? "bg-[linear-gradient(180deg,#F3DCA0,#D9B66C)] text-em font-semibold" : "text-ivory/90 hover:bg-gold/15"}`;
  return (
    <nav aria-label={t("nav.journey")} className="space-y-1">
      {JNAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} onClick={onPick} className={item} data-testid={`journey-nav-${n.id}`}><n.icon size={18} className="shrink-0" />{t(n.lk)}</NavLink>)}
      <div className="goldline !my-3" />
      {auth.isMentor && <NavLink to="/mentorpanel" onClick={onPick} className={item} data-testid="journey-nav-mentor"><ShieldCheck size={18} />{t("nav.mentor")}</NavLink>}
      <NavLink to="/konto" onClick={onPick} className={item} data-testid="journey-nav-konto"><Settings size={18} />{t("nav.account")}</NavLink>
      {auth.isUser
        ? <button onClick={() => { if (onPick) onPick(); signOut(); }} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-ivory/90 hover:bg-gold/15" data-testid="journey-nav-logout"><LogOut size={18} />{t("nav.logout")}</button>
        : <NavLink to="/logg-inn" onClick={onPick} className={item} data-testid="journey-nav-login"><LogIn size={18} />{t("nav.login")}</NavLink>}
    </nav>
  );
}

export function JourneyShell({ children, title, eyebrow: eyebrowProp, sub, actions }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const eyebrow = eyebrowProp === undefined ? t("journey.eyebrow") : eyebrowProp;
  useEffect(() => { document.body.style.overflow = ""; }, []);
  return (
    <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-6 py-6 flex flex-col lg:flex-row gap-6" data-testid="journey-shell">
      <aside className="lg:w-[250px] shrink-0 no-print">
        <button className="lg:hidden w-full btn btn-ghost justify-between" onClick={() => setOpen(!open)} aria-expanded={open} data-testid="journey-menu-toggle">
          <span className="flex items-center gap-2"><Sprout size={18} /> {t("journey.menu")}</span>{open ? <X size={18} /> : <ChevronDown size={18} />}
        </button>
        <div className={`${open ? "block" : "hidden"} lg:block sidebar-panel mt-3 lg:mt-0 lg:sticky lg:top-24 overflow-hidden`}>
          <div className="p-4">
            <div className="flex items-center gap-2 px-2 pb-3"><Sprout className="text-champ" size={26} strokeWidth={1.5} /><span className="font-display text-3xl text-champ">{t("nav.journey")}</span></div>
            <JourneyNav onPick={() => setOpen(false)} />
            <div className="hidden lg:block mt-6 text-center opacity-90"><MosqueSilhouette className="w-full" /></div>
          </div>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        {(title || eyebrow) && (
          <header className="mb-5 no-print flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              {eyebrow && <p className="eyebrow">{eyebrow}</p>}
              {title && <h1 className="font-display text-4xl sm:text-5xl text-champ font-semibold leading-tight mt-1 break-words">{title}</h1>}
              {sub && <p className="text-ivory/80 mt-1">{sub}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">{actions}<SyncStatus /></div>
          </header>
        )}
        {children}
      </div>
    </div>
  );
}
