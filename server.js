const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

function loadTasks() {
  const file = path.join(__dirname, 'tasks', 'tasks.json');
  const raw = fs.readFileSync(file, 'utf-8');
  return JSON.parse(raw);
}

function todayKey() {
  const tz = 'Europe/Moscow';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find(p => p.type === 'year').value;
  const m = parts.find(p => p.type === 'month').value;
  const d = parts.find(p => p.type === 'day').value;
  return `${y}-${m}-${d}`;
}

app.get('/api/today', (req, res) => {
  const all = loadTasks();
  const key = req.query.date || todayKey();
  const day = all[key];
  if (!day) {
    const dates = Object.keys(all).sort();
    const fallback = dates.filter(d => d <= key).pop() || dates[0];
    return res.json({ date: fallback, fallback: true, ...all[fallback] });
  }
  res.json({ date: key, ...day });
});

app.get('/api/dates', (req, res) => {
  res.json(Object.keys(loadTasks()).sort());
});

app.get('/healthz', (req, res) => res.send('ok'));

app.listen(PORT, () => {
  console.log(`Brainstorm запущен на порту ${PORT}`);
});
