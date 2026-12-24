// Kontoinnstillinger: profil, mentorsamtykke, eksport, sletting og utlogging.
import { useState } from "react";
import { Link } from "react-router-dom";
import { UserRound, ShieldCheck, Download, Trash2, LogOut, Users, Lock, AlertTriangle, LogIn, BookHeart } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { useMuhasabah } from "../muhasabah/MuhasabahProvider";
import { CONSENT_CATS, ops, hasData } from "../journey/model";
import { JourneyShell, Card, Avatar, fmtDate, GuestNotice } from "../components/Journey";
import { saveFile, today } from "../lib/download";

function Toggle({ on, onChange, label, disabled, testid }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={`relative w-12 h-7 rounded-full border transition-colors shrink-0 disabled:opacity-40 ${on ? "bg-[#2f7a5a] border-[#2f7a5a]" : "bg-[#e9dfc8] border-gold/60"}`} data-testid={testid}>
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-0.5"}`} />
    </button>
  );
}

// Samtykke til mentoroppfølging. Alt er av som standard og kan endres når som helst.
export function ConsentEditor({ compact }) {
  const { state, dispatch, auth } = useJourney();
  const c = state.consent;
  if (!auth.isUser) {
    return <p className="text-sm text-ink/80" data-testid="consent-guest">Mentoroppfølging krever at du er logget inn, slik at mentoren kan se det du velger å dele. <Link to="/logg-inn" className="underline text-rich">Logg inn med Google</Link></p>;
  }
  const set = (patch) => dispatch(ops.consent({ ...c, ...patch, consentedAt: patch.enabled === true && !c.enabled ? new Date().toISOString() : c.consentedAt }));
  const shared = CONSENT_CATS.filter(([k]) => c[k]);
  return (
    <div data-testid="consent-editor">
      <div className="flex items-start gap-3 rounded-xl border border-gold/50 bg-white/60 p-3">
        <div className="flex-1">
          <p className="font-display text-xl font-semibold text-em leading-tight">{c.enabled ? "Du har aktivert mentoroppfølging" : "Mentoroppfølging er av"}</p>
          <p className="text-sm text-ink/80">{c.enabled ? (shared.length ? `En mentor i Dawah Teamet kan se: ${shared.map(([, l]) => l.toLowerCase()).join(", ")}.` : "Velg hva mentoren skal kunne se. Ingenting deles før du krysser av.") : "Ingen mentor kan se noe av det du gjør i akademiet."}</p>
          {c.enabled && c.consentedAt && <p className="text-xs text-rich mt-1">Samtykke gitt {fmtDate(c.consentedAt)}</p>}
        </div>
        <Toggle on={c.enabled} onChange={(v) => set({ enabled: v })} label="Aktiver mentoroppfølging" testid="consent-enabled" />
      </div>
      {!compact && (
        <ul className="mt-3 divide-y divide-gold/25">
          {CONSENT_CATS.map(([k, l, d]) => (
            <li key={k} className={`flex items-center gap-3 py-2.5 ${c.enabled ? "" : "opacity-55"}`}>
              <div className="flex-1 min-w-0"><p className="font-semibold text-em">{l}</p><p className="text-sm text-ink/75">{d}</p></div>
              <Toggle on={c.enabled && c[k]} disabled={!c.enabled} onChange={(v) => set({ [k]: v })} label={`Del ${l.toLowerCase()}`} testid={`consent-${k}`} />
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-rich/80 mt-2 flex gap-1.5"><Lock size={13} className="shrink-0 mt-0.5" />Mentoren kan bare lese – aldri endre – det du deler. Notater du merker som private, deles aldri. Bokmerker deles ikke. Tilgangen kontrolleres i databasen, og et tilbaketrukket samtykke gjelder med en gang.</p>
    </div>
  );
}

function Confirm({ label, warn, onConfirm, testid, icon: I = Trash2 }) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  if (!ask) return <button className="btn btn-line !text-[#9b3b2b]" onClick={() => setAsk(true)} data-testid={testid}><I size={18} /> {label}</button>;
  return (
    <div className="rounded-xl border border-[#9b3b2b]/50 bg-[#fbeee6] p-3 w-full">
      <p className="text-sm flex gap-2"><AlertTriangle size={17} className="text-[#9b3b2b] shrink-0 mt-0.5" />{warn}</p>
      <div className="flex flex-wrap gap-2 mt-2">
        <button className="btn btn-em !py-2" disabled={busy} onClick={async () => { setBusy(true); setErr(""); try { await onConfirm(); setAsk(false); } catch { setErr("Det oppstod en feil. Ingenting ble slettet – prøv igjen."); } setBusy(false); }} data-testid={`${testid}-confirm`}>{busy ? "Sletter …" : "Ja, slett"}</button>
        <button className="btn btn-line !py-2" onClick={() => setAsk(false)}>Avbryt</button>
      </div>
      {err && <p className="text-sm text-[#9b3b2b] mt-2" role="alert">{err}</p>}
    </div>
  );
}

export default function Account() {
  const { auth, state, signOut, exportData, wipeData, removeAccount, canLogin } = useJourney();
  const mu = useMuhasabah();
  const [msg, setMsg] = useState("");
  const muHas = mu.state.entries.length + mu.state.goals.length > 0;
  const p = auth.profile;
  const doExport = async () => {
    try { await saveFile(`hjerteakademi-mine-data-${today()}.json`, JSON.stringify({ ...exportData(), muhasabah: mu.exportAll() }, null, 2), "application/json"); setMsg("Dataene dine er lastet ned som en JSON-fil."); }
    catch { setMsg("Nedlastingen var ikke mulig i denne visningen."); }
  };
  return (
    <JourneyShell title="Kontoinnstillinger" eyebrow="Min konto">
      <div className="grid xl:grid-cols-2 gap-5 items-start">
        <Card icon={UserRound} title="Profil" id="account-profile">
          {auth.isUser ? (
            <div className="flex items-center gap-4">
              <Avatar name={p.name} src={p.avatar} size={72} />
              <div className="min-w-0">
                <p className="font-display text-2xl font-semibold text-em leading-tight break-words" data-testid="account-name">{p.name}</p>
                <p className="text-ink/80 break-all" data-testid="account-email">{p.email}</p>
                <p className="text-sm text-rich mt-1">{auth.mode === "demo" ? "Fiktiv demokonto" : "Innlogget med Google"}{p.createdAt ? ` · Registrert ${fmtDate(p.createdAt)}` : ""}</p>
                {auth.isMentor && <p className="badge mt-2">Mentor og administrator</p>}
              </div>
            </div>
          ) : (
            <div>
              <p className="font-display text-2xl text-em">Du er ikke innlogget</p>
              <p className="text-ink/80 mt-1">Du bruker akademiet som gjest. Midlertidige data ligger bare i denne nettleserfanen.</p>
              {canLogin && <Link to="/logg-inn" className="btn btn-em mt-3"><LogIn size={18} /> Logg inn med Google</Link>}
            </div>
          )}
        </Card>

        <Card icon={Users} title="Mentor og oppfølging" id="account-consent">
          <ConsentEditor />
        </Card>

        <Card icon={ShieldCheck} title="Mine data" id="account-data">
          <p className="text-ink/85">{auth.isUser ? "Dataene dine lagres i kontoen og er bare synlige for deg – og for en mentor i kategoriene du selv har valgt." : "Som gjest lagres dataene bare midlertidig i nettleseren og sendes ikke noe sted."}</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <button className="btn btn-line" onClick={doExport} data-testid="account-export"><Download size={18} /> Eksporter mine data</button>
            {(hasData(state) || muHas) && <Confirm label="Slett alle mine lagrede data" testid="account-wipe" warn={auth.isUser ? "Alle fremgang, testresultater, notater, bokmerker, analyser, slagplaner og Muhāsabah-refleksjoner slettes permanent fra kontoen din. Kontoen beholdes." : "Alle midlertidige data i denne nettleseren slettes."} onConfirm={async () => { await wipeData(); if (auth.mode !== "cloud") await mu.withdrawConsent(); setMsg("Dataene dine er slettet."); }} />}
          </div>
          {msg && <p className="text-sm text-rich mt-3" role="status" data-testid="account-msg">{msg}</p>}
        </Card>

        <Card icon={BookHeart} title="Muhāsabah" id="account-muhasabah">
          <p className="text-ink/85" data-testid="account-mu-storage"><b>{mu.storage.label}.</b> {mu.storage.detail}</p>
          <p className="text-sm text-ink/75 mt-2">Samtykket til lagring av refleksjoner er atskilt fra mentorsamtykket. Mentorsamtykket gir aldri tilgang til Muhāsabah – du deler eventuelt én bestemt refleksjon fra dagboken.</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link to="/muhasabah/dagbok" className="btn btn-line"><BookHeart size={18} /> Min dagbok</Link>
            {mu.canStore && auth.isUser && <Confirm label="Trekk tilbake samtykket og slett refleksjonene" testid="account-mu-withdraw" warn="Alle Muhāsabah-refleksjoner, mål og delinger slettes permanent, og nye refleksjoner lagres ikke før du samtykker på nytt. Dette kan ikke angres." onConfirm={async () => { try { await mu.withdrawConsent(); setMsg("Samtykket er trukket tilbake, og refleksjonene er slettet."); } catch { setMsg("Kunne ikke slette refleksjonene. Prøv igjen."); } }} />}
          </div>
        </Card>

        {auth.isUser && (
          <Card icon={LogOut} title="Innlogging" id="account-session">
            <p className="text-ink/85">Du forblir innlogget på denne enheten til du logger ut.</p>
            <div className="flex flex-wrap gap-3 mt-4">
              <button className="btn btn-em" onClick={signOut} data-testid="account-logout"><LogOut size={18} /> Logg ut</button>
              <Confirm label="Slett kontoen min" icon={Trash2} testid="account-delete" warn="Kontoen din og alle tilhørende data slettes permanent. Dette kan ikke angres." onConfirm={removeAccount} />
            </div>
          </Card>
        )}
      </div>
      <GuestNotice className="mt-5" />
    </JourneyShell>
  );
}
