import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Home, BookOpen, LayoutGrid, HeartPulse, Library, Landmark, Search, Menu, X, Sprout, ShieldCheck, LogIn, LogOut, NotebookPen, Settings, ChevronDown, BookHeart } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { Avatar, DemoBanner, ImportDialog } from "./Journey";
import { Emblem, Divider } from "./Ornaments";
import { SearchOverlay } from "./Search";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useI18n, useContent } from "../i18n";

const NAV = [
  { to: "/", lk: "nav.home", icon: Home, id: "hjem" },
  { to: "/studieprogram", lk: "nav.program", icon: BookOpen, id: "studieprogram" },
  { to: "/moduler", lk: "nav.modules", icon: LayoutGrid, id: "moduler" },
  { to: "/hjerteanalyse", lk: "nav.analysis", icon: HeartPulse, id: "hjerteanalyse" },
  { to: "/muhasabah", lk: "nav.muhasabah", icon: BookHeart, id: "muhasabah" },
  { to: "/min-reise", lk: "nav.journey", icon: Sprout, id: "min-reise" },
  { to: "/ressursbank", lk: "nav.resources", icon: Library, id: "ressursbank" },
  { to: "/om", lk: "nav.about", icon: Landmark, id: "om" },
];

function Brand() {
  const { t } = useI18n();
  return (
    <Link to="/" className="flex items-center gap-3 min-w-0" data-testid="header-logo-link">
      <div className="flex flex-col items-center text-champ shrink-0">
        <Emblem className="w-11 h-11" />
      </div>
      <span className="hidden sm:block w-px h-10 bg-gold/40" />
      <div className="min-w-0">
        <div className="font-display text-xs tracking-[.2em] text-gold/90 leading-none mb-0.5 truncate">{t("common.brandTop")}</div>
        <div className="font-display text-2xl sm:text-[28px] text-champ leading-none font-semibold truncate">{t("common.brandName")}</div>
        <div className="font-display italic text-sm text-gold">Tazkiyah al-Nafs</div>
      </div>
    </Link>
  );
}

const MENTOR_NAV = { to: "/mentorpanel", lk: "nav.mentor", icon: ShieldCheck, id: "mentorpanel" };

