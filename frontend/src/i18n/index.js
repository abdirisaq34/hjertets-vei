// Offentlig grensesnitt for språkstøtten.
import { useSyncExternalStore, useMemo } from "react";
import { getLang, setLang, subscribe, t, tl, fmtDate, fmtNum, fmtMean1, listJoin, format, langInfo, LANGS } from "./core";
import { getContent } from "./content";

export { LANGS, getLang, setLang, t, tl, fmtDate, fmtNum, fmtMean1, listJoin, format, langInfo } from "./core";
export { getContent } from "./content";

export function useLang() {
  return useSyncExternalStore(subscribe, getLang, getLang);
}

// Grensesnittekster og formatering bundet til valgt språk. Komponenter som bruker
// denne kroken, tegnes på nytt ved språkbytte; ingen data eller tilstand nullstilles.
export function useI18n() {
  const lang = useLang();
  return useMemo(() => ({
    lang, setLang, LANGS, info: langInfo(lang),
    t: (k, v) => t(k, v, lang),
    tl: (k) => tl(k, lang),
    fmtDate: (d, o) => fmtDate(d, o, lang),
    fmtNum: (n, o) => fmtNum(n, o, lang),
    fmtMean: (m) => fmtMean1(m, lang),
    list: (items) => listJoin(items, lang),
    format: (s, v) => format(s, v, lang),
  }), [lang]);
}

// Undervisningsinnholdet (moduler, leksjoner, quizer, kilder, bøker) på valgt språk.
export function useContent() {
  return getContent(useLang());
}

// Innhold på gjeldende språk utenfor hooks (komponenten må selv abonnere via useI18n/useLang).
export const contentNow = () => getContent(getLang());
export const getModuleNow = (slug) => getContent(getLang()).getModule(slug);
