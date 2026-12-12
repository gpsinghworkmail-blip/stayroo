# Stayroo

Stays from local hosts. Hosts keep 91%, guests pay no booking fee.

Built with Next.js (website), Supabase (accounts, database, photos) and Vercel (hosting). All three have free plans that cover launch.

## Go live in 5 steps (about 30 minutes)

### 1. Buy the domain (about $15–25 a year)
- `.com.au` needs an ABN. Buy it from an Australian registrar such as VentraIP, Crazy Domains or GoDaddy AU.
- No ABN yet? Use `stayroo.au` or a `.com` for now. You can add the `.com.au` later.

### 2. Create the database (Supabase, free)
1. Sign up at https://supabase.com and click **New project**. Name it `stayroo`, pick region **Sydney**, save the database password somewhere safe.
2. Open **SQL Editor → New query**, paste everything in `supabase/schema.sql`, and click **Run**. It should say "Success".
3. Open **Project Settings → API** (or **Connect**) and copy the **Project URL** and the **anon public** key. You'll paste them in step 3.

### 3. Put the site online (Vercel, free)
1. Sign up at https://vercel.com with your GitHub account.
2. Click **Add New → Project**, pick the `stayroo` repo, and click **Import**.
3. Under **Environment Variables** add:
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL from step 2
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the anon public key from step 2
   - `NEXT_PUBLIC_SITE_URL` = `https://yourdomain` (e.g. `https://stayroo.com.au`)
4. Click **Deploy**. In a minute or two you get a working link like `stayroo.vercel.app`.

### 4. Connect your domain
1. In Vercel: **Project → Settings → Domains → Add**, type your domain.
2. Vercel shows one or two DNS records. Add them in your registrar's DNS settings. It usually works within an hour.

### 5. Turn on sign-in emails
1. In Supabase: **Authentication → URL Configuration**. Set **Site URL** to `https://yourdomain` and add `https://yourdomain/auth/callback` under **Redirect URLs** (add the `vercel.app` one too).
2. Supabase's built-in email only sends a few emails an hour. Before you invite people, set up proper email: sign up at https://resend.com (free for 3,000 emails a month), verify your domain, then in Supabase go to **Authentication → Emails → SMTP Settings** and paste Resend's SMTP details.

Done. Open your domain, sign in, and list your first place.

## What works
- Sign in with an emailed link (no passwords)
- Anyone can list a place, with photos and a map pin
- Search by place, dates, guests, type and price, with flexible dates (±1, ±3 days, any weekend in a month)
- Real map with price pins (OpenStreetMap)
- Saved stays (wishlist)
- Booking requests that hosts accept or decline. Accepting blocks those dates and declines clashing requests.
- Hosting dashboard, trips page
- Rewards: founding hosts pay 7% for their first 6 months (if they list before 30 Jun 2027), $50 first-stay credit, $25/$25 invite links
- Partner stays links (Booking.com, Agoda, Trip.com, Expedia). Add affiliate IDs in `PARTNERS` in `src/lib/shared.ts`.

Prices, credits and commission are worked out by the database, so nobody can change them from their browser.

## Not done yet
- **Payments.** No money is taken. Requests are free and Stayroo doesn't collect its 9% yet. Next step: Stripe Connect.
- **Emails for new requests** (hosts have to check Hosting for now).
- **Messaging** between host and guest after the first message.
- **Reviews**, ID checks, cancellation policies, insurance.
- Terms and Privacy pages are drafts. Get them checked before taking payments.

## Settings you might change
- Commission, credits, founding offer: `stayroo_cfg` and `founding_close` at the top of `supabase/schema.sql`, plus the matching numbers in `src/lib/shared.ts` (display only).
- Map tiles: OpenStreetMap's free tiles are fine at launch. For heavier traffic, set `NEXT_PUBLIC_MAP_TILES` and `NEXT_PUBLIC_MAP_ATTRIBUTION` to a provider such as MapTiler or Stadia Maps.

## Run it on your own computer (optional)
```
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```
