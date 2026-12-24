import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { LEVELS } from "../data/analysis";
import { useI18n, useContent } from "../i18n";
import { levelShort, levelFull } from "../i18n/analysis";

// Nivånavn på valgt språk (komponenten som bruker den, abonnerer på språket via useI18n).
export const levelName = (li) => levelShort(li);
export const levelColor = (li) => (li >= 0 ? LEVELS[li][2] : "#b9ae97");
export const levelInk = (li) => (li >= 0 ? LEVELS[li][3] : "#7a705c");

const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const f = (n) => n.toFixed(1);

// Radardiagram: ti akser (én per hjertesykdom), skala 1–5 fra sentrum og ut.
export function RadarChart({ results, className = "" }) {
  const { t, fmtMean } = useI18n();
  const { getModule } = useContent();
  const R = 160, n = results.length;
  const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const ring = (k) => results.map((_, i) => polar((k / 5) * R, ang(i)).map(f).join(",")).join(" ");
  const pts = results.map((r, i) => polar(((r.mean || 0) / 5) * R, ang(i)));
  return (
    <figure className={className} data-testid="radar-chart">
      <svg viewBox="-300 -212 600 428" className="w-full h-auto" role="img" aria-label={t("viz.radarAria")}>
        {[1, 2, 3, 4, 5].map((k) => <polygon key={k} points={ring(k)} fill={k === 5 ? "#fbf5e6" : "none"} stroke="#C9A45C" strokeOpacity={k === 5 ? 0.7 : 0.35} />)}
        {results.map((_, i) => { const [x, y] = polar(R, ang(i)); return <line key={i} x1="0" y1="0" x2={f(x)} y2={f(y)} stroke="#C9A45C" strokeOpacity=".35" />; })}
        <polygon points={pts.map((p) => p.map(f).join(",")).join(" ")} fill="#2f7a5a" fillOpacity=".38" stroke="#104536" strokeWidth="2.2" strokeLinejoin="round" />
        {results.map((r, i) => {
          const m = getModule(r.cat), [x, y] = pts[i], a = ang(i), [lx, ly] = polar(R + 24, a);
          const anchor = Math.abs(Math.cos(a)) < 0.25 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
          return (
            <g key={r.cat}>
              <title>{`${m.name}: ${fmtMean(r.mean)} – ${levelName(r.li)}`}</title>
              <circle cx={f(x)} cy={f(y)} r="5" fill="#104536" stroke="#fbf5e6" strokeWidth="2" />
              <text x={f(lx)} y={f(ly)} textAnchor={anchor} dominantBaseline="middle" fill="#062C24" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="19" fontWeight="700">{m.name}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

// Resultattabell: alle ti sortert fra høyest til lavest gjennomsnitt.
export function ResultTable({ results }) {
  const { t, fmtMean } = useI18n();
  const { getModule } = useContent();
  const sorted = [...results].sort((a, b) => (b.mean || 0) - (a.mean || 0));
  return (
    <div data-testid="result-table">
      <div className="grid grid-cols-[minmax(0,1fr)_56px_84px] sm:grid-cols-[minmax(0,1.5fr)_70px_86px_minmax(0,1fr)] gap-x-3 text-xs text-rich border-b border-gold/40 pb-1.5 mb-1">
        <span className="pl-6">{t("viz.colDisease")}</span><span className="text-right sm:text-center">{t("viz.colMean")}</span><span>{t("viz.colLevel")}</span><span className="hidden sm:block" />
      </div>
      <ol>
        {sorted.map((r) => {
          const m = getModule(r.cat);
          const w = r.mean ? Math.max(6, ((r.mean - 1) / 4) * 100) : 0;
          return (
            <li key={r.cat} className="grid grid-cols-[minmax(0,1fr)_56px_84px] sm:grid-cols-[minmax(0,1.5fr)_70px_86px_minmax(0,1fr)] gap-x-3 items-center py-[7px] border-b border-gold/20 last:border-0 print-avoid" data-testid={`result-row-${r.cat}`}>
              <Link to={`/moduler/${r.cat}`} className="flex items-center gap-2 min-w-0 hover:text-gold">
                <Heart size={15} className="text-gold shrink-0" />
                <span className="truncate"><b className="font-semibold text-em">{m.name}</b><span className="text-xs text-rich/80"> – {m.short}</span></span>
              </Link>
              <span className="text-right sm:text-center font-semibold text-em tabular-nums">{fmtMean(r.mean)}</span>
              <span className="text-sm font-semibold" style={{ color: levelInk(r.li) }}>{levelName(r.li)}</span>
              <span className="col-span-3 sm:col-span-1 h-2.5 rounded-full bg-gold/15 overflow-hidden mt-1 sm:mt-0" aria-hidden="true">
                <span className="block h-full rounded-full" style={{ width: `${w}%`, background: `linear-gradient(90deg, ${levelColor(r.li)}cc, ${levelColor(r.li)})` }} />
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-rich/80 mt-3">{t("viz.meanNote")}</p>
    </div>
  );
}

export function PriorityList({ an, onMore }) {
  const { t, fmtMean } = useI18n();
  const { getModule } = useContent();
  return (
    <div data-testid="priority-list">
      <ol className="space-y-3">
        {an.priorities.map((c, k) => {
          const r = an.results.find((x) => x.cat === c), m = getModule(c);
          return (
            <li key={c} className="flex items-center gap-3 rounded-xl border border-gold/50 bg-white/60 px-3 py-2.5 print-avoid">
              <span className="w-10 h-10 shrink-0 rounded-full grid place-items-center font-display text-xl font-bold text-em bg-[radial-gradient(circle,#F2D897,#C9A45C)] border border-[#a9843f]">{k + 1}</span>
              <div className="min-w-0">
                <div className="font-display text-xl font-semibold text-em leading-tight">{m.name} <span className="text-base text-rich">({fmtMean(r.mean)})</span></div>
                <div className="text-xs" style={{ color: levelInk(r.li) }}>{levelFull(r.li)}</div>
              </div>
            </li>
          );
        })}
      </ol>
      {onMore && <button onClick={onMore} className="btn btn-em w-full mt-4 no-print" data-testid="report-more">{t("viz.more")} <ArrowRight size={18} className="rotate-90" /></button>}
    </div>
  );
}

export function LevelMeter({ li }) {
  return (
    <div className="flex gap-1 w-full" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((k) => <span key={k} className="h-2.5 flex-1 rounded-full" style={{ background: k <= li ? levelColor(li) : "rgba(201,164,92,.18)" }} />)}
    </div>
  );
}

export function ModuleLink({ cat, children }) {
  const { t } = useI18n();
  const { getModule } = useContent();
  return <Link to={`/moduler/${cat}`} className="inline-flex items-center gap-1 text-rich underline decoration-gold/60 underline-offset-2 hover:text-gold">{children || t("viz.moduleLink", { name: getModule(cat).name })} <ArrowRight size={14} /></Link>;
}

// Gyllent hjerte (illustrasjon på introduksjonssiden).
export function GoldenHeart({ className = "" }) {
  return (
    <svg viewBox="0 0 320 300" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="gh-glow" cx="50%" cy="48%" r="55%"><stop offset="0" stopColor="#F2D897" stopOpacity=".55" /><stop offset=".6" stopColor="#C9A45C" stopOpacity=".12" /><stop offset="1" stopColor="#C9A45C" stopOpacity="0" /></radialGradient>
        <linearGradient id="gh-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6E2A6" /><stop offset=".45" stopColor="#D9B467" /><stop offset="1" stopColor="#7A5420" /></linearGradient>
        <linearGradient id="gh-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2f1d" /><stop offset="1" stopColor="#120e08" /></linearGradient>
      </defs>
      <circle cx="160" cy="135" r="150" fill="url(#gh-glow)" />
      <path d="M40 300 C60 240 110 228 160 232 C215 236 262 246 285 300 Z" fill="url(#gh-rock)" stroke="#C9A45C" strokeOpacity=".35" />
      <path d="M160 232 C112 196 66 162 66 112 C66 80 90 58 118 58 C138 58 152 70 160 86 C168 70 182 58 202 58 C230 58 254 80 254 112 C254 162 208 196 160 232 Z" fill="url(#gh-fill)" stroke="#FBEBC0" strokeWidth="2" />
      <path d="M160 214 C122 186 86 158 86 116 C86 92 103 76 122 76 C140 76 152 88 160 104 C168 88 180 76 198 76 C217 76 234 92 234 116 C234 158 198 186 160 214 Z" fill="none" stroke="#7A5420" strokeOpacity=".55" strokeWidth="1.5" />
      <g fill="none" stroke="#FFF6D8" strokeOpacity=".7" strokeWidth="1.2">
        <path d="M160 104 L160 200" /><path d="M160 130 L128 108" /><path d="M160 130 L192 108" /><path d="M160 160 L120 138" /><path d="M160 160 L200 138" />
      </g>
      <path d="M100 96 C108 80 124 74 136 78" stroke="#FFF9E6" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".6" />
      {[[52, 70], [276, 92], [240, 30], [84, 26], [292, 170], [30, 160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 2 : 3} fill="#F2D897" opacity=".75" />)}
    </svg>
  );
}
