# Oppsett av innlogging og database (Supabase + Google)

Hjerteakademiet 2.0 bruker **Supabase** (Postgres, Auth og Row Level Security) med
**Google** som eneste innloggingsmetode. Begge kan settes opp på gratisplanene.
Ingen betalte tjenester er aktivert. Uten oppsettet fungerer akademiet fullt ut i
**gjestemodus** (midlertidig lagring i nettleseren), og innloggingsknappen er deaktivert
med en ærlig melding.

## 1. Opprett Supabase-prosjektet
1. Gå til supabase.com, logg inn og velg **New project** (Free plan).
2. Velg region nær brukerne (f.eks. *Stockholm / eu-north-1*), og lagre databasepassordet trygt.

## 2. Kjør migrasjonen
1. Åpne **SQL Editor → New query**.
2. Lim inn hele `supabase/migrations/20261212000000_hjerteakademi_brukersystem.sql` og trykk **Run**.
   Forventet resultat: «Success. No rows returned». Kjør den bare én gang i et nytt prosjekt.
   (Alternativt: `supabase link` og `supabase db push` med Supabase CLI.)
3. Migrasjonen oppretter 12 tabeller, RLS-regler, triggere og legger
   administratorkontoen inn i `mentor_allowlist`. Rollen gis automatisk første gang den
   Google-kontoen logger inn (kun når e-posten er bekreftet).
4. Migrasjonen gir selv de nødvendige API-rettighetene, og virker både med og uten
   Supabase sin «automatiske API-tilgang til nye tabeller» (anbefalt: av).
5. Kontroll (valgfritt), i en ny query:
   ```sql
   select tablename, rowsecurity from pg_tables where schemaname = 'public' order by 1;
   select * from public.mentor_allowlist;
   ```
   Du skal se 12 tabeller med `rowsecurity = true`, og én rad med rollen `admin`.

### 2b. Muhāsabah (Hjerteakademiet 3.0) – ny migrasjon
Gjelder et prosjekt der migrasjonen over allerede er kjørt (som `hjerteakademiet-dev`).
Muhāsabah består av **tre migrasjonsfiler som kjøres i denne rekkefølgen**. Ingen av dem
endrer eller sletter eksisterende data, og begge starter med `begin;` og slutter med
`commit;`. Lim inn hver fil hel i **SQL Editor → New query** og trykk **Run**. Ved feil rulles
hele filen tilbake.

| Fil | Innhold | Kjøres |
|---|---|---|
| `20261223000000_muhasabah.sql` | tabeller, kolonne, RLS, funksjoner (første versjon) | én gang |
| `20261223120000_muhasabah_samtykke_samtidighet.sql` | sletting ved tilbaketrukket samtykke (også direkte via API-et), fast låserekkefølge mot samtidig lagring, samtykkekrav i mentorreglene | etter den første; trygg å kjøre flere ganger |
| `20261224000000_muhasabah_samtykke_personvern.sql` | samtykkestatus kan ikke hentes for andre gjennom RPC; fast `search_path` for `touch_updated_at` | etter de to første; trygg å kjøre flere ganger |

**Oppgraderingsvei:**
- *Ny installasjon:* kjør alle tre filene, i rekkefølge.
- *Prosjekt der de to første er kjørt* (som `hjerteakademiet-dev`): kjør bare den tredje.
- *Prosjekt der bare den første er kjørt:* kjør den andre og den tredje.
- Den første filen skal ikke kjøres på nytt (den feiler da med «already exists» og rulles
  tilbake uten skade). Begge veier gir nøyaktig samme databaseskjema; dette er testet ved å
  sammenligne `pg_dump --schema-only`.
- Endringer i Muhāsabah-databasen legges alltid i en **ny** migrasjonsfil med senere
  tidsstempel. En fil som er kjørt i et prosjekt, endres ikke.

1. Ta gjerne en sikkerhetskopi først (Database → Backups), eller kjør i et testprosjekt.
2. Kjør filene som beskrevet over.
3. Til sammen legger de til kolonnen `user_state.muhasabah_consent_at` og tabellene
   `muhasabah_entries`, `muhasabah_goals` og `muhasabah_shares`, med RLS, eksplisitte
   `grant`-er, triggere og funksjonene `muhasabah_mentors()`, `muhasabah_withdraw()`,
   `muhasabah_consented()`, `muhasabah_has_consent()`, `muhasabah_lock_consent()` og
   `muhasabah_consent_withdrawn()`.
4. Kontroll:
   ```sql
   select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename like 'muhasabah%';
   ```
   Tre tabeller med `rowsecurity = true`. Sjekk også at oppgraderingen er kjørt:
   ```sql
   select count(*) from pg_trigger where not tgisinternal and tgname in
     ('muhasabah_entries_lock', 'muhasabah_goals_lock', 'user_state_muhasabah_withdrawn');
   ```
   Skal gi `3`. Til slutt: **Advisors → Security**.
