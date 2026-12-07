# Socialplanner

Een gedeelde contentkalender om samen Facebook- en Instagram-posts te plannen.

**Wat kan het?**
- Kalender (maand/week) — sleep posts naar een andere dag
- Ideeën zonder datum in een zijbalk, die je naar de kalender sleept
- Per post: tekst, platforms, datum/tijd, status, wie hem plaatst, interne notities
- Tekenteller en hashtag-teller (Instagram: max 2.200 tekens, 30 hashtags)
- Voorbeeldweergave zoals op Instagram en Facebook
- Afbeeldingen en video's uploaden
- Feedback/reacties per post
- "Zelf posten": tekst kopiëren, media downloaden, markeren als gepubliceerd
- Lijstweergave met filters
- E-mailherinnering vlak voordat een post online moet

Statussen: **Idee → Concept → Ter review → Goedgekeurd → Klaar om te posten → Gepubliceerd**.
Herinneringen gaan alleen uit voor posts met status *Goedgekeurd* of *Klaar om te posten*.

---

## Online zetten (± 30 minuten, eenmalig)

### 1. Supabase (database + inloggen + opslag)
1. Maak een gratis account op [supabase.com](https://supabase.com) en een nieuw project
   (regio: *West EU (Ireland)* of *Central EU (Frankfurt)*). Bewaar het databasewachtwoord.
2. Ga naar **SQL Editor**, plak de inhoud van `supabase/schema.sql` en klik **Run**.
3. Ga naar **Authentication → Sign In / Providers** en zet **Allow new users to sign up** **uit**.
   Zo kan alleen wie jij uitnodigt erin.
4. Ga naar **Project Settings → API** en noteer: *Project URL*, *anon public key* en *service_role key*.

### 2. Code op GitHub
Maak een nieuwe (privé) repository, bijv. `socialplanner`, en zet deze code erin.

### 3. Vercel (de website)
1. Log in op [vercel.com](https://vercel.com) met je GitHub-account → **Add New → Project** → kies de repository.
2. Vul bij **Environment Variables** in (zie ook `.env.example`):
   | Naam | Waarde |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL uit Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role key (geheim!) |
   | `RESEND_API_KEY` | zie stap 5 |
   | `CRON_SECRET` | een lange willekeurige tekst die je zelf verzint |
   | `APP_URL` | het adres van je app, bijv. `https://socialplanner.vercel.app` |
   | `HERINNERING_AFZENDER` | optioneel, zie stap 5 |
3. Klik **Deploy**. Je krijgt een adres zoals `https://socialplanner-xxx.vercel.app`.

### 4. Supabase koppelen aan je app-adres
In Supabase → **Authentication → URL Configuration**:
- **Site URL**: je Vercel-adres, bijv. `https://socialplanner.vercel.app`
- **Redirect URLs**: voeg `https://socialplanner.vercel.app/**` toe

### 5. Herinneringen per e-mail (optioneel, maar handig)
1. Maak een gratis account op [resend.com](https://resend.com) en maak een API key → zet die als `RESEND_API_KEY` in Vercel.
2. Zonder eigen domein kan Resend alleen mailen naar je eigen e-mailadres (afzender `onboarding@resend.dev`).
   Om naar het hele team te mailen: voeg in Resend je domein toe en zet bijv.
   `HERINNERING_AFZENDER=Socialplanner <planner@jouwdomein.nl>`.
3. Zet in GitHub → je repository → **Settings → Secrets and variables → Actions** twee secrets:
   `CRON_SECRET` (dezelfde als in Vercel) en `APP_URL` (je Vercel-adres).
   De workflow in `.github/workflows/herinneringen.yml` controleert dan elke 15 minuten of er iets
   binnen het komende uur gepost moet worden en mailt degene die de post plaatst (of anders het hele team).
   Test het via **Actions → Herinneringen versturen → Run workflow**.

### 6. Teamleden uitnodigen
Supabase → **Authentication → Users → Add user → Send invitation**, voor elk van de vier e-mailadressen.
Teamleden krijgen een mail, klikken op de link en stellen hun naam en wachtwoord in.

> De ingebouwde mailer van Supabase verstuurt maar een paar mails per uur. Voor 4 uitnodigingen is dat
> genoeg; komt er een niet aan, probeer het dan een uur later nog eens.

---

## Lokaal ontwikkelen

```bash
cp .env.example .env.local   # en vul de waarden in
npm install
npm run dev
```

Open http://localhost:3000. Zet in Supabase bij Redirect URLs ook `http://localhost:3000/**`.

## Techniek
- [Next.js](https://nextjs.org) (App Router, server actions) + Tailwind CSS
- [Supabase](https://supabase.com): Postgres, inloggen, bestandsopslag (privé bucket `media`)
- Alle tijden in Nederlandse tijd (Europe/Amsterdam), inclusief zomer- en wintertijd
- Beveiliging: alleen ingelogde teamleden kunnen data zien of wijzigen (row level security)

## Ideeën voor later (fase 2/3)
- Labels/campagnes en hashtag-sets
- Sjablonen
- Statistiekjes per week
- Automatisch publiceren via de Meta Graph API
