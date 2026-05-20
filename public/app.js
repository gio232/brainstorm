const state = {
  day: null,
  puzzles: [],
  index: 0,
  correct: 0,
  attempts: 0,
};

const el = (id) => document.getElementById(id);

function normalize(s) {
  return String(s)
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .replace(/[«»"'`]/g, '')
    .trim();
}

function checkAnswer(input, answers) {
  const u = normalize(input);
  if (!u) return false;
  return answers.some(a => normalize(a) === u);
}

async function loadDay() {
  const res = await fetch('/api/today');
  const data = await res.json();
  state.day = data;
  state.puzzles = data.puzzles;
  state.index = 0;
  state.correct = 0;
  state.attempts = 0;

  el('day-title').textContent = data.title;
  el('day-intro').textContent = data.intro || '';
  const fmt = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const d = new Date(data.date + 'T00:00:00');
  let metaText = `📅 ${fmt.format(d)} · ${data.puzzles.length} задач · ~15 минут`;
  if (data.fallback) {
    metaText += ' · (на сегодня задание ещё не добавлено, показано последнее доступное)';
  }
  el('meta').textContent = metaText;
}

function showPuzzle() {
  const p = state.puzzles[state.index];
  el('puzzle-type').textContent = p.type || 'Задача';
  el('puzzle-question').textContent = p.question;
  el('answer-input').value = '';
  el('answer-input').focus();
  el('hint-box').classList.add('hidden');
  el('hint-box').textContent = p.hint || '';
  el('hint-btn').classList.toggle('hidden', !p.hint);
  el('reveal-btn').classList.remove('hidden');
  el('reveal-btn').disabled = false;
  el('feedback').classList.add('hidden');
  el('explanation').classList.add('hidden');
  el('next-btn').classList.add('hidden');
  el('submit-btn').disabled = false;
  el('answer-input').disabled = false;

  const total = state.puzzles.length;
  el('progress-text').textContent = `Задача ${state.index + 1} из ${total}`;
  el('progress-fill').style.width = `${(state.index / total) * 100}%`;
}

function submitAnswer() {
  const p = state.puzzles[state.index];
  const input = el('answer-input').value;
  if (!input.trim()) return;
  state.attempts++;
  const ok = checkAnswer(input, p.answers);
  const fb = el('feedback');
  fb.classList.remove('hidden', 'ok', 'bad');
  if (ok) {
    state.correct++;
    fb.classList.add('ok');
    fb.textContent = '✓ Верно!';
    el('submit-btn').disabled = true;
    el('answer-input').disabled = true;
    el('explanation').textContent = p.explanation || '';
    el('explanation').classList.toggle('hidden', !p.explanation);
    el('next-btn').classList.remove('hidden');
    el('next-btn').focus();
  } else {
    fb.classList.add('bad');
    fb.textContent = '✗ Не то. Попробуй ещё или нажми «Показать ответ».';
  }
}

function revealAnswer() {
  const p = state.puzzles[state.index];
  const fb = el('feedback');
  fb.classList.remove('hidden', 'ok', 'bad');
  fb.classList.add('bad');
  fb.innerHTML = `Правильный ответ: <strong>${p.answers[0]}</strong>`;
  el('explanation').textContent = p.explanation || '';
  el('explanation').classList.toggle('hidden', !p.explanation);
  el('submit-btn').disabled = true;
  el('answer-input').disabled = true;
  el('reveal-btn').disabled = true;
  el('next-btn').classList.remove('hidden');
  el('next-btn').focus();
}

function nextPuzzle() {
  state.index++;
  state.attempts = 0;
  if (state.index >= state.puzzles.length) {
    showDone();
  } else {
    showPuzzle();
  }
}

function showDone() {
  el('puzzle-screen').classList.add('hidden');
  el('done-screen').classList.remove('hidden');
  el('progress-fill').style.width = `100%`;
  const total = state.puzzles.length;
  el('score-text').textContent =
    `Результат: ${state.correct} из ${total} ${state.correct === total ? '— идеально!' : ''}`;
}

function start() {
  el('intro-screen').classList.add('hidden');
  el('done-screen').classList.add('hidden');
  el('puzzle-screen').classList.remove('hidden');
  state.index = 0;
  state.correct = 0;
  state.attempts = 0;
  showPuzzle();
}

document.addEventListener('DOMContentLoaded', () => {
  loadDay();
  el('start-btn').addEventListener('click', start);
  el('submit-btn').addEventListener('click', submitAnswer);
  el('answer-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      if (el('next-btn').classList.contains('hidden')) submitAnswer();
      else nextPuzzle();
    }
  });
  el('hint-btn').addEventListener('click', () => {
    el('hint-box').classList.remove('hidden');
  });
  el('reveal-btn').addEventListener('click', revealAnswer);
  el('next-btn').addEventListener('click', nextPuzzle);
  el('restart-btn').addEventListener('click', start);
});
