const express = require('express');
const path = require('node:path');
const crypto = require('node:crypto');
const { Pool } = require('pg');

const app = express();
const port = Number(process.env.PORT || 10000);
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
  max: 5,
  connectionTimeoutMillis: 10000,
});

app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname), { extensions: ['html'] }));
let databaseReady;
const ensureDatabase = () => databaseReady ||= initialize().catch(err => { databaseReady = null; throw err; });
app.use('/api', async (req, res, next) => {
  try { await ensureDatabase(); }
  catch (err) { console.error('Database initialization failed:', err.message); return res.status(503).json({ error: 'Database is unavailable. Check DATABASE_URL.' }); }
  if (req.path === '/health') return next();
  const expected = process.env.ADMIN_TOKEN;
  const supplied = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!expected) return res.status(503).json({ error: 'ADMIN_TOKEN is not configured.' });
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Invalid admin token.' });
  next();
});

async function initialize() {
  await pool.query(`CREATE TABLE IF NOT EXISTS app_state (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    state JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query(`INSERT INTO app_state (id, state)
    VALUES (1, '{"tariff":{"rates":[1.5,2.5,4,6],"fixed":50,"tax":0},"customers":[],"bills":[],"demoDataRemoved":true}'::jsonb)
    ON CONFLICT (id) DO NOTHING`);
}

app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch (err) { console.error('Health check failed:', err.message); res.status(503).json({ status: 'error', database: 'disconnected' }); }
});

app.get('/api/state', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT state FROM app_state WHERE id = 1');
    res.set('Cache-Control', 'no-store').json(rows[0]?.state || { tariff: { rates: [1.5, 2.5, 4, 6], fixed: 50, tax: 0 }, customers: [], bills: [] });
  } catch (err) { console.error('Read state failed:', err.message); res.status(500).json({ error: 'Could not read app data.' }); }
});

app.put('/api/state', async (req, res) => {
  const state = req.body;
  if (!state || !Array.isArray(state.customers) || !Array.isArray(state.bills) || !state.tariff || !Array.isArray(state.tariff.rates) || state.tariff.rates.length !== 4) {
    return res.status(400).json({ error: 'Invalid app state.' });
  }
  if (JSON.stringify(state).length > 1_800_000) return res.status(413).json({ error: 'App state is too large.' });
  try {
    await pool.query('INSERT INTO app_state (id, state, updated_at) VALUES (1, $1::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET state = EXCLUDED.state, updated_at = NOW()', [JSON.stringify(state)]);
    res.json({ saved: true });
  } catch (err) { console.error('Save state failed:', err.message); res.status(500).json({ error: 'Could not save app data.' }); }
});

app.use((_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

if (require.main === module) app.listen(port, '0.0.0.0', () => console.log(`Current billing app listening on ${port}`));

module.exports = app;
