// backend/app.js
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const PDFDocument = require('pdfkit');

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const dbFile = path.join(__dirname, 'infra.db');
const db = new sqlite3.Database(dbFile);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_type TEXT,
    asset_name TEXT,
    region TEXT,
    latitude REAL,
    longitude REAL,
    base_risk INTEGER,
    pop_category TEXT,
    budget_category TEXT,
    priority_score REAL,
    status TEXT,
    inspector TEXT,
    note TEXT,
    payload_path TEXT,
    created_at DATETIME DEFAULT (datetime('now','localtime'))
  )`);
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

function calcPriority(baseRisk, popCategory, budgetCategory) {
  const popFactors = { small: 0.8, medium: 1.0, large: 1.2 };
  const budgetFactors = { high: 0.8, medium: 1.0, low: 1.3 };
  const pop = popFactors[popCategory] || 1.0;
  const budget = budgetFactors[budgetCategory] || 1.0;
  return Math.round(baseRisk * pop * budget * 100) / 100;
}

app.post('/api/upload', upload.single('payload'), (req, res) => {
  try {
    const body = req.body;
    const file = req.file;
    const payloadPath = file ? `/uploads/${file.filename}` : null;
    const baseRisk = Number(body.base_risk || 0);
    const priority = calcPriority(baseRisk, body.pop_category, body.budget_category);

    const stmt = db.prepare(`INSERT INTO incidents (asset_type, asset_name, region, latitude, longitude, base_risk, pop_category, budget_category, priority_score, status, inspector, note, payload_path) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    stmt.run(body.asset_type || 'unknown', body.asset_name || '', body.region || '', body.latitude || null, body.longitude || null, baseRisk, body.pop_category || 'medium', body.budget_category || 'medium', priority, 'new', body.inspector || '', body.note || '', payloadPath, function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, priority });
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/incidents', (req, res) => {
  const q = `SELECT * FROM incidents ORDER BY priority_score DESC, created_at DESC`;
  db.all(q, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/incidents/:id/status', (req, res) => {
  const id = req.params.id;
  const { status } = req.body;
  db.run(`UPDATE incidents SET status = ? WHERE id = ?`, [status, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ updated: this.changes });
  });
});

app.get('/api/report/:year', (req, res) => {
  const year = req.params.year;
  const q = `SELECT * FROM incidents WHERE strftime('%Y', created_at) = ? ORDER BY priority_score DESC`;
  db.all(q, [year], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const doc = new PDFDocument({ margin: 36 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="infra-report-${year}.pdf"`);
    doc.pipe(res);

    doc.fontSize(18).text(`Infrastructure Report — Fiscal Year ${year}`, { align: 'center' });
    doc.moveDown();

    rows.forEach((r, idx) => {
      doc.fontSize(12).text(`${idx + 1}. ${r.asset_type} / ${r.asset_name} (${r.region})`);
      doc.text(`   登録日: ${r.created_at} | スコア: ${r.priority_score} | ステータス: ${r.status}`);
      if (r.note) doc.text(`   備考: ${r.note}`);
      doc.moveDown(0.3);
      if (r.payload_path) doc.text(`   ロボットデータ: ${req.protocol}://${req.get('host')}${r.payload_path}`);
      doc.moveDown(0.7);
    });

    doc.end();
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