5. Før migrasjonen er kjørt, viser appen «Muhāsabah er ennå ikke aktivert i databasen»
   for innloggede brukere og lagrer ingenting permanent. Resten av akademiet virker som før.

## 3. Google OAuth-klient (Google Cloud Console)
1. console.cloud.google.com → opprett et prosjekt (gratis).
2. **APIs & Services → OAuth consent screen**: velg *External*, appnavn
   «Dawah Teamets Hjerteakademi», støtte-e-post, og scopes `email`, `profile`, `openid`.
   Mens appen er i *Testing* kan bare testbrukere du legger til logge inn; velg
   *Publish app* når den skal brukes av alle.
3. **Credentials → Create credentials → OAuth client ID → Web application**.
   - *Authorized JavaScript origins*: adressen nettstedet kjører på (f.eks. `http://localhost:3000`).
   - *Authorized redirect URIs*: `https://<prosjekt-ref>.supabase.co/auth/v1/callback`
4. Kopier **Client ID** og **Client secret**.

## 4. Koble Google til Supabase
1. Supabase → **Authentication → Sign In / Providers → Google**: slå på, lim inn
   Client ID og Client secret. (Hemmeligheten lagres bare i Supabase – aldri i koden.)
2. **Authentication → URL Configuration**:
   - *Site URL*: nettstedets adresse (f.eks. `http://localhost:3000`).
   - *Redirect URLs*: legg til alle adresser appen kjører på, f.eks.
     `http://localhost:3000/**` og senere den endelige adressen.
3. Anbefalt: slå av **Email**-innlogging under Providers, så bare Google brukes.

## 5. Koble frontend til prosjektet
1. Kopier `frontend/env.example` til `frontend/.env.local`.
2. Fyll inn **Project URL** og **anon public key** fra *Project Settings → API*.
3. `cd frontend && yarn start`. Innloggingssiden er `/#/logg-inn`.

> Anon-nøkkelen er laget for å ligge i nettleseren; tilgangen styres av RLS.
> **Service-role-nøkkelen og Google-hemmeligheten skal aldri i frontend eller GitHub.**

## 6. Bekreft at alt virker
- Logg inn med Google → du sendes tilbake, ser navn og bilde, og en profil opprettes.
- Logg inn med administratorkontoen → menyvalget **Mentorpanel** vises.
- I Supabase: **Table editor → profiles** viser kontoen. `user_roles` har én rad for admin.

## Sikkerhetsmodell (kort)
- Hver bruker leser og skriver bare egne rader (RLS på alle tabeller).
- Administrator/mentor-rollen ligger i `user_roles`, som brukere ikke kan skrive til.
  Rollen settes av en trigger ut fra `mentor_allowlist` og bekreftet e-post.
  Frontend-koden, URL-en eller nettleserdata kan ikke gi tilgang.
- Mentoren får kun **lesetilgang**, og bare til kategorier eleven har samtykket til
  (`mentor_consent`). Private notater og bokmerker deles aldri. Tilbaketrukket samtykke
  virker umiddelbart.
- Gjester lagres aldri i databasen.
- **Muhāsabah:** refleksjoner lagres bare etter et eget samtykke (`muhasabah_consent_at`),
  atskilt fra mentorsamtykket. Bare eieren leser dem. Verken mentor- eller
  administratorrollen gir tilgang. En mentor ser bare en *ferdig* refleksjon som eleven har
  delt eksplisitt med nettopp den mentoren (`muhasabah_shares`), kun lesing. Sletting av
  delingen, å gjøre refleksjonen om til utkast, å miste mentorrollen eller at eleven trekker
  tilbake samtykket, stenger tilgangen umiddelbart. Data er beskyttet av RLS, men ikke
  ende-til-ende-kryptert.
- **Tilbaketrukket samtykke** sletter alle Muhāsabah-data i databasen, også når kolonnen
  `muhasabah_consent_at` settes til `null` direkte gjennom API-et (trigger). Lagring og
  tilbaketrekking låser i fast rekkefølge, så samtidig autolagring fra en annen fane eller
  enhet verken overlever tilbaketrekkingen eller gir deadlock.
- Flere mentorer senere: legg e-posten inn i `mentor_allowlist` med rollen `mentor`.

## Testing
- RLS-regler (55 + 52 Muhāsabah-påstander + 15 samtidighetspåstander, lokal PostgreSQL, kjøres både med og uten automatisk API-tilgang):
  `PGHOST=… PGPORT=… PGUSER=postgres supabase/tests/run.sh`
- Hele skymodusen gjennom appen: se `supabase/tests/e2e/README.md` (`cloud.e2e.mjs` og `muhasabah.e2e.mjs`).
