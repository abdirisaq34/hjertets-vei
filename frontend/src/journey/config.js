// Konfigurasjon av brukersystemet.
//
//  • REACT_APP_SUPABASE_URL og REACT_APP_SUPABASE_ANON_KEY: Supabase-prosjektet.
//    Anon-nøkkelen er offentlig etter Supabase sin modell (tilgangen styres av RLS),
//    men legges likevel i .env.local og ikke i GitHub. Service-role-nøkkelen skal
//    ALDRI brukes i frontend.
//  • REACT_APP_DEMO_MODE=true: tydelig merket demonstrasjonsmodus med fiktive data
//    (kun for den private forhåndsvisningen). Da opprettes ingen databaseforbindelse.
import { createClient } from "@supabase/supabase-js";

export const DEMO = process.env.REACT_APP_DEMO_MODE === "true";
const URL = (process.env.REACT_APP_SUPABASE_URL || "").trim();
const KEY = (process.env.REACT_APP_SUPABASE_ANON_KEY || "").trim();
export const CLOUD_CONFIGURED = !DEMO && !!URL && !!KEY;

let client = null;
export function getSupabase() {
  if (!CLOUD_CONFIGURED) return null;
  if (!client) {
    client = createClient(URL, KEY, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}
