import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { useI18n } from "../i18n";

// Språkvelger i toppmenyen. Bytter bare visningsspråket: brukeren blir på samme side,
// og pågående quiz, hjerteanalyse, Muhāsabah-utkast og lagrede data berøres ikke.
export function LanguageSwitcher({ variant = "header" }) {
  const { lang, setLang, LANGS, info, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, [open]);

  if (variant === "list") {
    return (
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("lang.choose")} data-testid="lang-list">
        {LANGS.map((l) => (
          <button key={l.code} type="button" lang={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border ${lang === l.code ? "bg-gold/20 border-gold text-champ" : "border-gold/40 text-ivory"}`} data-testid={`lang-mobile-${l.code}`}>
            <span aria-hidden="true">{l.flag}</span>{l.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen(!open)} className="iconbtn !w-auto px-2.5 sm:px-3 gap-1.5 flex items-center" aria-haspopup="menu" aria-expanded={open}
        aria-label={t("lang.current", { lang: info.label })} title={t("lang.choose")} data-testid="lang-switcher">
        <span aria-hidden="true" className="text-base leading-none">{info.flag}</span>
        <span className="hidden md:inline text-sm">{info.label}</span>
        <Languages size={15} className="md:hidden" aria-hidden="true" />
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" aria-label={t("lang.choose")} className="absolute right-0 mt-2 w-48 rounded-xl border border-gold/50 bg-forest shadow-2xl overflow-hidden z-50" data-testid="lang-menu">
          {LANGS.map((l) => (
            <button key={l.code} type="button" role="menuitemradio" aria-checked={lang === l.code} lang={l.code}
              onClick={() => { setLang(l.code); setOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-2.5 text-left text-ivory hover:bg-gold/15" data-testid={`lang-${l.code}`}>
              <span aria-hidden="true" className="text-lg">{l.flag}</span>
              <span className="flex-1">{l.label}</span>
              {lang === l.code && <Check size={16} className="text-champ" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
