// Enkle SVG-diagrammer i akademiets stil: utviklingsdiagram og radar for sammenligning.
import { useContent, useI18n } from "../i18n";
import { fmtMean1 as fmtMean, t as tr } from "../i18n/core";

const f = (n) => n.toFixed(1);
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
export const SERIES_COLORS = ["#104536", "#C9A45C", "#8a5a2c", "#2f7a5a", "#6b4fa0", "#a8322a"];

// Linjediagram over tid. series: [{ name, color, points: [{ x: isoDato, y }] }]
export function TimeChart({ series, yMin = 1, yMax = 5, yStep = 1, yFormat = (v) => fmtMean(v), height = 220, emptyText, testid = "time-chart" }) {
  const { t, fmtDate } = useI18n();
  const pts = series.flatMap((s) => s.points);
  if (!pts.length) return <p className="text-sm text-ink/70 py-6 text-center">{emptyText || t("charts.empty")}</p>;
  const W = 560, H = height, L = 44, Rr = 16, T = 14, B = 34;
  const xs = pts.map((p) => Date.parse(p.x));
  let x0 = Math.min(...xs), x1 = Math.max(...xs);
  if (x0 === x1) { x0 -= 864e5 * 3; x1 += 864e5 * 3; }
  const X = (t) => L + ((t - x0) / (x1 - x0)) * (W - L - Rr);
  const Y = (v) => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B);
  const ticks = [];
  for (let v = yMin; v <= yMax + 1e-9; v += yStep) ticks.push(v);
  const dates = [...new Set(pts.map((p) => p.x.slice(0, 10)))].sort();
  const shown = dates.length <= 5 ? dates : [dates[0], dates[Math.floor(dates.length / 2)], dates[dates.length - 1]];
  return (
    <figure data-testid={testid}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={t("charts.timeLabel")}>
        {ticks.map((v) => <g key={v}><line x1={L} x2={W - Rr} y1={f(Y(v))} y2={f(Y(v))} stroke="#C9A45C" strokeOpacity=".3" /><text x={L - 8} y={f(Y(v))} textAnchor="end" dominantBaseline="middle" fontSize="12" fill="#104536">{yFormat(v)}</text></g>)}
        {shown.map((d) => <text key={d} x={f(X(Date.parse(d)))} y={H - 10} textAnchor="middle" fontSize="12" fill="#104536">{fmtDate(d, { day: "numeric", month: "short" })}</text>)}
        {series.map((s, k) => {
          const p = [...s.points].sort((a, b) => a.x.localeCompare(b.x));
          const color = s.color || SERIES_COLORS[k % SERIES_COLORS.length];
          const d = p.map((q, i) => `${i ? "L" : "M"}${f(X(Date.parse(q.x)))},${f(Y(q.y))}`).join(" ");
          return (
            <g key={s.name}>
              {s.area && p.length > 1 && <path d={`${d} L${f(X(Date.parse(p[p.length - 1].x)))},${f(Y(yMin))} L${f(X(Date.parse(p[0].x)))},${f(Y(yMin))} Z`} fill={color} fillOpacity=".12" />}
              <path d={d} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
              {p.map((q, i) => <circle key={i} cx={f(X(Date.parse(q.x)))} cy={f(Y(q.y))} r="4.5" fill={color} stroke="#fbf5e6" strokeWidth="1.5"><title>{`${s.name}: ${yFormat(q.y)} (${fmtDate(q.x, { day: "numeric", month: "numeric", year: "numeric" })})`}</title></circle>)}
            </g>
          );
        })}
      </svg>
      {series.length > 1 && (
        <figcaption className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm">
          {series.map((s, k) => <span key={s.name} className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: s.color || SERIES_COLORS[k % SERIES_COLORS.length] }} />{s.name}</span>)}
        </figcaption>
      )}
    </figure>
  );
}

// Radar som legger to analyser oppå hverandre.
export function CompareRadar({ a, b, labelA, labelB }) {
  const { getModule } = useContent();
  const { t } = useI18n();
  const R = 160, n = a.results.length;
  const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const ring = (k) => a.results.map((_, i) => polar((k / 5) * R, ang(i)).map(f).join(",")).join(" ");
  const poly = (an) => an.results.map((r, i) => polar(((r.mean || 0) / 5) * R, ang(i)).map(f).join(",")).join(" ");
  return (
    <figure data-testid="compare-radar">
      <svg viewBox="-300 -212 600 428" className="w-full h-auto" role="img" aria-label={t("charts.compareLabel")}>
        {[1, 2, 3, 4, 5].map((k) => <polygon key={k} points={ring(k)} fill={k === 5 ? "#fbf5e6" : "none"} stroke="#C9A45C" strokeOpacity={k === 5 ? 0.7 : 0.35} />)}
        {a.results.map((_, i) => { const [x, y] = polar(R, ang(i)); return <line key={i} x1="0" y1="0" x2={f(x)} y2={f(y)} stroke="#C9A45C" strokeOpacity=".35" />; })}
        <polygon points={poly(a)} fill="#C9A45C" fillOpacity=".22" stroke="#a9843f" strokeWidth="2" strokeDasharray="6 4" />
        <polygon points={poly(b)} fill="#2f7a5a" fillOpacity=".32" stroke="#104536" strokeWidth="2.2" />
        {a.results.map((r, i) => {
          const m = getModule(r.cat), ang0 = ang(i), [lx, ly] = polar(R + 24, ang0);
          const anchor = Math.abs(Math.cos(ang0)) < 0.25 ? "middle" : Math.cos(ang0) > 0 ? "start" : "end";
          return <text key={r.cat} x={f(lx)} y={f(ly)} textAnchor={anchor} dominantBaseline="middle" fill="#062C24" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="19" fontWeight="700">{m.name}</text>;
        })}
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm">
        <span className="inline-flex items-center gap-1.5"><span className="w-5 h-0 border-t-2 border-dashed border-[#a9843f]" />{labelA}</span>
        <span className="inline-flex items-center gap-1.5"><span className="w-5 h-3 rounded-sm bg-[#2f7a5a]/50 border border-[#104536]" />{labelB}</span>
      </figcaption>
    </figure>
  );
}

// Fremgangsring (samme stil som slagplanen).
export function Ring({ value, size = 112, label }) {
  const r = 44, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, value));
  return (
    <svg viewBox="0 0 110 110" style={{ width: size, height: size }} role="img" aria-label={label || tr("charts.percent", { n: Math.round(v * 100) })}>
      <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(201,164,92,.25)" strokeWidth="9" />
      <circle cx="55" cy="55" r={r} fill="none" stroke="#2f7a5a" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * v} ${c}`} transform="rotate(-90 55 55)" />
      <text x="55" y="61" textAnchor="middle" fill="#062C24" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="24" fontWeight="700">{Math.round(v * 100)} %</text>
    </svg>
  );
}
