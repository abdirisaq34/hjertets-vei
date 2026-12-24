import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowDown, Heart, RefreshCw } from "lucide-react";
import { EDGES, isLinked } from "../data";
import { useI18n, useContent } from "../i18n";

const ORDER = ["riya", "sumah", "ujb", "kibr", "hasad", "hiqd", "dhann", "bukhl", "jah", "ghaflah"];
const Frame = ({ title, caption, children, testid }) => (
  <div className="rounded-2xl border border-gold/60 bg-gradient-to-b from-[#fffaf0] to-[#f1e4c8] p-4 sm:p-6" data-testid={testid}>
    {title && <h4 className="font-display text-2xl font-semibold text-em text-center">{title}</h4>}
    {caption && <p className="text-center text-sm text-rich/80 mt-1 mb-4 max-w-xl mx-auto">{caption}</p>}
    {children}
  </div>
);

export function ConnectionDiagram({ focus, compact }) {
  const nav = useNavigate();
  const [hover, setHover] = useState(null);
  const { t } = useI18n();
  const { getModule } = useContent();
  const active = hover || focus;
  const pos = Object.fromEntries(ORDER.map((s, i) => {
    const a = (i / ORDER.length) * 2 * Math.PI - Math.PI / 2;
    return [s, { x: 50 + 39 * Math.cos(a), y: 50 + 39 * Math.sin(a) }];
  }));
  return (
    <div className={`relative aspect-square w-full mx-auto ${compact ? "max-w-[330px]" : "max-w-[560px]"}`} data-testid="connection-diagram">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <circle cx="50" cy="50" r="39" fill="none" stroke="#C9A45C" strokeOpacity=".3" strokeWidth=".3" strokeDasharray="1 1" />
        {ORDER.map((s) => <line key={s} x1="50" y1="50" x2={pos[s].x} y2={pos[s].y} stroke="#104536" strokeOpacity=".12" strokeWidth=".3" />)}
        {EDGES.map(([a, b]) => {
          const on = active && (a === active || b === active);
          return <line key={a + b} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke="#C9A45C" strokeOpacity={on ? 0.95 : active ? 0.08 : 0.3} strokeWidth={on ? 0.7 : 0.3} style={{ transition: "stroke-opacity .3s" }} />;
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[26%] aspect-square rounded-full grid place-items-center text-center bg-[radial-gradient(circle,#F2D897,#B8913F)] border-2 border-[#8a6a2c] shadow-[0_0_40px_rgba(232,199,127,.55)]">
        <div><Heart className="mx-auto text-em" size={compact ? 16 : 24} /><span className={`font-display font-bold text-em ${compact ? "text-sm" : "text-xl"}`}>{t("diagrams.heart")}</span></div>
      </div>
      {ORDER.map((s) => {
        const m = getModule(s);
        const cls = s === active ? "node-focus" : active && isLinked(active, s) ? "node-linked" : "";
        return (
          <button key={s} style={{ left: `${pos[s].x}%`, top: `${pos[s].y}%` }} className={`node ${cls}`} onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(s)} onBlur={() => setHover(null)} onClick={() => nav(`/moduler/${s}`)} data-testid={`diagram-node-${s}`} title={t("diagrams.goToModule", { name: m.name })}>
            <span className={`block font-display font-semibold ${compact ? "text-[11px]" : "text-[12px] sm:text-[15px]"}`}>{m.name}</span>
            {!compact && <span className="hidden sm:block text-[10px] opacity-80">{m.short}</span>}
          </button>
        );
      })}
    </div>
  );
}

const STATES = [
  { k: "ammarah", ar: "النَّفْسُ الْأَمَّارَةُ بِالسُّوءِ", no: "Nafs al-Ammarah", to: "nafs-al-ammarah", cls: "from-[#3b2a1c] to-[#1f150d]" },
  { k: "lawwamah", ar: "النَّفْسُ اللَّوَّامَةُ", no: "Nafs al-Lawwamah", to: "nafs-al-lawwamah", cls: "from-[#6b5222] to-[#3d2e12]" },
  { k: "mutmainnah", ar: "النَّفْسُ الْمُطْمَئِنَّةُ", no: "Nafs al-Mutma'innah", to: "nafs-al-mutmainnah", cls: "from-[#145541] to-[#062C24]" },
];

function NafsDiagram() {
  const { t } = useI18n();
  return (
    <Frame title={t("diagrams.nafsTitle")} caption={t("diagrams.nafsCaption")} testid="nafs-diagram">
      <div className="grid md:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-3">
        {STATES.map((s, i) => (
          <div key={s.k} className="contents">
            {i > 0 && <div className="grid place-items-center text-gold"><RefreshCw size={22} className="md:rotate-0 rotate-90" /></div>}
            <Link to={`/moduler/hjertet/${s.to}`} className={`arch bg-gradient-to-b ${s.cls} text-ivory p-5 pt-8 text-center border border-gold/60 hover:-translate-y-1 transition-transform`} data-testid={`nafs-state-${s.k}`}>
              <p className="ar text-xl text-champ leading-loose">{s.ar}</p>
              <p className="font-display text-xl font-semibold mt-1">{s.no}</p>
              <p className="text-sm opacity-85">{t(`diagrams.nafs_${s.k}`)}</p>
              <p className="text-xs text-champ mt-2">{t(`diagrams.nafs_${s.k}_ref`)}</p>
            </Link>
          </div>
        ))}
      </div>
      <p className="text-center text-sm mt-4 text-rich">{t("diagrams.nafsFoot")}</p>
    </Frame>
  );
}

const Pill = ({ t, s, dark }) => (
  <div className={`rounded-xl px-4 py-3 text-center border ${dark ? "bg-em text-ivory border-gold/60" : "bg-ivory border-gold/60"}`}>
    <div className={`font-display text-lg font-semibold ${dark ? "text-champ" : "text-em"}`}>{t}</div>
    <div className="text-xs opacity-80">{s}</div>
  </div>
);

function HeartModel() {
  const { t } = useI18n();
  const P = (k, dark) => <Pill t={t(`diagrams.hm_${k}`)} s={t(`diagrams.hm_${k}_s`)} dark={dark} />;
  return (
    <Frame title={t("diagrams.hmTitle")} caption={t("diagrams.hmCaption")} testid="heart-model-diagram">
      <div className="max-w-xl mx-auto grid gap-2">
        <div className="grid grid-cols-2 gap-3">{P("nafs")}{P("knowledge")}</div>
        <ArrowDown className="mx-auto text-gold" />
        {P("qalb", true)}
        <ArrowDown className="mx-auto text-gold" />
        {P("niyyah")}
        <ArrowDown className="mx-auto text-gold" />
        {P("deeds")}
        <ArrowDown className="mx-auto text-gold" />
        {P("habits")}
        <p className="flex items-center justify-center gap-2 text-sm text-rich mt-2"><RefreshCw size={16} className="text-gold" /> {t("diagrams.hmFoot")}</p>
      </div>
    </Frame>
  );
}

function HeartStates() {
  const { t, tl } = useI18n();
  const H = ({ fill, op }) => <Heart size={54} className="mx-auto" fill={fill} stroke="#C9A45C" strokeWidth={1.2} style={{ opacity: op }} />;
  const S = [
    { k: "salim", t: "Qalb Salim", ar: "قَلْبٌ سَلِيم", f: "#E8C77F", op: 1 },
    { k: "marid", t: "Qalb Marid", ar: "قَلْبٌ مَرِيض", f: "#8a6a2c", op: 0.9 },
    { k: "mayyit", t: "Qalb Mayyit", ar: "قَلْبٌ مَيِّت", f: "#2a2a24", op: 0.85 },
  ].map((x) => ({ ...x, s: t(`diagrams.hs_${x.k}`), l: tl(`diagrams.hs_${x.k}_l`) }));
  return (
    <Frame title={t("diagrams.hsTitle")} caption={t("diagrams.hsCaption")} testid="heart-states-diagram">
      <div className="grid md:grid-cols-3 gap-4">
        {S.map((x) => (
          <div key={x.t} className="arch bg-ivory border border-gold/60 p-5 pt-8 text-center">
            <H fill={x.f} op={x.op} />
            <p className="font-display text-xl font-semibold text-em mt-2">{x.t}</p>
            <p className="ar text-gold text-lg">{x.ar}</p>
            <p className="text-sm text-rich mb-3">{x.s}</p>
            <ul className="text-sm text-left space-y-1">{x.l.map((y) => <li key={y}>· {y}</li>)}</ul>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function Tazkiyah() {
  const { t } = useI18n();
  return (
    <Frame title={t("diagrams.tzTitle")} caption={t("diagrams.tzCaption")} testid="tazkiyah-diagram">
      <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
        <Pill t={t("diagrams.tzRemove")} s={t("diagrams.tzRemove_s")} />
        <div className="w-20 h-20 mx-auto rounded-full grid place-items-center bg-[radial-gradient(circle,#F2D897,#B8913F)] border border-[#8a6a2c]"><Heart className="text-em" /></div>
        <Pill t={t("diagrams.tzDevelop")} s={t("diagrams.tzDevelop_s")} dark />
      </div>
    </Frame>
  );
}

function Principles() {
  const { t, tl } = useI18n();
  const names = tl("diagrams.principles");
  const P = [["تَوْبَة", "Tawbah"], ["إِخْلَاص", "Ikhlas"], ["ذِكْر", "Dhikr"], ["عِبَادَة", "Ibadah"], ["عِلْم", "Ilm"], ["صَبْر", "Sabr"], ["شُكْر", "Shukr"], ["صُحْبَة", "Suhbah"], ["مُحَاسَبَة", "Muhasabah"]].map(([a, x], i) => [a, x, names[i]]);
  return (
    <Frame title={t("diagrams.prTitle")} testid="principles-diagram">
      <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto">
        {P.map(([a, t, n]) => (
          <div key={t} className="rounded-2xl bg-em text-ivory border border-gold/60 p-3 text-center">
            <p className="ar text-champ text-xl">{a}</p><p className="font-display font-semibold">{t}</p><p className="text-xs opacity-80">{n}</p>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function StagesDiagram({ stages }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col md:flex-row items-stretch gap-2" data-testid="stages-diagram">
      {stages.map((s, i) => (
        <div key={i} className="contents">
          {i > 0 && <div className="grid place-items-center text-gold"><ArrowRight className="rotate-90 md:rotate-0" /></div>}
          <div className={`flex-1 rounded-xl border border-gold/60 p-4 text-center ${i === stages.length - 1 ? "bg-em text-ivory" : "bg-ivory"}`}>
            <div className={`text-xs uppercase tracking-wider ${i === stages.length - 1 ? "text-champ" : "text-gold"}`}>{t("diagrams.step", { n: i + 1 })}</div>
            <div className={`font-display text-lg font-semibold ${i === stages.length - 1 ? "text-champ" : "text-em"}`}>{s.t}</div>
            <div className="text-sm opacity-85">{s.d}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CureMap({ mod }) {
  const { t } = useI18n();
  return (
    <Frame title={t("diagrams.cmTitle")} testid="cure-map-diagram">
      <div className="space-y-3">
        {mod.cures.map((c, i) => (
          <Link key={i} to={`/moduler/${mod.slug}/kur-${i + 1}`} className="grid md:grid-cols-[1fr_auto_1fr] gap-2 items-center group">
            <div className="rounded-xl bg-[#efe0c0] border border-gold/50 p-3 text-sm"><span className="text-xs uppercase tracking-wider text-gold block">{t("diagrams.root")}</span>{c.root}</div>
            <ArrowRight className="mx-auto text-gold rotate-90 md:rotate-0 group-hover:translate-x-1 transition-transform" />
            <div className="rounded-xl bg-em text-ivory border border-gold/50 p-3 text-sm"><span className="text-xs uppercase tracking-wider text-champ block">{t("diagrams.cure", { n: i + 1 })}</span>{c.t}</div>
          </Link>
        ))}
      </div>
    </Frame>
  );
}

export function Diagram({ k, mod }) {
  const { t } = useI18n();
  if (k === "nafs") return <NafsDiagram />;
  if (k === "heartModel") return <HeartModel />;
  if (k === "heartStates") return <HeartStates />;
  if (k === "tazkiyah") return <Tazkiyah />;
  if (k === "principles") return <Principles />;
  if (k === "cureMap") return <CureMap mod={mod} />;
  if (k === "stages") return <Frame title={t("diagrams.stagesTitle", { name: mod.name.toLowerCase() === "ujb" ? "ujb" : mod.name })} caption={t("diagrams.stagesCaption")}><StagesDiagram stages={mod.stages} /></Frame>;
  if (k === "network" || k === "links") return <Frame title={t("diagrams.linksTitle")} caption={t("diagrams.linksCaption")}><ConnectionDiagram focus={k === "links" ? mod.slug : null} /></Frame>;
  return null;
}
