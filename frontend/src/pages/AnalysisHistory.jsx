// Analysehistorikk: alle gjennomførte hjerteanalyser, sammenligning og utvikling.
// Beregningene gjøres med den uendrede analysemotoren (data/analysis.js).
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HeartPulse, Plus, GitCompare, LineChart, Trash2, CalendarCheck, Printer, Download, ArrowDown, ArrowUp, Minus, Info } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { analysisSeries, ops } from "../journey/model";
import { fmtMean } from "../data/analysis";
import { getModule } from "../data";
import { JourneyShell, Card, Empty, GuestNotice, fmtDate } from "../components/Journey";
import { CompareRadar, TimeChart, SERIES_COLORS } from "../components/Charts";
import { levelName, levelInk, levelColor } from "../components/AnalysisViz";
import { saveFile, today } from "../lib/download";

export function HistoryDisclaimer() {
  return (
    <div className="flex gap-3 items-start rounded-xl border border-gold/50 bg-[#f7eedb] p-3 text-sm" data-testid="history-disclaimer">
      <Info className="text-gold shrink-0 mt-0.5" size={18} />
      <p>Hjerteanalysen er et verktøy for selvrefleksjon basert på dine egne svar – ikke en diagnose eller en vurdering av din tro, hjertets tilstand eller ditt forhold til Allah. Endringer over tid er selvrapporterte tendenser, ikke målinger.</p>
    </div>
  );
}

function Delta({ a, b }) {
  if (a == null || b == null) return <span className="text-ink/50">–</span>;
  const d = b - a;
  if (Math.abs(d) < 0.2) return <span className="inline-flex items-center gap-1 text-ink/70"><Minus size={14} /> Omtrent likt</span>;
  return d < 0
    ? <span className="inline-flex items-center gap-1 text-[#2f7a5a] font-semibold"><ArrowDown size={14} /> Sjeldnere ({fmtMean(Math.abs(d))})</span>
    : <span className="inline-flex items-center gap-1 text-[#a8322a] font-semibold"><ArrowUp size={14} /> Oftere ({fmtMean(d)})</span>;
}

export function CompareView({ series, readOnly }) {
  const [ia, setIa] = useState(Math.max(0, series.length - 2));
  const [ib, setIb] = useState(series.length - 1);
  if (series.length < 2) return <p className="text-sm text-ink/80">Du trenger minst to analyser for å sammenligne. Ta analysen på nytt om noen uker.</p>;
  const A = series[Math.min(ia, series.length - 1)], B = series[Math.min(ib, series.length - 1)];
  const sel = (v, set, testid) => (
    <select value={v} onChange={(e) => set(Number(e.target.value))} className="rounded-lg border border-gold/50 bg-white/80 px-2 py-1.5 text-sm" data-testid={testid}>
      {series.map((x, k) => <option key={x.id} value={k}>{fmtDate(x.date)}</option>)}
    </select>
  );
  return (
    <div data-testid="compare-view">
      <div className="flex flex-wrap items-center gap-2 text-sm">Sammenlign {sel(ia, setIa, "compare-a")} med {sel(ib, setIb, "compare-b")}</div>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-5 mt-3 items-start">
        <CompareRadar a={A.an} b={B.an} labelA={fmtDate(A.date)} labelB={fmtDate(B.date)} />
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[380px]" data-testid="compare-table">
            <thead><tr className="text-left text-xs text-rich border-b border-gold/40"><th className="py-1.5 font-normal">Hjertesykdom</th><th className="font-normal text-center">{fmtDate(A.date, { day: "numeric", month: "short" })}</th><th className="font-normal text-center">{fmtDate(B.date, { day: "numeric", month: "short" })}</th><th className="font-normal">Endring</th></tr></thead>
            <tbody>
              {A.an.results.map((ra) => { const rb = B.an.results.find((r) => r.cat === ra.cat); return (
                <tr key={ra.cat} className="border-b border-gold/15 last:border-0">
                  <td className="py-1.5 font-semibold text-em">{getModule(ra.cat).name}</td>
                  <td className="text-center tabular-nums">{fmtMean(ra.mean)}</td>
                  <td className="text-center tabular-nums">{fmtMean(rb.mean)}</td>
                  <td><Delta a={ra.mean} b={rb.mean} /></td>
                </tr>); })}
            </tbody>
          </table>
          <p className="text-xs text-rich/80 mt-2">Snitt av dine egne svar (1–5). «Sjeldnere» betyr at du kjente deg sjeldnere igjen i utsagnene enn ved forrige analyse. Små forskjeller bør ikke tillegges vekt.</p>
          {!readOnly && <p className="text-xs text-rich/80 mt-1">Prioriterte områder: {fmtDate(A.date)} – {A.an.priorities.map((c) => getModule(c).name).join(", ") || "ingen"}; {fmtDate(B.date)} – {B.an.priorities.map((c) => getModule(c).name).join(", ") || "ingen"}.</p>}
        </div>
      </div>
    </div>
  );
}

