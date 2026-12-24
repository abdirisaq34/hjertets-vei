// Innloggingsside (referansebilde 1): «Logg inn med Google» eller «Fortsett som gjest».
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, HeartPulse, CalendarDays, NotebookPen, UserRound, Check, Users, BarChart3, ShieldCheck, Loader2, AlertTriangle, ArrowRight, FlaskConical, Info } from "lucide-react";
import { useJourney } from "../journey/JourneyProvider";
import { TOTAL_MODULES } from "../journey/model";
import { IMG } from "../data/images";
import { Divider, Emblem } from "../components/Ornaments";
import { Avatar } from "../components/Journey";
import { useI18n } from "../i18n";
import { errText } from "../i18n/core";

export function GoogleG({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

const STRIP = [[BarChart3, "s1"], [BookOpen, "s2"], [NotebookPen, "s3"], [Users, "s4"], [ShieldCheck, "s5"]];

function DemoChooser({ onClose }) {
  const { signInDemo } = useJourney();
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-[60] bg-black/60 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="demo-title" data-testid="demo-chooser">
      <div className="card-parch max-w-lg w-full p-6 sm:p-8">
        <FlaskConical className="text-gold" size={32} />
        <h2 id="demo-title" className="font-display text-3xl text-em mt-2">{t("journey.demoTitle")}</h2>
        <p className="mt-2 text-ink/85">{t("login.demoA")} {t("login.demoB")} <b>{t("login.demoC")}</b> {t("login.demoD")}</p>
        <div className="grid gap-3 mt-5">
          <button className="btn btn-gold justify-start" onClick={() => signInDemo("student")} data-testid="demo-login-student"><UserRound size={18} /> {t("login.demoStudent")}</button>
          <button className="btn btn-em justify-start" onClick={() => signInDemo("mentor")} data-testid="demo-login-mentor"><ShieldCheck size={18} /> {t("login.demoMentor")}</button>
          <button className="btn btn-line" onClick={onClose}>{t("common.cancel")}</button>
        </div>
      </div>
    </div>
  );
}

export function GoogleButton({ big, className = "" }) {
  const { auth, signIn, demo, cloud } = useJourney();
  const [chooser, setChooser] = useState(false);
  const { t } = useI18n();
  const loading = auth.status === "loading";
  const disabled = (!demo && !cloud) || loading;
  const click = () => (demo ? setChooser(true) : signIn());
  return (
    <>
      <button onClick={click} disabled={disabled} className={`btn btn-gold ${big ? "w-full !justify-start !px-5 !py-3.5" : ""} ${className}`} data-testid="login-google">
        <span className="w-10 h-10 rounded-full bg-white grid place-items-center shrink-0 shadow">{loading ? <Loader2 className="animate-spin text-em" size={20} /> : <GoogleG />}</span>
        <span className="text-left leading-tight">
          <span className="block font-display text-2xl font-semibold">{loading ? t("login.signingIn") : t("login.withGoogle")}</span>
          {big && <span className="block text-sm">{demo ? t("login.demoSub") : t("login.googleSub")}</span>}
        </span>
      </button>
      {chooser && <DemoChooser onClose={() => setChooser(false)} />}
    </>
  );
}

export default function Login() {
  const { auth, demo, cloud, signOut } = useJourney();
  const nav = useNavigate();
  const { t, tl } = useI18n();
  const notConfigured = !demo && !cloud;
  const Tile = ({ icon: I, a, b }) => (
    <div className="panel p-3 text-center bg-white/60"><I className="mx-auto text-gold" size={28} strokeWidth={1.4} /><p className="font-display text-xl font-bold text-em leading-tight mt-1">{a}</p><p className="text-sm text-ink/80 leading-tight">{b}</p></div>
  );
  return (
    <div data-testid="login-page">
      <section className="relative overflow-hidden border-b border-gold/40">
        <div className="absolute inset-0 tone"><img src={IMG.hero} alt="" style={{ objectPosition: "60% 50%" }} /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-forest/95 via-forest/70 to-forest/95 lg:to-forest/30" />
        <div className="relative max-w-[1500px] mx-auto px-4 lg:px-8 py-10 lg:py-14 grid lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] gap-8 items-center">
          <div>
            <span className="inline-block border border-gold/80 rounded-full px-5 py-1.5 font-display tracking-[.2em] text-champ text-sm">{t("login.brandSmall")}</span>
            <h1 className="font-display text-6xl sm:text-7xl text-champ font-semibold mt-5 leading-none text-shadow">{t("login.title")}</h1>
            <p className="font-display italic text-3xl sm:text-4xl text-champ/95 mt-2">{t("login.tagline")}</p>
            <Divider className="max-w-md my-5" />
            <p className="text-ivory/90 text-lg leading-relaxed max-w-xl">{t("login.lead")}</p>
            <div className="grid gap-3 mt-7 max-w-md">
              {auth.isUser ? (
                <div className="card-em p-4 flex items-center gap-3" data-testid="login-signed-in">
                  <Avatar name={auth.profile.name} src={auth.profile.avatar} size={46} />
                  <div className="min-w-0 flex-1"><p className="text-champ font-display text-xl leading-tight truncate">{auth.profile.name}</p><p className="text-ivory/70 text-sm truncate">{auth.profile.email}</p></div>
                  <button className="btn btn-gold !py-2" onClick={() => nav("/min-reise")} data-testid="login-to-journey">{t("nav.journey")} <ArrowRight size={16} /></button>
                </div>
              ) : <GoogleButton big />}
              {auth.isUser
                ? <button className="btn btn-ghost !justify-start !px-5" onClick={signOut} data-testid="login-signout">{t("nav.logout")}</button>
                : (
                  <Link to="/min-reise" className="btn btn-ghost !justify-start !px-5 !py-3" data-testid="login-guest">
                    <UserRound className="shrink-0" size={30} strokeWidth={1.4} />
                    <span className="text-left leading-tight"><span className="block font-display text-2xl font-semibold text-champ">{t("login.guest")}</span><span className="block text-sm text-ivory/80">{t("login.noAccount")}</span></span>
                  </Link>
                )}
              {auth.error && <p className="text-sm text-[#ffd2b8] flex gap-2" role="alert" data-testid="login-error"><AlertTriangle size={17} className="shrink-0 mt-0.5" />{errText(auth.error)}</p>}
              {notConfigured && <p className="text-sm text-ivory/75 flex gap-2" data-testid="login-not-configured"><Info size={17} className="shrink-0 mt-0.5 text-champ" />{t("login.notConfigured")}</p>}
            </div>
          </div>

          <div className="card-parch p-5 sm:p-8">
            <Emblem className="w-12 h-12 mx-auto text-gold" />
            <h2 className="font-display text-4xl sm:text-5xl text-em text-center font-semibold mt-1">{t("login.welcome")}</h2>
            <p className="text-center text-ink/85 mt-1">{t("login.welcomeSub")}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
              <Tile icon={BookOpen} a={TOTAL_MODULES} b={t("login.tileModules")} />
              <Tile icon={HeartPulse} a={t("login.tileAnalysis")} b={t("login.tileQuestions")} />
              <Tile icon={CalendarDays} a={t("login.tile30")} b={t("login.tilePlan")} />
              <Tile icon={NotebookPen} a={t("login.tileNotebook")} b={t("login.tilePer")} />
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-5">
              <div className="rounded-2xl border-2 border-[#2f7a5a] bg-[#f2f7ef] p-4" data-testid="login-option-google">
                <div className="flex gap-3 items-start"><span className="w-11 h-11 rounded-full bg-white grid place-items-center shadow shrink-0"><GoogleG size={24} /></span><div><h3 className="font-display text-2xl font-semibold text-em leading-tight">{t("login.withGoogleAcc")}</h3><p className="text-sm text-ink/80">{t("login.withGoogleAcc_d")}</p></div></div>
                <ul className="mt-3 space-y-1.5 text-[.95rem]">{tl("login.googleList").map((x) => <li key={x} className="flex gap-2"><Check size={18} className="text-[#2f7a5a] shrink-0 mt-0.5" />{x}</li>)}</ul>
              </div>
              <div className="rounded-2xl border border-gold/60 bg-white/60 p-4" data-testid="login-option-guest">
                <div className="flex gap-3 items-start"><span className="w-11 h-11 rounded-full bg-champ/40 grid place-items-center shrink-0"><UserRound className="text-em" size={22} /></span><div><h3 className="font-display text-2xl font-semibold text-em leading-tight">{t("login.asGuest")}</h3><p className="text-sm text-ink/80">{t("login.asGuest_d")}</p></div></div>
                <ul className="mt-3 space-y-1.5 text-[.95rem]">{tl("login.guestList").map((x) => <li key={x} className="flex gap-2"><Check size={18} className="text-[#2f7a5a] shrink-0 mt-0.5" />{x}</li>)}</ul>
              </div>
            </div>
            <div className="panel bg-white/60 p-4 mt-4 flex gap-3 items-start">
              <span className="w-11 h-11 rounded-full bg-champ/40 grid place-items-center shrink-0"><Users className="text-em" size={22} /></span>
              <div><h3 className="font-display text-xl font-semibold text-em">{t("login.mentorShare")}</h3><p className="text-sm text-ink/80">{t("login.mentorShare_d")}</p></div>
            </div>
          </div>
        </div>
      </section>
      <section className="border-b border-gold/40 bg-[#031c17]/80">
        <div className="max-w-[1500px] mx-auto px-4 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {STRIP.map(([I, k]) => <div key={k} className="text-center"><I className="mx-auto text-champ" size={34} strokeWidth={1.4} /><p className="font-display text-2xl text-ivory mt-2">{t(`login.${k}`)}</p><p className="text-sm text-ivory/75">{t(`login.${k}_d`, { n: TOTAL_MODULES })}</p></div>)}
        </div>
      </section>
    </div>
  );
}
