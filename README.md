# Tiny Planet

A cozy, cel-shaded birthday game on a tiny planet: 10 houses, one unlocks per day
(27 Nov to 6 Dec 2026, 00:00 IST). Pick the lock with her hair clip, solve the timed puzzle
inside, and the photo, song and letter appear.

## Run

```bash
npm install
npm run dev        # API on :8787 (MongoDB Atlas) + game on http://localhost:5173
```

The server needs `server/.env` (copy `server/.env.example`). Never commit `.env`.

Two databases in the same Atlas cluster:
- `birthday_dev`: local testing (`server/.env`). Break it as much as you like.
- `birthday`: her real one, used by the live site. Debug tools are always refused on it.

Dev-only testing (local `npm run dev`, `ALLOW_DEBUG=true`, test DB):
`?day=3` pretends days 1-3 are open, `&reset` wipes the TEST progress, `&hour=21` previews night,
and the puzzle board outlines the right answer. None of this works on the live site.
DB overview (read-only): `node --env-file=.env scripts/db-status.js` in `server/`.

Rule checks (dev server running; wipes progress): `node scripts/check-rules.js` in `server/`.
Unlock schedule check (read-only): `node --env-file=.env scripts/check-schedule.js` in `server/`.

## How it works

All rules live on the server (`server/`), backed by MongoDB:

| Collection | What                                                                 |
| ---------- | -------------------------------------------------------------------- |
| `days`     | unlock time and letter                                               |
| `questions`| the 50-question bank: subject, time limit, options, answer, explanation |
| `progress` | days she has acquired (permanent)                                    |
| `attempts` | every try: question, start time, deadline, her choice, outcome       |
| `player`   | when she last used lip balm                                          |

- Unlocks use the **server clock**, so her phone's date can't open days early.
- Questions are sent **without answers**; the server checks the answer and the time limit.
- Letters are only sent once that day is solved.

Door states: silver lock = not its day yet; gold lock = open but not solved (never tried,
wrong or timed out), she picks it with her hair clip; no lock = solved, opens by itself.

## Editing content

Question bank (50, shared by all houses): `server/src/content/questions/*.js`
(5 options, `answer` = index 0-4). Each try draws a random question she hasn't seen yet;
time limit per subject is set in `questions/index.js`. Letters: `server/src/content/letters.js`.
Dates: `server/src/content/index.js`. After editing, push them to the DBs (progress is kept):

```bash
npm run seed -w server -- --force                 # test DB
npm run seed -w server -- --force --db=birthday   # her real DB (live site)
```

Photos and songs: `client/public/assets/` (see the README there).
Characters, NPCs, houses: `client/src/data/`.

## Deploy on Vercel

- `vercel.json` builds the game (`client/dist`, served by Vercel's CDN) and sends `/api/*` to
  one function, `api/index.js`, which runs the Express app from `server/`.
- Environment variables (Vercel > Project > Settings > Environment Variables, Production):
  `MONGODB_URI`, `MONGODB_DB=birthday`. Do **not** set `ALLOW_DEBUG`.
- MongoDB Atlas > Network Access: allow `0.0.0.0/0` (Vercel has no fixed IPs).
- Content (questions, letters) lives in the DB: update it from your machine with
  `npm run seed -w server -- --force --db=birthday`; no redeploy needed.
- Check the function locally: `node --env-file=.env scripts/try-vercel-handler.js` in `server/`.

Any other Node host also works: `npm install && npm run build && npm start` (game + API on `$PORT`).

Controls: WASD/arrows to walk (also inside rooms), Shift run, drag to orbit, J pick lock / go outside,
D read the letter (at the table), hold J + D for lip balm (at the mirror), 1-5 or click to answer,
S next to him (from day 6, beside the start) = he carries her to today's house.
