// Tilstand og lagring for Muhāsabah. Ligger inne i JourneyProvider og følger samme
// innlogging, men har EGET samtykke til lagring og egen deling med mentor.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useJourney } from "../journey/JourneyProvider";
import { getSupabase } from "../journey/config";
import { apply, emptyMu, ops, exportBundle } from "./model";
import { loadGuestMu, saveGuestMu, clearGuestMu, hasGuestMu, loadDemoMu, saveDemoMu, clearDemoMu, loadMu, persistMu, fetchMentors, loadSharedForMentor } from "./store";
import { demoMu, DEMO_MENTORS, demoSharedForMentor } from "./demo";

const Ctx = createContext(null);
const COALESCE = new Set(["entry/save", "goal/save"]);
const keyOf = (op) => (op.type === "entry/save" ? op.entry.id : op.type === "goal/save" ? op.goal.id : null);

// Hvor havner refleksjonene? Brukes til tydelig lagringsstatus i grensesnittet.
export const STORAGE = {
  laster: { label: "Henter refleksjonene …", detail: "" },
  gjest: { label: "Midlertidig i denne fanen", detail: "Som gjest lagres refleksjonene bare i denne nettleserfanen og forsvinner når fanen lukkes. Ingenting sendes til databasen. Eksporter refleksjonene om du vil ta vare på dem." },
  demo: { label: "Demodata", detail: "Demonstrasjonsmodus: fiktive refleksjoner som bare finnes i denne fanen." },
  minne: { label: "Ikke lagret", detail: "Du er logget inn, men har ikke gitt samtykke til lagring av refleksjoner. Det du skriver, finnes bare til du laster siden på nytt eller logger ut." },
  sky: { label: "Lagret privat i kontoen", detail: "Refleksjonene lagres i kontoen din i Hjerteakademiets database (Supabase) og er beskyttet av tilgangsregler, slik at bare du kan lese dem. De er ikke ende-til-ende-kryptert. Mentoren ser bare en refleksjon du selv deler." },
  utilgjengelig: { label: "Ikke aktivert", detail: "Muhāsabah er ennå ikke aktivert i databasen. Det du skriver, lagres ikke permanent før administrator har kjørt databaseoppdateringen." },
};

