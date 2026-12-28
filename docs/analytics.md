# Analytics (Umami Cloud)

The site can count visits with [Umami Cloud](https://cloud.umami.is), which works without cookies,
so there is no cookie banner.

**Analytics are off by default.** Without `NEXT_PUBLIC_UMAMI_WEBSITE_ID` no script is loaded, in any
environment. With it, every page loads `https://cloud.umami.is/script.js`.

| Variable | Needed | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Yes, to measure | Public, not a secret. Inlined at build time: redeploy after changing. |

## One-time setup

1. Create an account on [cloud.umami.is](https://cloud.umami.is) and choose the **EU** data region
   during setup.
2. Under **Websites**, add a website with domain `www.briankeetman.nl`.
3. Copy its website ID. Do not paste the tracking code itself: the site already adds the script.
4. In Vercel, open the project's **Settings → Environment Variables** and add
   `NEXT_PUBLIC_UMAMI_WEBSITE_ID` with that ID for **Production** only. If you add it to **Preview**
   or **Development** too, those visits count in the same statistics.
5. Redeploy. An existing deployment does not pick up the new value.
6. Visit https://www.briankeetman.nl and check that the visit appears in Umami.

To turn analytics off, remove the variable and redeploy.

## What is not measured

- Visitors whose browser sends **Do Not Track** (`data-do-not-track="true"` on the script).
- Visitors with an ad blocker that blocks Umami.
- Your own browser, after running `localStorage.setItem('umami.disabled', 1)` in the developer
  console on the site. Repeat this per browser and device.
- The Sanity Studio, which is a separate application.

## Code

`web/src/lib/analytics.ts` reads the variable, `web/src/components/umami-analytics.tsx` renders the
script and `web/src/app/layout.tsx` places it on every page. Test: `node --test scripts/analytics.test.mjs`.
