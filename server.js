const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'app', 'public')));
app.use(express.static(path.join(__dirname)));

const IS_PROD = process.env.NODE_ENV === 'production';

// ── Supabase (production) ─────────────────────────────────────────────────────
async function sbQuery(sql, params = []) {
  const { createClient } = require('@supabase/supabase-js');
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const { data, error } = await sb.rpc('run_sql', { query: sql, params });
  if (error) throw new Error(error.message);
  return data;
}

async function sbInsert(row) {
  const { createClient } = require('@supabase/supabase-js');
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const { error } = await sb.from('leaderboardDefect').insert(row);
  if (error) throw new Error(error.message);
}

async function sbSelect() {
  const { createClient } = require('@supabase/supabase-js');
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  const { data, error } = await sb.from('leaderboardDefect')
    .select('name,division,score,found,accuracy')
    .order('score', { ascending: false })
    .limit(20);
  if (error) throw new Error(error.message);
  return data;
}

// ── MySQL (local) ─────────────────────────────────────────────────────────────
async function getDb() {
  const mysql = require('mysql2/promise');
  return mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: process.env.DB_PASSWORD || '',
    database: 'quality_detectives'
  });
}

// ── API routes ────────────────────────────────────────────────────────────────
app.post('/api/score', async (req, res) => {
  try {
    const { name, division, score, found, accuracy, elapsed_seconds } = req.body;
    if (!name || !division || score == null) return res.status(400).json({ error: 'Missing fields' });
    if (IS_PROD) {
      await sbInsert({ name, division, score, found, accuracy, elapsed_seconds });
    } else {
      const db = await getDb();
      await db.execute(
        'INSERT INTO leaderboard (name, division, score, found, accuracy, elapsed_seconds) VALUES (?, ?, ?, ?, ?, ?)',
        [name, division, score, found, accuracy, elapsed_seconds]
      );
      await db.end();
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    let rows;
    if (IS_PROD) {
      rows = await sbSelect();
    } else {
      const db = await getDb();
      const [r] = await db.execute(
        'SELECT name, division, score, found, accuracy FROM leaderboard ORDER BY score DESC LIMIT 20'
      );
      await db.end();
      rows = r;
    }
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── Startup ───────────────────────────────────────────────────────────────────
(async () => {
  if (IS_PROD) {
    console.log('Production mode — using Supabase');
  } else {
    const db = await getDb();
    await db.execute(`
      CREATE TABLE IF NOT EXISTS leaderboard (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        division VARCHAR(100) NOT NULL,
        score INT NOT NULL,
        found INT NOT NULL,
        accuracy INT NOT NULL,
        elapsed_seconds DECIMAL(6,1) NOT NULL,
        played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await db.end();
    console.log('DB ready (MySQL)');
  }
  app.listen(process.env.PORT || 8080, () =>
    console.log(`Running at http://localhost:${process.env.PORT || 8080}`)
  );
})().catch(err => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});
