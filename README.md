# Current — Electricity Billing System

A responsive electricity billing dashboard with a Node.js API and PostgreSQL storage. It starts with no demo customers or bills. Dashboard totals and tables refresh after edits and poll the server every four seconds for changes from other browser sessions.

## Features

- Dashboard totals, recent bills, monthly consumption, and payment activity
- Customer and meter registration
- Meter reading validation and duplicate customer/month billing protection
- Configurable cumulative tariff slabs, fixed charge, and tax
- Bill history, due-date status, payment recording, and search filters
- CSV export and JSON backup
- PostgreSQL persistence and private API token protection

## Run locally

Requirements: Node.js 20 or later and PostgreSQL.

```bash
npm install
```

Set `DATABASE_URL` to your PostgreSQL connection string and set a private `ADMIN_TOKEN` (at least 32 random characters), then run:

```bash
npm start
```

Open `http://localhost:10000`. The browser will ask for `ADMIN_TOKEN` on first connection and remember it for that browser profile.

## Deploy on Render

1. Push the contents of this `electricity-billing` folder to a GitHub, GitLab, or Bitbucket repository.
2. Open [Render Blueprint](https://dashboard.render.com/blueprint/new) and connect that repository. Select this folder as the Blueprint root if it is inside a larger repository.
3. Review `render.yaml`. Render will provision the Node web service and PostgreSQL database.
4. Enter a private random value for `ADMIN_TOKEN` when prompted. Do not put the value in source control. A password manager can generate one.
5. Apply the Blueprint and wait for the `/api/health` check to pass. Open the service URL and enter the same token in the app.

The Blueprint uses the smallest paid persistent PostgreSQL plan. Render's free Postgres expires after 30 days, so the free plan is not suitable for keeping billing data long term. Check Render's current charges before applying the Blueprint.

## Data and privacy

Server data is stored in PostgreSQL. The API requires `ADMIN_TOKEN`; the browser keeps that token in local storage for the current site. Use **Settings → Download data (JSON)** to make a backup. Anyone with the shared admin token can access and edit this app's data, so share it only with trusted users.

## Demo tariff

The starting configurable tariff is ₹1.50 for the first 100 units, ₹2.50 for the next 100, ₹4 for the next 300, and ₹6 above 500 units, plus a ₹50 fixed charge. Tax is initially 0%. Change these in **Settings**.
