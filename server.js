const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json({ limit: '50mb' }));

const DATA_FILE = path.join(__dirname, 'data.json');

function loadData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); }
  catch { return { settings: [], submissions: [] }; }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/data', (req, res) => {
  res.json(loadData());
});

app.post('/api/data', (req, res) => {
  const { key, value } = req.body;
  const data = loadData();
  if (key === 'tesla_site_settings') data.settings = value;
  else if (key === 'tesla_payment_submissions') data.submissions = value;
  saveData(data);
  res.json({ ok: true });
});

app.use((req, res, next) => {
  if (req.path === '/data.json' || req.path.startsWith('/data/')) return res.status(404).end();
  next();
});
app.use(express.static(__dirname, { index: false }));

app.get('*', (req, res) => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
  const data = loadData();
  const script = `<script>window.__DATA__=${JSON.stringify(data)};</script><script src="./sync.js"></script>`;
  const result = html.includes('<!--INJECT-->')
    ? html.replace('<!--INJECT-->', script)
    : html.replace('<script type="module"', script + '<script type="module"');
  res.send(result);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
