# briankeetman.nl

Personal website of Brian Keetman - Full-stack developer & builder.

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Typography**: Bebas Neue (display) & Inter (body)
- **Deployment**: [Vercel](https://vercel.com)

## Getting Started

First, install dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
src/
├── app/              # Next.js App Router pages
│   ├── blog/         # Blog posts
│   ├── style/        # Style guide page
│   └── page.tsx      # Home page
├── components/       # React components
│   └── ui/           # UI components
└── lib/              # Utility functions
    └── posts.ts      # Blog post utilities
```

## Brand Colors

- **Brand Pink**: `#d5147b`
- **Brand Dark**: `#1a1919`
- **Brand Dark Light**: `#2a2a2a` (background)
- **Brand Light**: `#fdf2ff`

## Deployment

This project is deployed on [Vercel](https://vercel.com). The repository is connected to Vercel for automatic deployments on push to the `main` branch.

## Sanity Studio & Content Webhook

- Structure: `web/` (Next.js site) and `studio/` (standalone Sanity Studio).
- Revalidation endpoint: `web/src/app/api/revalidate/route.ts` (expects `SANITY_REVALIDATE_SECRET`).

Add a webhook in Sanity to purge the Next.js cache after publishing:
1. In Sanity Studio: Settings → API → Webhooks → “Create”.
2. URL: `https://<your-site>/api/revalidate` (or dev URL).
3. Method: POST, Body (JSON):
   ```json
   { "secret": "<same-as-SANITY_REVALIDATE_SECRET>", "type": "post", "slug": "{slug.current}" }
   ```
   Use `"type": "portfolio"` for portfolio items. Content-Type: `application/json`.
4. Trigger on publish/unpublish for `post` and `portfolio`.

## Analytics

Cookieless visitor statistics via Umami, off by default. Set
`NEXT_PUBLIC_UMAMI_WEBSITE_ID` (public, not a secret) in Vercel and redeploy to
turn them on. The script comes from Umami Cloud unless
`NEXT_PUBLIC_UMAMI_SCRIPT_URL` points to a self-hosted Umami. See [docs/analytics.md](docs/analytics.md).

## License

Private project - All rights reserved.

## Contactformulier

De homepage verstuurt via `POST /api/contact` en de Resend REST API. Zet
`RESEND_API_KEY` in Vercel (Brian) of lokaal in `web/.env.local`; zie
`web/.env.example`. Verifieer `send.briankeetman.nl` in Resend voordat je live
verstuurt. Afzender: `contact@send.briankeetman.nl`, ontvanger:
`info@briankeetman.nl`, Reply-To: het e-mailadres van de bezoeker.
Zonder sleutel verschijnt een foutmelding met het alternatieve e-mailadres.

Spamcontrole: honeypot, maximaal 16 KiB request body, veldvalidatie en vijf
pogingen per IP per tien minuten. De rate limit leeft alleen in het geheugen
van elke serverinstantie en reset bij herstart; op serverless is deze dus geen
gedeelde limiet. De proxy moet `x-forwarded-for` betrouwbaar overschrijven.

Lokaal testen zonder echte mail: start vanuit `web/` met
`RESEND_API_KEY=test CONTACT_EMAIL_MOCK=1 npm run dev -- --port 3100`.
Deze mock werkt uitsluitend in development, retourneert succes en logt alleen
het feit dat verzending is overgeslagen (geen berichtinhoud). Laat beide
variabelen weg om de ontbrekende-sleutelmelding te testen.

```sh
curl -i http://localhost:3100/api/contact -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"test@example.com","message":"Testbericht","topic":"Website"}'
```

Verwacht 200 in mockmodus of 503 zonder sleutel. Met `"website":"spam"`
verwacht je 200 zonder verzending; een ongeldig e-mailadres of leeg bericht
geeft 400. De zesde poging vanaf hetzelfde IP geeft 429. Herstart de server
tussen testgroepen om de limiet te resetten.
