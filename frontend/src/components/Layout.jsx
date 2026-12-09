import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Home, BookOpen, LayoutGrid, HeartPulse, Library, Landmark, Search, Menu, X } from "lucide-react";
import { Emblem, Divider } from "./Ornaments";
import { SearchOverlay } from "./Search";

const NAV = [
  { to: "/", label: "Hjem", icon: Home, id: "hjem" },
  { to: "/studieprogram", label: "Studieprogram", icon: BookOpen, id: "studieprogram" },
  { to: "/moduler", label: "Moduler", icon: LayoutGrid, id: "moduler" },
  { to: "/hjerteanalyse", label: "Hjerteanalyse", icon: HeartPulse, id: "hjerteanalyse" },
  { to: "/ressursbank", label: "Ressursbank", icon: Library, id: "ressursbank" },
  { to: "/om", label: "Om akademiet", icon: Landmark, id: "om" },
];

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3 shrink-0" data-testid="header-logo-link">
      <div className="flex flex-col items-center text-champ">
        <Emblem className="w-11 h-11" />
      </div>
      <span className="hidden sm:block w-px h-10 bg-gold/40" />
      <div>
        <div className="font-display text-xs tracking-[.2em] text-gold/90 leading-none mb-0.5">DAWAH TEAMETS</div>
        <div className="font-display text-2xl sm:text-[28px] text-champ leading-none font-semibold">Hjerteakademi</div>
        <div className="font-display italic text-sm text-gold">Tazkiyah al-Nafs</div>
      </div>
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  return (
    <header className="hdr sticky top-0 z-40">
      <div className="max-w-[1500px] mx-auto px-4 lg:px-8 h-20 flex items-center gap-4">
        <Brand />
        <nav className="hidden lg:flex ml-auto gap-1" aria-label="Hovedmeny">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} className={({ isActive }) => `navitem ${isActive ? "active" : ""}`} data-testid={`nav-${n.id}`}>
              <n.icon />{n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto lg:ml-3 flex gap-2">
          <button className="iconbtn" onClick={() => setSearch(true)} aria-label="Søk" data-testid="search-open-button"><Search size={18} /></button>
          <button className="iconbtn lg:hidden" onClick={() => setOpen(!open)} aria-label="Meny" data-testid="mobile-menu-toggle">{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-gold/30 px-4 py-3 grid gap-1 bg-forest" data-testid="mobile-menu">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-ivory ${isActive ? "bg-gold/20 text-champ" : ""}`} data-testid={`mobile-nav-${n.id}`}>
              <n.icon size={18} className="text-champ" />{n.label}
            </NavLink>
          ))}
        </nav>
      )}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-gold/40 bg-[#021511] text-ivory/80">
      <div className="max-w-[1500px] mx-auto px-6 lg:px-8 py-12 grid gap-10 md:grid-cols-3">
        <div>
          <Brand />
          <p className="mt-4 text-sm leading-relaxed">Et digitalt undervisningstilbud fra Dawah Teamet. Akademiet er en undervisningsressurs og erstatter ikke kvalifisert islamsk veiledning.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm content-start">
          {NAV.map((n) => <Link key={n.to} to={n.to} className="hover:text-champ transition-colors" data-testid={`footer-nav-${n.id}`}>{n.label}</Link>)}
        </div>
        <div className="text-center md:text-right">
          <p className="ar text-2xl text-champ leading-loose">قَدْ أَفْلَحَ مَن زَكَّاهَا ۝ وَقَدْ خَابَ مَن دَسَّاهَا</p>
          <p className="italic text-sm mt-1">«Han som renser den, har lykkes, og han som forderver den, har tapt.»</p>
          <p className="text-xs text-gold mt-1">Koranen, kapittel 91, vers 9–10</p>
        </div>
      </div>
      <Divider className="max-w-3xl mx-auto px-6" />
      <p className="text-center text-xs py-5 text-ivory/50">Dawah Teamets Hjerteakademi · Tazkiyah al-Nafs – Renselsen av hjertet og sjelen</p>
    </footer>
  );
}

export function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
