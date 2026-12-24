// Kontoinnstillinger: profil, mentorsamtykke, eksport, sletting og utlogging.
import { useState } from "react";
import { Link } from "react-router-dom";
import { UserRound, ShieldCheck, Download, Trash2, LogOut, Users, Lock, AlertTriangle, LogIn, BookHeart } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { useMuhasabah } from "../muhasabah/MuhasabahProvider";
import { consentCats, ops, hasData } from "../journey/model";
import { useI18n } from "../i18n";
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
  const { t, list } = useI18n();
  const CONSENT_CATS = consentCats();
  const c = state.consent;
  if (!auth.isUser) {
    return <p className="text-sm text-ink/80" data-testid="consent-guest">{t("account.consentGuest")} <Link to="/logg-inn" className="underline text-rich">{t("login.withGoogle")}</Link></p>;
  }
  const set = (patch) => dispatch(ops.consent({ ...c, ...patch, consentedAt: patch.enabled === true && !c.enabled ? new Date().toISOString() : c.consentedAt }));
  const shared = CONSENT_CATS.filter(([k]) => c[k]);
  return (
    <div data-testid="consent-editor">
      <div className="flex items-start gap-3 rounded-xl border border-gold/50 bg-white/60 p-3">
        <div className="flex-1">
          <p className="font-display text-xl font-semibold text-em leading-tight">{c.enabled ? t("account.consentOn") : t("account.consentOff")}</p>
          <p className="text-sm text-ink/80">{c.enabled ? (shared.length ? t("account.mentorCanSee", { list: list(shared.map(([, l]) => l.toLowerCase())) }) : t("account.chooseWhat")) : t("account.noMentor")}</p>
          {c.enabled && c.consentedAt && <p className="text-xs text-rich mt-1">{t("account.consentGiven", { date: fmtDate(c.consentedAt) })}</p>}
        </div>
        <Toggle on={c.enabled} onChange={(v) => set({ enabled: v })} label={t("account.enableMentor")} testid="consent-enabled" />
      </div>
      {!compact && (
        <ul className="mt-3 divide-y divide-gold/25">
          {CONSENT_CATS.map(([k, l, d]) => (
            <li key={k} className={`flex items-center gap-3 py-2.5 ${c.enabled ? "" : "opacity-55"}`}>
              <div className="flex-1 min-w-0"><p className="font-semibold text-em">{l}</p><p className="text-sm text-ink/75">{d}</p></div>
              <Toggle on={c.enabled && c[k]} disabled={!c.enabled} onChange={(v) => set({ [k]: v })} label={t("account.shareCat", { cat: l.toLowerCase() })} testid={`consent-${k}`} />
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-rich/80 mt-2 flex gap-1.5"><Lock size={13} className="shrink-0 mt-0.5" />{t("account.readOnly")}</p>
    </div>
  );
}

function Confirm({ label, warn, onConfirm, testid, icon: I = Trash2 }) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const { t } = useI18n();
  if (!ask) return <button className="btn btn-line !text-[#9b3b2b]" onClick={() => setAsk(true)} data-testid={testid}><I size={18} /> {label}</button>;
  return (
    <div className="rounded-xl border border-[#9b3b2b]/50 bg-[#fbeee6] p-3 w-full">
      <p className="text-sm flex gap-2"><AlertTriangle size={17} className="text-[#9b3b2b] shrink-0 mt-0.5" />{warn}</p>
      <div className="flex flex-wrap gap-2 mt-2">
        <button className="btn btn-em !py-2" disabled={busy} onClick={async () => { setBusy(true); setErr(""); try { await onConfirm(); setAsk(false); } catch { setErr(t("account.deleteError")); } setBusy(false); }} data-testid={`${testid}-confirm`}>{busy ? t("account.deleting") : t("notes.deleteYes")}</button>
        <button className="btn btn-line !py-2" onClick={() => setAsk(false)}>{t("common.cancel")}</button>
      </div>
      {err && <p className="text-sm text-[#9b3b2b] mt-2" role="alert">{err}</p>}
    </div>
  );
}

export default function Account() {
  const { auth, state, signOut, exportData, wipeData, removeAccount, canLogin } = useJourney();
  const mu = useMuhasabah();
  const [msg, setMsg] = useState("");
  const { t } = useI18n();
  const muHas = mu.state.entries.length + mu.state.goals.length > 0;
  const p = auth.profile;
  const doExport = async () => {
    try { await saveFile(`hjerteakademi-mine-data-${today()}.json`, JSON.stringify({ ...exportData(), muhasabah: mu.exportAll() }, null, 2), "application/json"); setMsg(t("account.exported")); }
    catch { setMsg(t("account.exportFailed")); }
  };
  return (
    <JourneyShell title={t("nav.account")} eyebrow={t("account.eyebrow")}>
      <div className="grid xl:grid-cols-2 gap-5 items-start">
        <Card icon={UserRound} title={t("account.profile")} id="account-profile">
          {auth.isUser ? (
            <div className="flex items-center gap-4">
              <Avatar name={p.name} src={p.avatar} size={72} />
              <div className="min-w-0">
                <p className="font-display text-2xl font-semibold text-em leading-tight break-words" data-testid="account-name">{p.name}</p>
                <p className="text-ink/80 break-all" data-testid="account-email">{p.email}</p>
                <p className="text-sm text-rich mt-1">{auth.mode === "demo" ? t("account.demoAccount") : t("account.withGoogle")}{p.createdAt ? ` · ${t("account.registered", { date: fmtDate(p.createdAt) })}` : ""}</p>
                {auth.isMentor && <p className="badge mt-2">{t("account.mentorAdmin")}</p>}
              </div>
            </div>
          ) : (
            <div>
              <p className="font-display text-2xl text-em">{t("account.notSignedIn")}</p>
              <p className="text-ink/80 mt-1">{t("account.guestText")}</p>
              {canLogin && <Link to="/logg-inn" className="btn btn-em mt-3"><LogIn size={18} /> {t("login.withGoogle")}</Link>}
            </div>
          )}
        </Card>

        <Card icon={Users} title={t("account.mentorTitle")} id="account-consent">
          <ConsentEditor />
        </Card>

        <Card icon={ShieldCheck} title={t("account.myData")} id="account-data">
          <p className="text-ink/85">{auth.isUser ? t("account.dataUser") : t("account.dataGuest")}</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <button className="btn btn-line" onClick={doExport} data-testid="account-export"><Download size={18} /> {t("account.export")}</button>
            {(hasData(state) || muHas) && <Confirm label={t("account.wipe")} testid="account-wipe" warn={auth.isUser ? t("account.wipeWarnUser") : t("account.wipeWarnGuest")} onConfirm={async () => { await wipeData(); if (auth.mode !== "cloud") await mu.withdrawConsent(); setMsg(t("account.wiped")); }} />}
          </div>
          {msg && <p className="text-sm text-rich mt-3" role="status" data-testid="account-msg">{msg}</p>}
        </Card>

        <Card icon={BookHeart} title="Muhāsabah" id="account-muhasabah">
          <p className="text-ink/85" data-testid="account-mu-storage"><b>{mu.storage.label}.</b> {mu.storage.detail}</p>
          <p className="text-sm text-ink/75 mt-2">{t("account.muConsentNote")}</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link to="/muhasabah/dagbok" className="btn btn-line"><BookHeart size={18} /> {t("account.myDiary")}</Link>
            {mu.canStore && auth.isUser && <Confirm label={t("account.muWithdraw")} testid="account-mu-withdraw" warn={t("account.muWithdrawWarn")} onConfirm={async () => { try { await mu.withdrawConsent(); setMsg(t("account.muWithdrawn")); } catch { setMsg(t("account.muWithdrawFailed")); } }} />}
          </div>
        </Card>

        {auth.isUser && (
          <Card icon={LogOut} title={t("account.session")} id="account-session">
            <p className="text-ink/85">{t("account.sessionText")}</p>
            <div className="flex flex-wrap gap-3 mt-4">
              <button className="btn btn-em" onClick={signOut} data-testid="account-logout"><LogOut size={18} /> {t("nav.logout")}</button>
              <Confirm label={t("account.deleteAccount")} icon={Trash2} testid="account-delete" warn={t("account.deleteAccountWarn")} onConfirm={removeAccount} />
            </div>
          </Card>
        )}
      </div>
      <GuestNotice className="mt-5" />
    </JourneyShell>
  );
}
