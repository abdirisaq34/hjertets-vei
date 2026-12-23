// Felles tilstand for brukerens reise: innlogging (Google via Supabase), gjestemodus,
// demomodus og lagring. Komponentene bruker useJourney() og sender operasjoner
// med dispatch(); dette laget bestemmer hvor dataene lagres.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apply, hasData, emptyState, exportBundle } from "./model";
import { loadGuest, saveGuest, clearGuest, loadDemo, saveDemo, clearDemo } from "./local";
import { loadOwn, loadProfile, persist, importOps, deleteAccount as dbDeleteAccount, wipeOwn, loadMentorData } from "./cloud";
import { DEMO, CLOUD_CONFIGURED, getSupabase } from "./config";
import { demoStudent, DEMO_PROFILES, demoUsers } from "./demo";

const Ctx = createContext(null);
const RETURN_KEY = "hjerteakademi:etter-innlogging";
const IMPORT_DISMISSED = "hjerteakademi:overforing-avslatt";
const COALESCE = new Set(["draft/set", "last/set", "consent/set"]);

const ssGet = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* ignorert */ } };
const ssDel = (k) => { try { sessionStorage.removeItem(k); } catch { /* ignorert */ } };

function oauthErrorFromUrl() {
  try {
    const p = new URLSearchParams(window.location.search);
    const e = p.get("error_description") || p.get("error");
    return e ? `Innloggingen ble ikke fullført (${e}).` : null;
  } catch { return null; }
}

function cleanAuthParams() {
  try {
    const u = new URL(window.location.href);
    if (!["code", "error", "error_description", "error_code", "state"].some((k) => u.searchParams.has(k))) return;
    ["code", "error", "error_description", "error_code", "state"].forEach((k) => u.searchParams.delete(k));
    window.history.replaceState(null, "", u.pathname + (u.search || "") + u.hash);
  } catch { /* ignorert */ }
}

