const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'app', 'public')));

const DB = {
  host: '127.0.0.1',
  user: 'root',
  password: '',
  database: 'quality_detectives'
};

async function getDb() {
  return mysql.createConnection(DB);
}

app.post('/api/score', async (req, res) => {
  const { name, division, score, found, accuracy, elapsed_seconds } = req.body;
  if (!name || !division || score == null) return res.status(400).json({ error: 'Missing fields' });
  const db = await getDb();
  await db.execute(
    'INSERT INTO leaderboard (name, division, score, found, accuracy, elapsed_seconds) VALUES (?, ?, ?, ?, ?, ?)',
    [name, division, score, found, accuracy, elapsed_seconds]
  );
  await db.end();
  res.json({ ok: true });
});

app.get('/api/leaderboard', async (req, res) => {
  const db = await getDb();
  const [rows] = await db.execute(
    'SELECT name, division, score, found, accuracy FROM leaderboard ORDER BY score DESC LIMIT 20'
  );
  await db.end();
  res.json(rows);
});

(async () => {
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
  console.log('DB ready');
  app.listen(8080, () => console.log('Running at http://localhost:8080'));
})().catch(err => {
  console.error('Failed to connect to MySQL:', err.message);
  process.exit(1);
});
