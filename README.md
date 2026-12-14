# Aurum Digital Hub: demo marketplace (Calstins Ltd)

A backend-free demo of a digital goods marketplace: storefront, customer wallet, automated API delivery
(simulated), manual orders, reseller API tester, and a full admin dashboard. All data is plain JavaScript
objects in `public/demo.js` and resets on refresh.

Built as a static-export Next.js app, so it deploys to Cloudflare Pages with no server.

## Demo logins
| Role | Email | Password |
| --- | --- | --- |
| Customer | amaka@demo.com | Demo@123 |
| Admin | admin@demo.com | Admin@123 |

The home page also has one-click "Customer dashboard" and "Admin dashboard" buttons.

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # writes the static site to ./out
```

## Deploy to Cloudflare Pages

**Option A: connect a Git repo (recommended, gives automatic redeploys)**
1. Push this folder to a GitHub repo.
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git.
3. Framework preset: Next.js (Static HTML Export).
4. Build command: `npm run build`
5. Build output directory: `out`
6. Environment variable: `NODE_VERSION` = `22`
7. Save and Deploy. Your link will look like `https://aurum-demo.pages.dev`.

**Option B: direct upload from your computer**
```bash
npm install
npm run build
npx wrangler pages deploy out --project-name aurum-demo
```

## Changing the demo
- Look and feel: `app/globals.css`
- Products, users, logic, screens: `public/demo.js` (the `DB` object at the top holds all sample data)
- Page title and description: `app/layout.js`

## Notes
- Static export means no API routes and no server code. That is intentional for the demo.
- Fonts load from Google Fonts. The page still works without them (system font fallback).
