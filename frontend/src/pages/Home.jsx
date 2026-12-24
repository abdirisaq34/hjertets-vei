import { Link } from "react-router-dom";
import { Heart, Sparkles, Layers, HeartCrack, Leaf, ArrowRight, Compass } from "lucide-react";
import { IMG } from "../data/images";
import { useContent, useI18n } from "../i18n";
import { ModuleCard, BookRow } from "../components/Cards";
import { QuranBlock } from "../components/Blocks";
import { Divider, Emblem } from "../components/Ornaments";

const AREAS = [
  { i: Heart, k: "a1", to: "/moduler/hjertet/hjertets-betydning" },
  { i: Sparkles, k: "a2", to: "/moduler/hjertet/hva-er-tazkiyah" },
  { i: Layers, k: "a3", to: "/moduler/hjertet/hva-er-nafs" },
  { i: HeartCrack, k: "a4", to: "/moduler" },
  { i: Leaf, k: "a5", to: "/studieprogram" },
];

function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden border-b border-gold/40" data-testid="home-hero">
      <div className="absolute inset-0 tone"><img src={IMG.hero} alt={t("home.heroAlt")} /></div>
      <div className="absolute inset-0 bg-gradient-to-r from-forest via-forest/85 to-forest/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-forest via-transparent to-transparent" />
      <div className="relative max-w-[1500px] mx-auto px-5 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-[1.1fr_.9fr] gap-10 items-center">
        <div className="max-w-2xl">
          <p className="eyebrow reveal">{t("home.eyebrow")}</p>
          <h1 className="font-display text-ivory text-5xl sm:text-6xl lg:text-7xl font-semibold mt-4 leading-[1.02] reveal text-shadow" style={{ animationDelay: ".1s" }}>
            <span className="block text-champ tracking-[.08em] text-3xl sm:text-4xl mb-2">{t("home.brandCaps")}</span>
            <span className="italic">Tazkiyah al-Nafs</span>
          </h1>
          <p className="font-display italic text-2xl text-champ mt-4 reveal" style={{ animationDelay: ".2s" }}>{t("home.tagline")}</p>
          <p className="text-ivory/85 mt-5 text-[1.08rem] leading-relaxed reveal" style={{ animationDelay: ".3s" }}>{t("home.lead")}</p>
          <div className="flex flex-wrap gap-3 mt-8 reveal" style={{ animationDelay: ".4s" }}>
            <Link to="/moduler/hjertet/hjertets-betydning" className="btn btn-gold" data-testid="hero-start-button"><Compass size={18} /> {t("home.start")}</Link>
            <Link to="/studieprogram" className="btn btn-ghost" data-testid="hero-program-button">{t("home.explore")} <ArrowRight size={18} /></Link>
          </div>
        </div>
        <div className="hidden lg:flex justify-center reveal" style={{ animationDelay: ".3s" }}>
          <div className="arch border border-gold/70 bg-forest/40 backdrop-blur-sm px-12 pt-16 pb-10 text-center shadow-[0_0_80px_rgba(201,164,92,.25)]">
            <Emblem className="w-16 h-16 mx-auto text-champ" />
            <p className="ar text-7xl text-champ leading-[1.6] mt-4 glow">تَزْكِيَةُ النَّفْسِ</p>
            <Divider className="my-4" />
            <p className="eyebrow">{t("home.archCaption")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useI18n();
  const { MODULES, BOOK_LIST } = useContent();
  return (
    <div>
      <Hero />
      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 -mt-10 relative z-10">
        <div className="card-parch grid sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-gold/30 p-2" data-testid="home-areas">
          {AREAS.map((a, i) => (
            <Link key={a.k} to={a.to} className="p-5 text-center hover:bg-white/60 rounded-xl transition-colors reveal" style={{ animationDelay: `${i * 80}ms` }} data-testid={`area-${i}`}>
              <a.i className="mx-auto text-gold" size={30} strokeWidth={1.4} />
              <div className="font-display text-xl font-semibold text-em mt-2">{t(`home.${a.k}`)}</div>
              <div className="text-sm text-rich/80">{t(`home.${a.k}_d`)}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 py-16 grid lg:grid-cols-2 gap-10 items-center">
        <div className="text-ivory/90 space-y-4 text-[1.08rem] leading-relaxed">
          <p className="eyebrow">{t("home.whyEyebrow")}</p>
          <h2 className="font-display text-4xl sm:text-5xl text-champ leading-tight">{t("home.whyTitle")}</h2>
          <p>{t("home.why1")}</p>
          <p>{t("home.why2")}</p>
          <p>{t("home.why3")}</p>
        </div>
        <QuranBlock k="q91_9_10" />
      </section>

      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 pb-6" data-testid="home-modules">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div><p className="eyebrow">{t("home.pathEyebrow")}</p><h2 className="font-display text-4xl text-champ">{t("home.elevenModules")}</h2></div>
          <Link to="/moduler" className="btn btn-ghost" data-testid="home-all-modules-link">{t("home.allModules")} <ArrowRight size={18} /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {MODULES.map((m, i) => <ModuleCard key={m.slug} m={m} i={i} />)}
        </div>
      </section>

      <section className="max-w-[1500px] mx-auto px-4 lg:px-8 py-16">
        <div className="card-parch grid lg:grid-cols-[1fr_1.2fr] overflow-hidden" data-testid="home-sources">
          <div className="tone min-h-[260px]"><img src={IMG.library} alt={t("home.libraryAlt")} loading="lazy" /></div>
          <div className="p-6 sm:p-10">
            <p className="eyebrow">{t("home.srcEyebrow")}</p>
            <h2 className="font-display text-4xl text-em mt-1">{t("home.srcTitle")}</h2>
            <p className="mt-3 text-[1.05rem] leading-relaxed">{t("home.srcText")}</p>
            <div className="grid sm:grid-cols-2 gap-3 mt-6">{BOOK_LIST.map((b) => <BookRow key={b.key} b={b} />)}</div>
            <Link to="/ressursbank" className="btn btn-em mt-6" data-testid="home-resources-link">{t("common.toResources")} <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