export function JourneyProvider({ children }) {
  const sb = getSupabase();
  const nav = useNavigate();
  const loc = useLocation();
  const [auth, setAuthState] = useState(() => {
    if (DEMO) {
      const d = loadDemo();
      return d ? { status: "user", mode: "demo", profile: DEMO_PROFILES[d.role], error: null } : { status: "guest", mode: "demo", profile: null, error: null };
    }
    return { status: sb ? "loading" : "guest", mode: sb ? "cloud" : "local", profile: null, error: oauthErrorFromUrl() };
  });
  const [state, setStateRaw] = useState(() => {
    if (DEMO) { const d = loadDemo(); if (d) return d.state; }
    return loadGuest();
  });
  const [sync, setSync] = useState({ status: "idle", error: null });
  const [importOffer, setImportOffer] = useState(null);
  // Øker når egne data slettes, slik at andre deler (f.eks. Muhāsabah) laster på nytt.
  const [dataVersion, setDataVersion] = useState(0);

  const stateRef = useRef(state);
  const authRef = useRef(auth);
  const queue = useRef([]);
  const running = useRef(false);
  const retry = useRef(null);
  const userIdRef = useRef(null);

  const setState = useCallback((s) => { stateRef.current = s; setStateRaw(s); }, []);
  const setAuth = useCallback((a) => { authRef.current = a; setAuthState(a); }, []);

  // ───────── Lagringskø for databasen ─────────
  const pump = useCallback(async () => {
    if (running.current || !sb) return;
    running.current = true;
    clearTimeout(retry.current);
    setSync({ status: "saving", error: null });
    while (queue.current.length) {
      const item = queue.current[0];
      if (item.uid !== userIdRef.current) { queue.current.shift(); continue; }
      try {
        await persist(sb, item.uid, item.op, stateRef.current);
        queue.current.shift();
      } catch (e) {
        running.current = false;
        setSync({ status: "error", error: "Endringen er ikke lagret ennå. Vi prøver igjen automatisk." });
        retry.current = setTimeout(() => pump(), 5000);
        return;
      }
    }
    running.current = false;
    setSync({ status: "saved", error: null });
  }, [sb]);

  const enqueue = useCallback((op) => {
    const q = queue.current;
    if (COALESCE.has(op.type)) {
      for (let i = q.length - 1; i >= 1; i--) if (q[i].op.type === op.type) { q.splice(i, 1); break; }
    }
    q.push({ op, uid: userIdRef.current });
    pump();
  }, [pump]);

  const dispatch = useCallback((op) => {
    const next = apply(stateRef.current, op);
    setState(next);
    const a = authRef.current;
    if (a.status === "user" && a.mode === "cloud") enqueue(op);
    else if (a.status === "user" && a.mode === "demo") { const d = loadDemo(); saveDemo({ ...(d || {}), state: next }); }
    else saveGuest(next);
  }, [enqueue, setState]);

  const dispatchMany = useCallback((list) => list.forEach((op) => dispatch(op)), [dispatch]);

  // ───────── Innlogging (Supabase) ─────────
  const offerImport = useCallback(() => {
    const g = loadGuest();
    if (hasData(g) && !ssGet(IMPORT_DISMISSED)) setImportOffer({
      lessons: Object.values(g.lessons).reduce((t, m) => t + Object.keys(m).length, 0),
      quizzes: g.quizzes.length, notes: g.notes.length, bookmarks: g.bookmarks.length, analyses: g.analyses.length,
      draft: !!(g.draft && Object.keys(g.draft.answers || {}).length),
    });
  }, []);

  const afterLogin = useCallback(() => {
    cleanAuthParams();
    const back = ssGet(RETURN_KEY);
    if (back) { ssDel(RETURN_KEY); nav(back, { replace: true }); }
  }, [nav]);

  useEffect(() => {
    if (!sb) return undefined;
    let live = true;
    const handle = async (event, session) => {
      if (!live) return;
      const user = session && session.user;
      if (!user) {
        userIdRef.current = null;
        queue.current = [];
        if (authRef.current.status !== "guest") setState(loadGuest());
        setAuth({ status: "guest", mode: "cloud", profile: null, error: authRef.current.error || oauthErrorFromUrl() });
        cleanAuthParams();
        return;
      }
      if (userIdRef.current === user.id && authRef.current.status === "user") return; // f.eks. fornyet token
      userIdRef.current = user.id;
      setAuth({ ...authRef.current, status: "loading" });
      try {
        const [profile, own] = await Promise.all([loadProfile(sb, user), loadOwn(sb, user.id)]);
        if (!live) return;
        setState(own);
        setAuth({ status: "user", mode: "cloud", profile, error: null });
        offerImport();
        afterLogin();
      } catch (e) {
        if (!live) return;
        userIdRef.current = null;
        setState(loadGuest());
        setAuth({ status: "guest", mode: "cloud", profile: null, error: "Vi fikk ikke hentet kontoen din. Kontroller nettforbindelsen og prøv igjen. Du kan fortsatt bruke akademiet som gjest." });
      }
    };
    const { data } = sb.auth.onAuthStateChange((event, session) => { setTimeout(() => handle(event, session), 0); });
    return () => { live = false; data.subscription.unsubscribe(); };
  }, [sb, setAuth, setState, offerImport, afterLogin]);

  const signIn = useCallback(async () => {
    const back = loc.pathname === "/logg-inn" ? "/min-reise" : loc.pathname + (loc.search || "");
    ssSet(RETURN_KEY, back);
    ssDel(IMPORT_DISMISSED);
    if (!sb) return;
    setAuth({ ...authRef.current, error: null });
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + window.location.pathname, queryParams: { prompt: "select_account" } },
    });
    if (error) setAuth({ ...authRef.current, error: "Kunne ikke starte innloggingen med Google. Prøv igjen om litt." });
  }, [sb, loc, setAuth]);

  // Demomodus: fiktiv innlogging som aldri berører ekte data.
  const signInDemo = useCallback((role) => {
    if (!DEMO) return;
    const s = role === "student" ? demoStudent() : emptyState();
    saveDemo({ role, state: s });
    setState(s);
    setAuth({ status: "user", mode: "demo", profile: DEMO_PROFILES[role], error: null });
    ssDel(IMPORT_DISMISSED);
    offerImport();
    nav(role === "mentor" ? "/mentorpanel" : "/min-reise");
  }, [setAuth, setState, offerImport, nav]);

  const signOut = useCallback(async () => {
    if (authRef.current.mode === "demo") {
      clearDemo();
      setState(loadGuest());
      setAuth({ status: "guest", mode: "demo", profile: null, error: null });
    } else if (sb) {
      await sb.auth.signOut();
    }
    nav("/");
  }, [sb, setAuth, setState, nav]);

  // ───────── Overføring av gjestedata ─────────
  const acceptImport = useCallback(() => {
    const g = loadGuest();
    dispatchMany(importOps(g, stateRef.current));
    clearGuest();
    setImportOffer(null);
  }, [dispatchMany]);

  const declineImport = useCallback(() => { ssSet(IMPORT_DISMISSED, "1"); setImportOffer(null); }, []);

  // ───────── Konto ─────────
  const wipeData = useCallback(async () => {
    const a = authRef.current;
    if (a.status === "user" && a.mode === "cloud") { queue.current = []; await wipeOwn(sb, userIdRef.current); }
    else if (a.status === "user" && a.mode === "demo") saveDemo({ ...(loadDemo() || {}), state: emptyState() });
    else clearGuest();
    setState(emptyState());
    setDataVersion((v) => v + 1);
  }, [sb, setState]);

  const removeAccount = useCallback(async () => {
    const a = authRef.current;
    if (a.mode === "cloud" && a.status === "user") {
      queue.current = [];
      await dbDeleteAccount(sb);
      try { await sb.auth.signOut({ scope: "local" }); } catch { /* kontoen er allerede slettet */ }
    } else if (a.mode === "demo") {
      clearDemo();
      setState(loadGuest());
      setAuth({ status: "guest", mode: "demo", profile: null, error: null });
    }
    nav("/");
  }, [sb, setAuth, setState, nav]);

  const exportData = useCallback(() => exportBundle(stateRef.current, authRef.current.profile), []);

  // Mentorpanelet: databasen avgjør hva som returneres (RLS). I demo: fiktive brukere.
  const loadMentor = useCallback(async () => {
    const a = authRef.current;
    if (a.mode === "demo") return demoUsers();
    if (a.mode === "cloud" && a.status === "user") return loadMentorData(sb, userIdRef.current);
    return [];
  }, [sb]);

  const profile = auth.profile;
  const getState = useCallback(() => stateRef.current, []);
  const value = useMemo(() => ({
    state, getState, dispatch, dispatchMany, dataVersion,
    auth: {
      ...auth,
      isUser: auth.status === "user",
      isGuest: auth.status === "guest",
      isMentor: !!(profile && (profile.roles || []).some((r) => r === "mentor" || r === "admin")),
      firstName: profile ? String(profile.name || "").split(/\s+/)[0] : null,
    },
    demo: DEMO, cloud: CLOUD_CONFIGURED,
    canLogin: DEMO || CLOUD_CONFIGURED,
    sync, signIn, signInDemo, signOut,
    importOffer, acceptImport, declineImport,
    wipeData, removeAccount, exportData, loadMentor,
  }), [state, getState, dispatch, dispatchMany, dataVersion, auth, profile, sync, signIn, signInDemo, signOut, importOffer, acceptImport, declineImport, wipeData, removeAccount, exportData, loadMentor]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useJourney() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useJourney må brukes inne i JourneyProvider");
  return v;
}
