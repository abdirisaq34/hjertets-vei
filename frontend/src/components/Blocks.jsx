import { Link } from "react-router-dom";
import { HelpCircle, ListChecks, Info, Landmark, Lightbulb, ArrowRight, ExternalLink } from "lucide-react";
import { collectRefs, label } from "../data";
import { useI18n, useContent } from "../i18n";
import { Rosette, Divider } from "./Ornaments";
import { Diagram } from "./Diagrams";

export function QuranBlock({ k }) {
  const { t, lang } = useI18n();
  const v = useContent().QURAN[k];
  if (!v) return null;
  return (
    <figure className="quran-box my-8" data-testid={`quran-${k}`}>
      <Rosette className="hidden sm:block absolute left-5 top-1/2 -translate-y-1/2 w-10 h-10 text-gold" />
      <Rosette className="hidden sm:block absolute right-5 top-1/2 -translate-y-1/2 w-10 h-10 text-gold" />
      <p className="ar text-[1.6rem] sm:text-3xl leading-[2.2] text-em text-center">{v.ar}</p>
      <Divider className="my-3 max-w-xs mx-auto" />
      {lang !== "nb" && <p className="text-center text-xs uppercase tracking-wider text-rich/70 mb-1">{t("blocks.meaningLabel")}</p>}
      <blockquote className="italic text-center text-[1.05rem] text-ink/90">«{v.no}»</blockquote>
      <figcaption className="text-center text-sm mt-2 text-rich font-medium">— {v.ref} —</figcaption>
    </figure>
  );
}

export function HadithBlock({ k }) {
  const { t } = useI18n();
  const v = useContent().HADITH[k];
  if (!v) return null;
  return (
    <figure className="my-8 rounded-2xl border border-gold/60 bg-[#f7eedb] overflow-hidden" data-testid={`hadith-${k}`}>
      <div className="flex items-center gap-2 px-5 py-2 bg-em text-champ text-sm tracking-wide"><Rosette className="w-4 h-4" /> {t("blocks.hadith")}</div>
      <div className="p-5 sm:p-6">
        {v.ar && <p className="ar text-2xl leading-[2.1] text-em mb-3">{v.ar}</p>}
        <blockquote className="italic text-ink/90">«{v.no}»</blockquote>
        <figcaption className="mt-3 text-sm text-rich space-y-0.5">
          <div><b>{t("blocks.narrator")}</b> {v.by}</div>
          <div><b>{t("blocks.source")}</b> {v.src}</div>
          <div><b>{t("blocks.grade")}</b> {v.grade}</div>
        </figcaption>
      </div>
    </figure>
  );
}

const Box = ({ icon: I, title, tone = "parch", children, testid }) => (
  <div className={`my-7 rounded-2xl p-5 sm:p-6 border ${tone === "em" ? "bg-em text-ivory border-gold/50" : "bg-white/50 border-gold/50"}`} data-testid={testid}>
    <div className={`flex items-center gap-2 font-display text-xl font-semibold mb-2 ${tone === "em" ? "text-champ" : "text-em"}`}><I size={20} className="text-gold" />{title}</div>
    {children}
  </div>
);

export function Reflection({ items }) {
  const { t } = useI18n();
  return (
    <Box icon={HelpCircle} title={t("blocks.reflection")} testid="reflection-box">
      <ol className="space-y-2">{items.map((x, i) => <li key={i} className="flex gap-3"><span className="num bg-champ/40 text-em border-gold">{i + 1}</span><span>{x}</span></li>)}</ol>
    </Box>
  );
}

function LinkBox({ lk }) {
  const m = useContent().getModule(lk.to);
  return (
    <Link to={`/moduler/${lk.to}`} className="block my-4 panel p-5 hover:bg-white transition-colors group" data-testid={`link-card-${lk.to}`}>
      <div className="flex items-center gap-2 font-display text-xl font-semibold text-em">{label(m)} <span className="ar text-gold text-lg">{m.ar}</span><ArrowRight size={18} className="ml-auto text-gold group-hover:translate-x-1 transition-transform" /></div>
      <p className="mt-1 text-[1rem] leading-relaxed">{lk.why}</p>
    </Link>
  );
}

