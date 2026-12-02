import { Link } from "react-router-dom";
import { HelpCircle, ListChecks, Info, Landmark, Lightbulb, ArrowRight, ExternalLink } from "lucide-react";
import { QURAN, HADITH } from "../data/sources";
import { BOOKS, BOOK_LIST } from "../data/books";
import { getModule, collectRefs, label } from "../data";
import { Rosette, Divider } from "./Ornaments";
import { Diagram } from "./Diagrams";

export function QuranBlock({ k }) {
  const v = QURAN[k];
  if (!v) return null;
  return (
    <figure className="quran-box my-8" data-testid={`quran-${k}`}>
      <Rosette className="hidden sm:block absolute left-5 top-1/2 -translate-y-1/2 w-10 h-10 text-gold" />
      <Rosette className="hidden sm:block absolute right-5 top-1/2 -translate-y-1/2 w-10 h-10 text-gold" />
      <p className="ar text-[1.6rem] sm:text-3xl leading-[2.2] text-em text-center">{v.ar}</p>
      <Divider className="my-3 max-w-xs mx-auto" />
      <blockquote className="italic text-center text-[1.05rem] text-ink/90">«{v.no}»</blockquote>
      <figcaption className="text-center text-sm mt-2 text-rich font-medium">— {v.ref} —</figcaption>
    </figure>
  );
}

export function HadithBlock({ k }) {
  const v = HADITH[k];
  if (!v) return null;
  return (
    <figure className="my-8 rounded-2xl border border-gold/60 bg-[#f7eedb] overflow-hidden" data-testid={`hadith-${k}`}>
      <div className="flex items-center gap-2 px-5 py-2 bg-em text-champ text-sm tracking-wide"><Rosette className="w-4 h-4" /> Hadith</div>
      <div className="p-5 sm:p-6">
        {v.ar && <p className="ar text-2xl leading-[2.1] text-em mb-3">{v.ar}</p>}
        <blockquote className="italic text-ink/90">«{v.no}»</blockquote>
        <figcaption className="mt-3 text-sm text-rich space-y-0.5">
          <div><b>Rapportør:</b> {v.by}</div>
          <div><b>Kilde:</b> {v.src}</div>
          <div><b>Autentisitet:</b> {v.grade}</div>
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
  return (
    <Box icon={HelpCircle} title="Refleksjonsspørsmål" testid="reflection-box">
      <ol className="space-y-2">{items.map((x, i) => <li key={i} className="flex gap-3"><span className="num bg-champ/40 text-em border-gold">{i + 1}</span><span>{x}</span></li>)}</ol>
    </Box>
  );
}

function LinkBox({ lk }) {
  const m = getModule(lk.to);
  return (
    <Link to={`/moduler/${lk.to}`} className="block my-4 panel p-5 hover:bg-white transition-colors group" data-testid={`link-card-${lk.to}`}>
      <div className="flex items-center gap-2 font-display text-xl font-semibold text-em">{label(m)} <span className="ar text-gold text-lg">{m.ar}</span><ArrowRight size={18} className="ml-auto text-gold group-hover:translate-x-1 transition-transform" /></div>
      <p className="mt-1 text-[1rem] leading-relaxed">{lk.why}</p>
    </Link>
  );
}

export function SourceList({ mod }) {
  const { q, h } = collectRefs(mod);
  return (
    <div data-testid="source-list">
      <p>Denne oversikten samler kildene som brukes i modulen. Koranhenvisningene oppgir kapittel og vers, og hadithene oppgir rapportør, samling, nummer og autentisitetsgrad slik de er kjent fra standardutgavene. Nummereringen kan variere noe mellom ulike utgaver.</p>
      <h3>Koranvers</h3>
      <ul className="space-y-2 mb-6">{q.map((k) => <li key={k} className="panel px-4 py-2"><b>{QURAN[k].ref}</b> – <i>«{QURAN[k].no.slice(0, 110)}{QURAN[k].no.length > 110 ? " …" : ""}»</i></li>)}</ul>
      <h3>Hadither</h3>
      <ul className="space-y-2 mb-6">{h.map((k) => <li key={k} className="panel px-4 py-2"><b>{HADITH[k].src}</b> · {HADITH[k].by} · {HADITH[k].grade}</li>)}</ul>
      <h3>Klassiske bøker og videre lesning</h3>
      <div className="space-y-3">
        {(mod.books || []).map((b) => (
          <a key={b.b} href={BOOKS[b.b].url} target="_blank" rel="noopener noreferrer" className="block panel p-4 hover:bg-white transition-colors" data-testid={`book-link-${b.b}`}>
            <div className="flex items-center gap-2 font-display text-xl font-semibold text-em">{BOOKS[b.b].title}<ExternalLink size={16} className="text-gold ml-auto" /></div>
            <div className="text-sm text-rich">{BOOKS[b.b].author}</div>
            <p className="text-[1rem] mt-1">{b.n}</p>
          </a>
        ))}
      </div>
      <Box icon={Info} title="Om kildebruken" testid="source-note">
        <p>De fire PDF-utgavene lenkes direkte fra akademiets ressursbank. Under utviklingen var PDF-filene ikke tilgjengelige for automatisk gjennomgang, og det oppgis derfor ingen sidetall. Henvisninger til klassiske lærde gjelder hovedtrekk i den klassiske tradisjonen og bør kontrolleres mot de konkrete utgavene av en kvalifisert lærer før offisiell publisering.</p>
        <p className="mt-2 text-sm">Alle bøker: {BOOK_LIST.map((b, i) => <span key={b.key}>{i > 0 && " · "}<a href={b.url} target="_blank" rel="noopener noreferrer" className="underline text-rich">{b.title}</a></span>)}</p>
      </Box>
    </div>
  );
}

export function Blocks({ blocks, mod }) {
  return blocks.map((b, i) => {
    if (typeof b === "string") return b.startsWith("## ") ? <h3 key={i}>{b.slice(3)}</h3> : <p key={i}>{b}</p>;
    if (b.q) return <QuranBlock key={i} k={b.q} />;
    if (b.h) return <HadithBlock key={i} k={b.h} />;
    if (b.r) return <Reflection key={i} items={b.r} />;
    if (b.l) return <Box key={i} icon={ListChecks} title={b.t || "Hovedpunkter"} testid="list-box"><ul className="space-y-2">{b.l.map((x, j) => <li key={j} className="flex gap-3"><Rosette className="w-4 h-4 mt-2 text-gold shrink-0" /><span>{x}</span></li>)}</ul></Box>;
    if (b.n) return <Box key={i} icon={Info} title="Viktig presisering" testid="note-box"><p>{b.n}</p></Box>;
    if (b.c) return <Box key={i} icon={Landmark} title="Klassisk perspektiv" tone="em" testid="classical-box"><p>{b.c}</p></Box>;
    if (b.ex) return <Box key={i} icon={Lightbulb} title="Eksempel fra hverdagen" testid="example-box"><p>{b.ex}</p></Box>;
    if (b.d) return <div key={i} className="my-8 not-prose"><Diagram k={b.d} mod={mod} /></div>;
    if (b.lk) return <LinkBox key={i} lk={b.lk} />;
    if (b.src) return <SourceList key={i} mod={mod} />;
    return null;
  });
}
