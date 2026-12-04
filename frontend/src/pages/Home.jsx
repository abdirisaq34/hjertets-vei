import { Link } from "react-router-dom";
import { Heart, Sparkles, Layers, HeartCrack, Leaf, ArrowRight, Compass } from "lucide-react";
import { MODULES } from "../data";
import { IMG } from "../data/images";
import { BOOK_LIST } from "../data/books";
import { ModuleCard, BookRow } from "../components/Cards";
import { QuranBlock } from "../components/Blocks";
import { Divider, Emblem } from "../components/Ornaments";

const AREAS = [
  { i: Heart, t: "Hjertet i islam", d: "Al-Qalb – troens og intensjonens sentrum", to: "/moduler/hjertet/hjertets-betydning" },
  { i: Sparkles, t: "Renselsen av sjelen", d: "Hva tazkiyah al-nafs innebærer", to: "/moduler/hjertet/hva-er-tazkiyah" },
  { i: Layers, t: "De tre tilstandene til nafs", d: "Ammarah, Lawwamah og Mutma'innah", to: "/moduler/hjertet/hva-er-nafs" },
  { i: HeartCrack, t: "De ti hjertesykdommene", d: "Årsaker, kjennetegn og konsekvenser", to: "/moduler" },
  { i: Leaf, t: "Praktiske behandlingsmetoder", d: "Tre kurer for hver hjertesykdom", to: "/studieprogram" },
];

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-gold/40" data-testid="home-hero">
      <div className="absolute inset-0 tone"><img src={IMG.hero} alt="Moské i solnedgang" /></div>
      <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/85 to-forest/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest via-transparent to-transparent" />
      <div className="relative max-w-[1500px] mx-auto px-5 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-[1.1fr_.9fr] gap-10 items-center">
        <div className="max-w-2xl">
          <p className="eyebrow reveal">Tazkiyah al-Nafs – Renselsen av hjertet og sjelen</p>
          <h1 className="font-display text-ivory text-5xl sm:text-6xl lg:text-7xl font-semibold mt-4 leading-[1.02] reveal text-shadow" style={{ animationDelay: ".1s" }}>
            <span className="block text-champ tracking-[.08em] text-3xl sm:text-4xl mb-2">DAWAH TEAMETS HJERTEAKADEMI</span>
            <span className="italic">Tazkiyah al-Nafs</span>
          </h1>
          <p className="font-display italic text-2xl text-champ mt-4 reveal" style={{ animationDelay: ".2s" }}>En kunnskapsreise mot et renere hjerte.</p>
          <p className="text-ivory/85 mt-5 text-[1.08rem] leading-relaxed reveal" style={{ animationDelay: ".3s" }}>Et strukturert akademi om renselsen av hjertet og sjelen – basert på Koranen, Sunnah og de klassiske lærdes verk. Elleve moduler fører deg fra hjertets betydning i islam, gjennom de tre tilstandene til nafs, til ti hjertesykdommer og deres behandling.</p>
          <div className="flex flex-wrap gap-3 mt-8 reveal" style={{ animationDelay: ".4s" }}>
            <Link to="/moduler/hjertet/hjertets-betydning" className="btn btn-gold" data-testid="hero-start-button"><Compass size={18} /> Start læringsreisen</Link>
            <Link to="/studieprogram" className="btn btn-ghost" data-testid="hero-program-button">Utforsk studieprogrammet <ArrowRight size={18} /></Link>
          </div>
        </div>
        <div className="hidden lg:flex justify-center reveal" style={{ animationDelay: ".3s" }}>
          <div className="arch border border-gold/70 bg-forest/40 backdrop-blur-sm px-12 pt-16 pb-10 text-center shadow-[0_0_80px_rgba(201,164,92,.25)]">
            <Emblem className="w-16 h-16 mx-auto text-champ" />
            <p className="ar text-7xl text-champ leading-[1.6] mt-4 glow">تَزْكِيَةُ النَّفْسِ</p>
            <Divider className="my-4" />
            <p className="eyebrow">Renselsen av hjertet og sjelen</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div>
      <Hero />
      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 -mt-10 relative z-10">
        <div className="card-parch grid sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-gold/30 p-2" data-testid="home-areas">
          {AREAS.map((a, i) => (
            <Link key={a.t} to={a.to} className="p-5 text-center hover:bg-white/60 rounded-xl transition-colors reveal" style={{ animationDelay: `${i * 80}ms` }} data-testid={`area-${i}`}>
              <a.i className="mx-auto text-gold" size={30} strokeWidth={1.4} />
              <div className="font-display text-xl font-semibold text-em mt-2">{a.t}</div>
              <div className="text-sm text-rich/80">{a.d}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 py-16 grid lg:grid-cols-2 gap-10 items-center">
        <div className="text-ivory/90 space-y-4 text-[1.08rem] leading-relaxed">
          <p className="eyebrow">Hvorfor hjertet?</p>
          <h2 className="font-display text-4xl sm:text-5xl text-champ leading-tight">Det indre sentrum som former alt det ytre</h2>
          <p>I islam er hjertet langt mer enn et organ. Det er stedet der troen slår rot, der intensjonene formes og der mennesket møter sin Herre i oppriktighet. Profeten ﷺ lærte at når hjertet er sunt, blir hele mennesket sunt – og når det er fordervet, sprer forderven seg til ord og handlinger.</p>
          <p>Mennesket trenger å rense sjelen fordi det bærer både en tilbøyelighet til det gode og en dragning mot det skadelige. Arroganse, misunnelse, et ønske om å bli sett og en sløv uoppmerksomhet kan sakte legge seg over hjertet uten at vi merker det. Tazkiyah al-nafs er den livslange prosessen der vi fjerner dette og gir rom for oppriktighet, ydmykhet og god karakter.</p>
          <p>Kunnskap er første steg. Den som forstår hva som skader hjertet og hva som helbreder det, kan gjenkjenne egne mønstre med ærlighet og barmhjertighet – og ta konkrete steg mot forbedring. Hjerteakademiet er bygget for å gjøre denne kunnskapen tilgjengelig, grundig og praktisk.</p>
        </div>
        <QuranBlock k="q91_9_10" />
      </section>

      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 pb-6" data-testid="home-modules">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div><p className="eyebrow">Læringsløp</p><h2 className="font-display text-4xl text-champ">Elleve moduler</h2></div>
          <Link to="/moduler" className="btn btn-ghost" data-testid="home-all-modules-link">Se alle moduler <ArrowRight size={18} /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {MODULES.map((m, i) => <ModuleCard key={m.slug} m={m} i={i} />)}
        </div>
      </section>

      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 py-16">
        <div className="card-parch grid lg:grid-cols-[1fr_1.2fr] overflow-hidden" data-testid="home-sources">
          <div className="tone min-h-[260px]"><img src={IMG.library} alt="Klassiske bøker ved lyset fra en lykt" loading="lazy" /></div>
          <div className="p-6 sm:p-10">
            <p className="eyebrow">Klassisk kildegrunnlag</p>
            <h2 className="font-display text-4xl text-em mt-1">Forankret i de lærdes verk</h2>
            <p className="mt-3 text-[1.05rem] leading-relaxed">Undervisningen bygger på Koranen og autentiske hadither, og henter struktur og innsikt fra den klassiske tradisjonen etter Imam Ibn Qudamah al-Maqdisi. Fire engelske bokutgaver utgjør akademiets bibliotek.</p>
            <div className="grid sm:grid-cols-2 gap-3 mt-6">{BOOK_LIST.map((b) => <BookRow key={b.key} b={b} />)}</div>
            <Link to="/ressursbank" className="btn btn-em mt-6" data-testid="home-resources-link">Gå til ressursbanken <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