export function SourceList({ mod }) {
  const { t } = useI18n();
  const { QURAN, HADITH, BOOKS, BOOK_LIST } = useContent();
  const { q, h } = collectRefs(mod);
  return (
    <div data-testid="source-list">
      <p>{t("blocks.sourcesIntro")}</p>
      <h3>{t("blocks.quranVerses")}</h3>
      <ul className="space-y-2 mb-6">{q.map((k) => <li key={k} className="panel px-4 py-2"><b>{QURAN[k].ref}</b> – <i>«{QURAN[k].no.slice(0, 110)}{QURAN[k].no.length > 110 ? " …" : ""}»</i></li>)}</ul>
      <h3>{t("blocks.hadiths")}</h3>
      <ul className="space-y-2 mb-6">{h.map((k) => <li key={k} className="panel px-4 py-2"><b>{HADITH[k].src}</b> · {HADITH[k].by} · {HADITH[k].grade}</li>)}</ul>
      <h3>{t("blocks.books")}</h3>
      <div className="space-y-3">
        {(mod.books || []).map((b) => (
          <a key={b.b} href={BOOKS[b.b].url} target="_blank" rel="noopener noreferrer" className="block panel p-4 hover:bg-white transition-colors" data-testid={`book-link-${b.b}`}>
            <div className="flex items-center gap-2 font-display text-xl font-semibold text-em">{BOOKS[b.b].title}<ExternalLink size={16} className="text-gold ml-auto" /></div>
            <div className="text-sm text-rich">{BOOKS[b.b].author}</div>
            <p className="text-[1rem] mt-1">{b.n}</p>
          </a>
        ))}
      </div>
      <Box icon={Info} title={t("blocks.sourceNoteTitle")} testid="source-note">
        <p>{t("blocks.sourceNote")}</p>
        <p className="mt-2 text-sm">{t("blocks.allBooks")} {BOOK_LIST.map((b, i) => <span key={b.key}>{i > 0 && " · "}<a href={b.url} target="_blank" rel="noopener noreferrer" className="underline text-rich">{b.title}</a></span>)}</p>
      </Box>
    </div>
  );
}

export function Blocks({ blocks, mod }) {
  const { t } = useI18n();
  return blocks.map((b, i) => {
    if (typeof b === "string") return b.startsWith("## ") ? <h3 key={i}>{b.slice(3)}</h3> : <p key={i}>{b}</p>;
    if (b.q) return <QuranBlock key={i} k={b.q} />;
    if (b.h) return <HadithBlock key={i} k={b.h} />;
    if (b.r) return <Reflection key={i} items={b.r} />;
    if (b.l) return <Box key={i} icon={ListChecks} title={b.t || t("blocks.keyPoints")} testid="list-box"><ul className="space-y-2">{b.l.map((x, j) => <li key={j} className="flex gap-3"><Rosette className="w-4 h-4 mt-2 text-gold shrink-0" /><span>{x}</span></li>)}</ul></Box>;
    if (b.n) return <Box key={i} icon={Info} title={t("blocks.note")} testid="note-box"><p>{b.n}</p></Box>;
    if (b.c) return <Box key={i} icon={Landmark} title={t("blocks.classical")} tone="em" testid="classical-box"><p>{b.c}</p></Box>;
    if (b.ex) return <Box key={i} icon={Lightbulb} title={t("blocks.example")} testid="example-box"><p>{b.ex}</p></Box>;
    if (b.d) return <div key={i} className="my-8 not-prose"><Diagram k={b.d} mod={mod} /></div>;
    if (b.lk) return <LinkBox key={i} lk={b.lk} />;
    if (b.src) return <SourceList key={i} mod={mod} />;
    return null;
  });
}