export function TrendView({ series }) {
  const last = series.length ? series[series.length - 1].an : null;
  const [cats, setCats] = useState(last ? (last.priorities.length ? last.priorities : [last.results[0].cat]).slice(0, 3) : []);
  if (series.length < 2) return <p className="text-sm text-ink/80">Utviklingsdiagrammet vises når du har gjennomført minst to analyser.</p>;
  const toggle = (c) => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c].slice(-5));
  return (
    <div data-testid="trend-view">
      <div className="flex flex-wrap gap-1.5 mb-3">{series[0].an.results.map((r) => <button key={r.cat} onClick={() => toggle(r.cat)} aria-pressed={cats.includes(r.cat)} className={`text-xs px-2.5 py-1 rounded-full border ${cats.includes(r.cat) ? "bg-em text-champ border-em" : "border-gold/60 bg-white/60"}`}>{getModule(r.cat).name}</button>)}</div>
      <TimeChart series={cats.map((c, k) => ({ name: getModule(c).name, color: SERIES_COLORS[k % SERIES_COLORS.length], points: series.map((x) => ({ x: x.date, y: x.an.results.find((r) => r.cat === c).mean || 0 })) }))} />
    </div>
  );
}

function MiniBars({ an }) {
  return (
    <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 mt-2" aria-label="Resultater per hjertesykdom">
      {an.results.map((r) => (
        <div key={r.cat} className="text-center" title={`${getModule(r.cat).name}: ${fmtMean(r.mean)} – ${levelName(r.li)}`}>
          <div className="h-12 rounded bg-gold/15 flex items-end overflow-hidden"><div className="w-full rounded-t" style={{ height: `${r.mean ? ((r.mean - 1) / 4) * 100 : 0}%`, minHeight: r.mean ? 4 : 0, background: levelColor(r.li) }} /></div>
          <span className="block text-[10px] leading-tight mt-0.5 truncate">{getModule(r.cat).name}</span>
        </div>
      ))}
    </div>
  );
}

