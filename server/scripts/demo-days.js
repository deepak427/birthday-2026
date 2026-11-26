/**
 * Dev demo: plays days 1..N through the running dev server (ALLOW_DEBUG=true) the way the
 * game would, and checks the photo + music files are served. Wipes progress before and after.
 * Usage: node scripts/demo-days.js 5
 */
const API = process.env.API ?? 'http://localhost:8787/api';
const SITE = process.env.SITE ?? 'http://localhost:5173';
const N = Number(process.argv[2] ?? 5);

async function call(method, path, { day, body } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (day) headers['x-debug-day'] = String(day);
  const res = await fetch(API + path, { method, headers, body: body && JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}
const head = async (url) => {
  try {
    const res = await fetch(url);
    return `${res.status} ${res.headers.get('content-type') ?? ''}`.trim();
  } catch {
    return 'unreachable (is `npm run dev` running?)';
  }
};

await call('POST', '/debug/reset');
console.log(`music  /assets/audio/bgm.mp3 -> ${await head(`${SITE}/assets/audio/bgm.mp3`)}`);
for (let day = 1; day <= N; day++) {
  const before = (await call('GET', '/state', { day })).data.days.map((d) => d.state[0]).join('');
  const { data: a } = await call('POST', `/days/${day}/attempts`, { day });
  const res = await call('POST', `/attempts/${a.attemptId}/answer`, { body: { choice: a.debugAnswer } });
  const letter = (await call('GET', `/days/${day}/letter`)).data;
  const photo = await head(`${SITE}/assets/photos/day${String(day).padStart(2, '0')}.webp`);
  console.log(`\nDay ${day}  [${before}] -> ${res.data.outcome}  (${a.subject})`);
  console.log(`  photo  ${photo}`);
  console.log(`  letter "${letter.title}": ${letter.lines?.[0]}`);
}
const after = (await call('GET', '/state', { day: N })).data.days.map((d) => d.state[0]).join('');
console.log(`\nAfter demo: [${after}]  (c = acquired, a = unlocked, l = locked)`);
await call('POST', '/debug/reset');
console.log('Progress reset again.');
