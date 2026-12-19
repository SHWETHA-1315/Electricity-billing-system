# Current — Electricity Billing System

A responsive electricity billing dashboard with an Express API and PostgreSQL storage. It starts with no demo customers or bills. Dashboard totals and tables refresh after edits and poll the server every four seconds for changes from other browser sessions.

## Features

- Dashboard totals, recent bills, monthly consumption, and payment activity
- Customer and meter registration
- Meter reading validation and duplicate customer/month billing protection
- Configurable cumulative tariff slabs, fixed charge, and tax
- Bill history, due-date status, payment recording, and search filters
- CSV export and JSON backup
- PostgreSQL persistence and private API token protection

## Deploy to Vercel

1. Import `SHWETHA-1315/Electricity-billing-system` from the [Vercel New Project page](https://vercel.com/new).
2. Keep the project root as the repository root. Vercel detects the Express app in `server.js`.
3. Add a PostgreSQL database using a Vercel Marketplace integration such as Neon. Vercel Postgres is no longer available for new projects; integrations supply the connection string as an environment variable.
4. Add `DATABASE_URL` and `ADMIN_TOKEN` in the Vercel project settings for Production (and Preview if needed). Generate a private random `ADMIN_TOKEN` of at least 32 characters; do not commit it to Git.
5. Deploy, open the generated Vercel URL, and enter the same `ADMIN_TOKEN` when the app prompts.

## Run locally

Requirements: Node.js 20 or later and PostgreSQL. Set `DATABASE_URL` and a private `ADMIN_TOKEN`, then run:

```bash
npm install
```

Run `npm start` and open `http://localhost:10000`. The browser asks for `ADMIN_TOKEN` on first connection and remembers it for that browser profile.

## Data and privacy

Server data is stored in PostgreSQL. The API requires `ADMIN_TOKEN`; the browser keeps that token in local storage for the current site. Use **Settings → Download data (JSON)** to make a backup. Anyone with the shared admin token can access and edit this app's data, so share it only with trusted users.

## Demo tariff

The starting configurable tariff is ₹1.50 for the first 100 units, ₹2.50 for the next 100, ₹4 for the next 300, and ₹6 above 500 units, plus a ₹50 fixed charge. Tax is initially 0%. Change these in **Settings**.