function historyHtml(series) {
  const rows = series.map((x) => `<tr><td>${fmtDate(x.date)}</td>${x.an.results.map((r) => `<td>${fmtMean(r.mean)}</td>`).join("")}<td>${x.an.priorities.map((c) => getModule(c).name).join(", ")}</td></tr>`).join("");
  const head = series[0].an.results.map((r) => `<th>${getModule(r.cat).name}</th>`).join("");
  return `<!DOCTYPE html><html lang="nb"><head><meta charset="utf-8"><title>Analysehistorikk – Dawah Teamets Hjerteakademi</title><style>body{font-family:Georgia,serif;margin:30px;color:#18231E}h1{color:#062C24}table{border-collapse:collapse;font-size:13px}th,td{border:1px solid #C9A45C;padding:4px 6px;text-align:center}th{background:#F3E8D2}p{max-width:760px}</style></head><body><h1>Analysehistorikk</h1><p>Dawah Teamets Hjerteakademi · eksportert ${new Date().toLocaleDateString("nb-NO")}. Tallene er gjennomsnittet av dine egne svar (1–5). Hjerteanalysen er et verktøy for selvrefleksjon – ikke en diagnose eller en vurdering av tro.</p><table><thead><tr><th>Dato</th>${head}<th>Prioriterte områder</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
}

export default function AnalysisHistory() {
  const { state, dispatch } = useJourney();
  const nav = useNavigate();
  const series = useMemo(() => analysisSeries(state), [state]);
  const [ask, setAsk] = useState(null);
  const [msg, setMsg] = useState("");
  const newest = [...series].reverse();
  const startNew = () => { dispatch(ops.draft({ answers: {}, index: 0 })); nav("/hjerteanalyse/sporsmal"); };
  const planFor = (id) => state.plans.find((p) => p.analysisId === id);
  const doExport = async () => { try { await saveFile(`analysehistorikk-${today()}.html`, historyHtml(series), "text/html"); setMsg("Historikken er lastet ned."); } catch { setMsg("Nedlastingen var ikke mulig i denne visningen."); } };
  return (
    <JourneyShell eyebrow="Hjerteanalyse" title="Analysehistorikk" sub="Alle dine gjennomførte hjerteanalyser – en ny analyse overskriver aldri en tidligere."
      actions={<button className="btn btn-gold !py-2 no-print" onClick={startNew} data-testid="history-new"><Plus size={18} /> Ny analyse</button>}>
      <div className="space-y-5" data-testid="analysis-history">
        <GuestNotice className="no-print" />
        <HistoryDisclaimer />
        {series.length === 0 ? (
          <Card><Empty icon={HeartPulse} title="Ingen analyser ennå" action={<Link to="/hjerteanalyse" className="btn btn-em">Til hjerteanalysen</Link>}>Når du har gjennomført hjerteanalysen, finner du den her sammen med alle senere analyser.</Empty></Card>
        ) : (
          <>
            <div className="grid 2xl:grid-cols-2 gap-5 items-start">
              <Card icon={GitCompare} title="Sammenlign to analyser" id="history-compare"><CompareView series={series} /></Card>
              <Card icon={LineChart} title="Utvikling over tid" id="history-trend"><TrendView series={series} /></Card>
            </div>
            <Card icon={HeartPulse} title={`Alle analyser (${series.length})`} id="history-list" action={<div className="flex gap-2 no-print"><button className="btn btn-line !py-1.5 !px-3 text-sm" onClick={doExport} data-testid="history-export"><Download size={15} /> Eksporter</button><button className="btn btn-line !py-1.5 !px-3 text-sm" onClick={() => { try { window.print(); } catch { setMsg("Utskrift er ikke tilgjengelig her – bruk «Eksporter»."); } }}><Printer size={15} /> Skriv ut</button></div>}>
              {msg && <p className="text-sm text-rich mb-2" role="status">{msg}</p>}
              <ul className="space-y-3">
                {newest.map((x, k) => { const plan = planFor(x.id); const done = plan ? Object.keys(plan.checks).length : 0; return (
                  <li key={x.id} className="panel bg-white/55 p-4 print-avoid" data-testid="history-item">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-2xl font-semibold text-em">{fmtDate(x.date)} {k === 0 && <span className="badge align-middle ml-1">Siste</span>}</p>
                        <p className="text-sm">{x.an.maintenance ? "Vedlikehold: " : "Prioritert: "}{x.an.priorities.map((c) => { const r = x.an.results.find((y) => y.cat === c); return <span key={c} className="mr-2 whitespace-nowrap"><b>{getModule(c).name}</b> <span style={{ color: levelInk(r.li) }}>({levelName(r.li).toLowerCase()})</span></span>; })}</p>
                        {plan && <p className="text-xs text-rich mt-0.5"><CalendarCheck size={13} className="inline -mt-0.5" /> Slagplan: {done} av 30 dager{plan.active ? " · aktiv" : ""}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2 no-print">
                        <Link to={`/hjerteanalyse/rapport?id=${x.id}`} className="btn btn-em !py-1.5 !px-3 text-sm" data-testid="history-open">Åpne rapport</Link>
                        {plan && <Link to={`/hjerteanalyse/slagplan?id=${plan.id}`} className="btn btn-line !py-1.5 !px-3 text-sm">Slagplan</Link>}
                        {ask === x.id
                          ? <span className="inline-flex items-center gap-2 text-sm">Slette analysen og slagplanen? <button className="btn btn-em !py-1 !px-3 text-xs" onClick={() => { dispatch(ops.deleteAnalysis(x.id)); setAsk(null); }} data-testid="history-delete-confirm">Ja, slett</button><button className="btn btn-line !py-1 !px-3 text-xs" onClick={() => setAsk(null)}>Avbryt</button></span>
                          : <button className="btn btn-line !py-1.5 !px-3 text-sm !text-[#9b3b2b]" onClick={() => setAsk(x.id)} data-testid="history-delete"><Trash2 size={15} /> Slett</button>}
                      </div>
                    </div>
                    <MiniBars an={x.an} />
                    <details className="mt-2 text-sm"><summary className="cursor-pointer text-rich">Tidligere anbefalinger og alle resultater</summary>
                      <ul className="mt-2 grid sm:grid-cols-2 gap-x-6 gap-y-0.5">{[...x.an.results].sort((a, b) => (b.mean || 0) - (a.mean || 0)).map((r) => <li key={r.cat} className="flex justify-between gap-2 border-b border-gold/15"><span>{getModule(r.cat).name}</span><span style={{ color: levelInk(r.li) }}>{fmtMean(r.mean)} · {levelName(r.li)}</span></li>)}</ul>
                      <p className="mt-2">Anbefalte moduler: {x.an.priorities.map((c, j) => <span key={c}><Link to={`/moduler/${c}`} className="underline text-rich">{getModule(c).name}</Link>{j < x.an.priorities.length - 1 ? ", " : ""}</span>)}</p>
                    </details>
                  </li>); })}
              </ul>
            </Card>
          </>
        )}
      </div>
    </JourneyShell>
  );
}

