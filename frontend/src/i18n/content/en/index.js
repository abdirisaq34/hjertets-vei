// Oversatt undervisningsinnhold (en). Hver fil speiler den norske originalen
// (se i18n/content.js, NB_SOURCE). Bare tekst; ID-er hentes alltid fra originalen.
import { META } from "./meta";
import { STRUCTURE } from "./structure";
import { MODULE01 } from "./module01";
import { DISEASES } from "./diseases/index";
import { QURAN, HADITH } from "./sources";
import { BOOKS } from "./books";

export const CONTENT_EN = { meta: META, structure: STRUCTURE, module01: MODULE01, diseases: DISEASES, quran: QURAN, hadith: HADITH, books: BOOKS };