export function MuhasabahProvider({ children }) {
  const { auth, dataVersion } = useJourney();
  const sb = getSupabase();
  const [state, setStateRaw] = useState(() => (auth.status === "guest" ? loadGuestMu() : emptyMu()));
  const [mode, setMode] = useState(auth.status === "guest" ? "gjest" : "laster");
  const [sync, setSync] = useState({ status: "idle", error: null });
  const [pendingGuest, setPendingGuest] = useState(false);
  const stateRef = useRef(state);
  const modeRef = useRef(mode);
  const userRef = useRef(null);
  const prevStatus = useRef(auth.status);
  const queue = useRef([]);
  const running = useRef(false);
  const retry = useRef(null);

  const setState = useCallback((s) => { stateRef.current = s; setStateRaw(s); }, []);
  const setM = useCallback((m) => { modeRef.current = m; setMode(m); }, []);

  // ───────── Hvem er brukeren, og hvor lagres det? ─────────
  const userId = auth.isUser && auth.profile ? auth.profile.id : null;
  useEffect(() => {
    let live = true;
    const was = prevStatus.current;
    prevStatus.current = auth.status;
    queue.current = [];
    userRef.current = userId;
    if (auth.status === "loading") { setM("laster"); return undefined; }
    if (auth.status === "guest") {
      // Etter utlogging eller kontobytte skal ingen private refleksjoner bli liggende.
      if (was === "user") { clearGuestMu(); clearDemoMu(); }
      setState(loadGuestMu()); setM("gjest"); setPendingGuest(false);
      return undefined;
    }
    setPendingGuest(hasGuestMu());
    if (auth.mode === "demo") {
      const own = loadDemoMu() || (auth.profile && auth.profile.id === "demo-student" ? demoMu() : emptyMu());
      saveDemoMu(own); setState(own); setM("demo");
      return undefined;
    }
    setM("laster");
    loadMu(sb, userId).then((r) => {
      if (!live) return;
      setState(r.state);
      setM(!r.available ? "utilgjengelig" : r.state.consentAt ? "sky" : "minne");
      setSync({ status: "idle", error: null });
    }).catch(() => {
      if (!live) return;
      setState(emptyMu()); setM("minne");
      setSync({ status: "error", error: "Vi fikk ikke hentet refleksjonene dine. Kontroller nettforbindelsen og last siden på nytt." });
    });
    return () => { live = false; };
  }, [auth.status, auth.mode, userId, dataVersion, sb, setState, setM]); // eslint-disable-line react-hooks/exhaustive-deps

  // ───────── Lagringskø (bare innlogget med samtykke) ─────────
  const pump = useCallback(async () => {
    if (running.current || !sb) return;
    running.current = true;
    clearTimeout(retry.current);
    setSync({ status: "saving", error: null });
    while (queue.current.length) {
      const item = queue.current[0];
      if (item.uid !== userRef.current) { queue.current.shift(); continue; }
      try { await persistMu(sb, item.uid, item.op); queue.current.shift(); }
      catch (e) {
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
    const q = queue.current, k = keyOf(op);
    if (COALESCE.has(op.type)) for (let i = q.length - 1; i >= 1; i--) if (q[i].op.type === op.type && keyOf(q[i].op) === k) { q.splice(i, 1); break; }
    q.push({ op, uid: userRef.current });
    pump();
  }, [pump]);

  const dispatch = useCallback((op) => {
    const next = apply(stateRef.current, op);
    setState(next);
    const m = modeRef.current;
    if (m === "gjest") saveGuestMu(next);
    else if (m === "demo") saveDemoMu(next);
    else if (m === "sky") enqueue(op);
    // «minne» og «utilgjengelig»: bare i minnet, ikke lagret.
  }, [enqueue, setState]);
  const dispatchMany = useCallback((list) => list.forEach((o) => dispatch(o)), [dispatch]);

  // ───────── Samtykke til lagring ─────────
  const giveConsent = useCallback(() => {
    const op = ops.consent();
    const s = apply(stateRef.current, op);
    setState(s);
    if (modeRef.current === "demo") { saveDemoMu(s); return; }
    if (modeRef.current !== "minne") return;
    setM("sky");
    enqueue(op);
    // Lagre det som allerede er skrevet i denne økten.
    s.entries.forEach((e) => enqueue({ type: "entry/save", entry: e }));
    s.goals.forEach((g) => enqueue({ type: "goal/save", goal: g }));
  }, [enqueue, setState, setM]);

  const withdrawConsent = useCallback(async () => {
    const m = modeRef.current;
    if (m === "sky") { queue.current = []; await persistMu(sb, userRef.current, ops.withdraw()); setM("minne"); }
    if (m === "demo") saveDemoMu(emptyMu());
    if (m === "gjest") clearGuestMu();
    setState(emptyMu());
  }, [sb, setState, setM]);

  // ───────── Refleksjoner skrevet som gjest før innlogging ─────────
  const transferGuest = useCallback(() => {
    const g = loadGuestMu();
    const have = new Set(stateRef.current.entries.map((e) => e.id));
    g.entries.filter((e) => !have.has(e.id)).forEach((e) => dispatch({ type: "entry/save", entry: e }));
    const hg = new Set(stateRef.current.goals.map((x) => x.id));
    g.goals.filter((x) => !hg.has(x.id)).forEach((x) => dispatch({ type: "goal/save", goal: x }));
    clearGuestMu(); setPendingGuest(false);
  }, [dispatch]);
  const discardGuest = useCallback(() => { clearGuestMu(); setPendingGuest(false); }, []);

  // ───────── Mentor ─────────
  const listMentors = useCallback(async () => {
    if (modeRef.current === "demo") return DEMO_MENTORS;
    if (modeRef.current === "sky") return fetchMentors(sb);
    return [];
  }, [sb]);
  const loadShared = useCallback(async () => {
    if (auth.mode === "demo") return demoSharedForMentor();
    if (auth.mode === "cloud" && userId) return loadSharedForMentor(sb, userId);
    return {};
  }, [sb, auth.mode, userId]);

  const exportAll = useCallback(() => exportBundle(stateRef.current), []);
  const getState = useCallback(() => stateRef.current, []);

  const value = useMemo(() => ({
    state, getState, dispatch, dispatchMany, mode, storage: STORAGE[mode] || STORAGE.laster, sync,
    canStore: mode === "sky" || mode === "demo",
    canShare: (mode === "sky" || mode === "demo") && auth.isUser,
    needsConsent: mode === "minne",
    giveConsent, withdrawConsent, pendingGuest, transferGuest, discardGuest,
    listMentors, loadShared, exportAll,
  }), [state, getState, dispatch, dispatchMany, mode, sync, auth.isUser, giveConsent, withdrawConsent, pendingGuest, transferGuest, discardGuest, listMentors, loadShared, exportAll]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMuhasabah() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useMuhasabah må brukes inne i MuhasabahProvider");
  return v;
}
