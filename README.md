# 🧠 Brainstorm

Веб-сервис «15 минут логики каждое утро». Заходишь, решаешь 5 задач за день — мозг включился, можно работать.

## Запуск локально

```bash
npm install
npm start
```

Откроется на `http://localhost:3000`. Сервис сам подберёт сегодняшнюю дату (часовой пояс — Europe/Moscow).

Чтобы проверить конкретный день:
```
http://localhost:3000/?  (откроется текущий)
```
Бэкенд: `GET /api/today?date=2026-05-22` — посмотреть задачу за конкретный день.

## Как устроены задачи

Все задания лежат в одном файле:

```
tasks/tasks.json
```

Формат: ключ — дата `YYYY-MM-DD`, значение — объект с `title`, `intro`, `puzzles[]`. Каждая задача:

```json
{
  "id": "уникальный_id",
  "type": "Логика",
  "question": "Текст задачи",
  "hint": "Подсказка (необязательно)",
  "answers": ["принимаемый ответ", "альтернативная форма"],
  "explanation": "Объяснение, показывается после решения"
}
```

Проверка ответа — нечувствительна к регистру, пробелам, кавычкам и букве ё.

## Раз в неделю — добавляем 7 дней вперёд

В `tasks/tasks.json` уже лежит первая неделя: **2026-05-20 → 2026-05-26** (среда → вторник).

Каждую среду добавляй новую неделю:
1. Открой `tasks/tasks.json`.
2. Добавь 7 новых ключей по датам.
3. `git commit -m "Неделя N: задачи на DD.MM — DD.MM" && git push`.
4. Render задеплоит автоматически (опция `autoDeploy: true` в `render.yaml`).

Если на сегодня задания нет — сервис покажет последнее доступное и предупредит об этом.

## Деплой: GitHub + Render

### 1. Залить на GitHub

```bash
cd /Users/artemtarianik/brainstorm
git init
git add .
git commit -m "Brainstorm — первая неделя"
git branch -M main
git remote add origin https://github.com/<ТВОЙ_АККАУНТ>/brainstorm.git
git push -u origin main
```

### 2. Подключить Render

1. Зайди на https://render.com → **New +** → **Web Service**.
2. Подключи свой GitHub-аккаунт, выбери репозиторий `brainstorm`.
3. Render автоматически подхватит `render.yaml`. Проверь параметры:
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. Нажми **Create Web Service**. Через 1-2 минуты получишь URL вида `https://brainstorm-XXXX.onrender.com`.

Дальше каждый `git push` в `main` будет триггерить автодеплой.

## Стек

- Node.js 18+ / Express
- Чистый HTML/CSS/JS на фронте, без сборки
- Все задачи статичны в JSON — изменения через PR/commit
