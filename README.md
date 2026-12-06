# Quality Detectives — Three-Level Edition

**Campaign:** Quality: Powering Performance.
**Tagline:** Observe. Identify. Improve.

A three-level spot-the-difference game for Sonovision Quality Week. Players go through Easy (static), Medium (animated), and Hard (3D) challenges, earning up to 1,500 points. Scores are saved to a local MySQL leaderboard.

---

## Prerequisites

Make sure the following are installed on your machine before starting:

| Tool | Version | Download |
|---|---|---|
| Node.js | v18 or higher | https://nodejs.org |
| npm | v9 or higher | Comes with Node.js |
| MySQL | v8 or higher | https://dev.mysql.com/downloads/ |

To verify your installations, run:

```sh
node -v
npm -v
mysql --version
```

---

## Project Structure

```
├── app/
│   └── public/          # All static game files (HTML, CSS, JS, assets)
├── server.js            # Express server — serves static files + MySQL API
├── package.json         # Node dependencies
└── README.md
```

---

## Step 1 — Clone or Extract the Project

If you downloaded a ZIP, extract it and open a terminal in the project folder:

```sh
cd "/path/to/Sonovision-Quality-Detectives-Three-Levels"
```

---

## Step 2 — Install Node Dependencies

```sh
npm install
```

This installs `express`, `mysql2`, and `cors`.

---

## Step 3 — Set Up MySQL

### 3a. Start MySQL

On macOS (Homebrew):
```sh
brew services start mysql
```

On Windows, start MySQL from the Services panel or run:
```sh
net start mysql
```

On Linux:
```sh
sudo systemctl start mysql
```

### 3b. Log in to MySQL

```sh
mysql -u root -p
```

### 3c. Create the database

```sql
CREATE DATABASE quality_detectives;
EXIT;
```

The `leaderboard` table is created **automatically** when the server starts for the first time. You do not need to create it manually.

---

## Step 4 — Configure the Database Connection

Open `server.js` and update the database credentials on lines 12–16:

```js
const DB = {
  host: 'localhost',
  user: 'root',
  password: 'your_mysql_password',   // ← change this
  database: 'quality_detectives'
};
```

If your MySQL user is not `root`, update the `user` field as well.

---

## Step 5 — Run the Server

```sh
npm start
```

You should see:

```
DB ready
Running at http://localhost:8080
```

---

## Step 6 — Open the Game

Open your browser and go to:

```
http://localhost:8080
```

> **Important:** Always use `http://localhost:8080`, not `file://`. The game uses ES modules and 3D assets that require HTTP.

---

## How It Works

1. Player clicks **START SESSION** — a dialog asks for their **name** and **division**
2. Player completes all three levels (Easy → Medium → Hard)
3. On the final results screen, the score is automatically saved to MySQL
4. The **leaderboard** loads below the results, showing the top 20 scores

Each player gets **one attempt per visit**. There is no PLAY AGAIN option.

---

## API Endpoints

The server exposes two endpoints used by the game:

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/score` | Save a player's score |
| `GET` | `/api/leaderboard` | Fetch top 20 scores |

### POST `/api/score` — Request body

```json
{
  "name": "Jane Smith",
  "division": "Quality",
  "score": 1200,
  "found": 12,
  "accuracy": 85,
  "elapsed_seconds": 143.5
}
```

---

## MySQL Table Schema

The table is auto-created on server start. For reference:

```sql
CREATE TABLE IF NOT EXISTS leaderboard (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100) NOT NULL,
  division        VARCHAR(100) NOT NULL,
  score           INT NOT NULL,
  found           INT NOT NULL,
  accuracy        INT NOT NULL,
  elapsed_seconds DECIMAL(6,1) NOT NULL,
  played_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

To view scores directly in MySQL:

```sql
USE quality_detectives;
SELECT name, division, score, found, accuracy, played_at
FROM leaderboard
ORDER BY score DESC;
```

---

## Stopping the Server

Press `Ctrl + C` in the terminal where the server is running.

---

## Troubleshooting

**`Error: connect ECONNREFUSED 127.0.0.1:3306`**
MySQL is not running. Start it using the commands in Step 3a.

**`Access denied for user 'root'@'localhost'`**
Wrong password in `server.js`. Update the `password` field in Step 4.

**`Unknown database 'quality_detectives'`**
You skipped Step 3c. Log in to MySQL and run `CREATE DATABASE quality_detectives;`.

**Port 8080 already in use**
Change the port at the bottom of `server.js`:
```js
const PORT = 8080; // change to e.g. 3000
```
Then visit `http://localhost:3000`.

**3D level fails to load**
The Hard level uses WebGL. Make sure you are using a modern browser (Chrome, Edge, Firefox) and that hardware acceleration is enabled in browser settings.

---

## Scoring Reference

| Level | Differences | Time | Max Points |
|---|---:|---:|---:|
| Easy | 3 | 45s | 300 |
| Medium | 5 | 60s | 500 |
| Hard | 7 | 120s | 700 |
| **Session** | **15** | **225s** | **1,500** |

Every correct unique finding = **100 points**. No negative scoring.
