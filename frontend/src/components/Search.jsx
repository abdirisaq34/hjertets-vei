import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, ArrowRight } from "lucide-react";
import { searchAll } from "../data";

export function SearchOverlay({ onClose }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const res = useMemo(() => searchAll(q), [q]);
  useEffect(() => {
    const f = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);
  const go = (to) => { onClose(); nav(to); };
  return (
    <div className="fixed inset-0 z-50 bg-forest/80 backdrop-blur-md p-4 pt-20 sm:pt-28" onClick={onClose} data-testid="search-overlay">
      <div className="card-parch max-w-2xl mx-auto p-5 reveal" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-gold/40 pb-3">
          <Search className="text-rich" size={20} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Søk i moduler, temaer og leksjoner …" className="flex-1 bg-transparent outline-none text-lg font-display placeholder:text-rich/50" data-testid="search-input" />
          <button onClick={onClose} aria-label="Lukk søk" className="text-rich" data-testid="search-close-button"><X size={20} /></button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto mt-3 space-y-2" data-testid="search-results">
          {q && !res.length && <p className="text-rich/70 py-6 text-center">Ingen treff for «{q}». Prøv et annet ord, for eksempel «ikhlas», «misunnelse» eller «nafs».</p>}
          {!q && <p className="text-rich/70 py-4 text-sm">Skriv et ord for å søke i alle elleve moduler og deres undervisningsdeler.</p>}
          {res.map((r, i) => (
            <button key={r.to} onClick={() => go(r.to)} className="w-full text-left panel p-3 hover:bg-white transition-colors flex gap-3 items-start" data-testid={`search-result-${i}`}>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-gold uppercase tracking-wider">{r.sub}</div>
                <div className="font-display text-lg font-semibold text-em">{r.title}</div>
                <div className="text-sm text-ink/70 line-clamp-2">{r.snip}</div>
              </div>
              <ArrowRight size={18} className="text-gold mt-2 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