function AccountMenu() {
  const { auth, signOut } = useJourney();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const loc = useLocation();
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  if (auth.status === "loading") return <span className="iconbtn animate-pulse" aria-label={t("common.loadingAccount")} />;
  if (!auth.isUser) return <Link to="/logg-inn" className="btn btn-ghost !py-2 !px-4 text-sm" data-testid="header-login"><LogIn size={17} /> <span className="hidden sm:inline">{t("nav.login")}</span></Link>;
  const p = auth.profile;
  const item = "flex items-center gap-3 px-4 py-2.5 hover:bg-gold/15 text-ivory";
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full border border-gold/60 pl-1 pr-2 sm:pr-3 py-1 hover:bg-gold/15" aria-expanded={open} aria-haspopup="menu" data-testid="header-account">
        <Avatar name={p.name} src={p.avatar} size={32} />
        <span className="hidden sm:block text-champ text-sm max-w-[9rem] truncate">{auth.firstName}</span>
        <ChevronDown size={15} className="text-champ" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-64 rounded-xl border border-gold/50 bg-forest shadow-2xl overflow-hidden z-50" data-testid="header-account-menu">
          <div className="px-4 py-3 border-b border-gold/30"><p className="text-champ font-display text-lg leading-tight truncate">{p.name}</p><p className="text-xs text-ivory/70 truncate">{p.email}</p></div>
          <Link role="menuitem" to="/min-reise" className={item}><Sprout size={17} className="text-champ" />{t("nav.journey")}</Link>
          <Link role="menuitem" to="/min-reise/notater" className={item}><NotebookPen size={17} className="text-champ" />{t("nav.notebook")}</Link>
          {auth.isMentor && <Link role="menuitem" to="/mentorpanel" className={item} data-testid="header-mentorpanel"><ShieldCheck size={17} className="text-champ" />{t("nav.mentor")}</Link>}
          <Link role="menuitem" to="/konto" className={item}><Settings size={17} className="text-champ" />{t("nav.account")}</Link>
          <button role="menuitem" onClick={signOut} className={`${item} w-full border-t border-gold/30`} data-testid="header-logout"><LogOut size={17} className="text-champ" />{t("nav.logout")}</button>
        </div>
      )}
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const { auth } = useJourney();
  const { t } = useI18n();
  const nav = auth.isMentor ? [...NAV, MENTOR_NAV] : NAV;
  return (
    <header className="hdr sticky top-0 z-40">
      <div className="max-w-[1500px] mx-auto px-4 lg:px-8 h-20 flex items-center gap-2 sm:gap-4">
        <Brand />
        <nav className="hidden xl:flex ml-auto gap-0.5" aria-label={t("common.mainMenu")}>
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} className={({ isActive }) => `navitem ${isActive ? "active" : ""}`} data-testid={`nav-${n.id}`}>
              <n.icon />{t(n.lk)}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto xl:ml-3 flex gap-1.5 sm:gap-2 items-center shrink-0">
          <button className="iconbtn" onClick={() => setSearch(true)} aria-label={t("search.open")} data-testid="search-open-button"><Search size={18} /></button>
          {/* På smale skjermer ligger språkvalget i mobilmenyen, så menyknappen alltid får plass. */}
          <div className="hidden sm:block"><LanguageSwitcher /></div>
          <AccountMenu />
          <button className="iconbtn xl:hidden" onClick={() => setOpen(!open)} aria-label={t("common.menu")} aria-expanded={open} data-testid="mobile-menu-toggle">{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {open && (
        <nav className="xl:hidden border-t border-gold/30 px-4 py-3 grid sm:grid-cols-2 gap-1 bg-forest" data-testid="mobile-menu">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-ivory ${isActive ? "bg-gold/20 text-champ" : ""}`} data-testid={`mobile-nav-${n.id}`}>
              <n.icon size={18} className="text-champ" />{t(n.lk)}
            </NavLink>
          ))}
          <div className="sm:col-span-2 border-t border-gold/30 mt-2 pt-3"><p className="text-xs text-gold uppercase tracking-wider mb-2">{t("lang.choose")}</p><LanguageSwitcher variant="list" /></div>
        </nav>
      )}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </header>
  );
}

function Footer() {
  const { t } = useI18n();
  const { QURAN } = useContent();
  return (
    <footer className="mt-16 border-t border-gold/40 bg-[#021511] text-ivory/80">
      <div className="max-w-[1500px] mx-auto px-6 lg:px-8 py-12 grid gap-10 md:grid-cols-3">
        <div>
          <Brand />
          <p className="mt-4 text-sm leading-relaxed">{t("common.footerAbout")}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm content-start">
          {NAV.map((n) => <Link key={n.to} to={n.to} className="hover:text-champ transition-colors" data-testid={`footer-nav-${n.id}`}>{t(n.lk)}</Link>)}
        </div>
        <div className="text-center md:text-right">
          <p className="ar text-2xl text-champ leading-loose">قَدْ أَفْلَحَ مَن زَكَّاهَا ۝ وَقَدْ خَابَ مَن دَسَّاهَا</p>
          <p className="italic text-sm mt-1">«{QURAN.q91_9_10.no}»</p>
          <p className="text-xs text-gold mt-1">{t("common.verse91")}</p>
        </div>
      </div>
      <Divider className="max-w-3xl mx-auto px-6" />
      <p className="text-center text-xs py-5 text-ivory/50">{t("common.footerLine")}</p>
    </footer>
  );
}

export function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <DemoBanner />
      <Header />
      <ImportDialog />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
