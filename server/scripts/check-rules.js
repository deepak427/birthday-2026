/**
 * End-to-end check of the house rules against a RUNNING dev server (ALLOW_DEBUG=true).
 * WARNING: wipes her progress (debug reset) before and after. Dev only.
 * Usage: node scripts/check-rules.js
 */
import { buildQuestions } from '../src/content/index.js';

const BASE = process.env.API ?? 'http://localhost:8787/api';
const bank = new Map(buildQuestions().map((q) => [q.text, q]));
let failures = 0;

async function call(method, path, { day, body } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (day) headers['x-debug-day'] = String(day);
  const res = await fetch(BASE + path, { method, headers, body: body && JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}
const states = async (day) => (await call('GET', '/state', { day })).data.days.map((d) => d.state[0]).join('');
function check(label, ok, detail = '') {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`);
}

await call('POST', '/debug/reset');
check('as day 3: days 1-3 unlocked, rest locked', (await states(3)) === 'aaalllllll', await states(3));
check('locked day 4 refuses a question', (await call('POST', '/days/4/attempts', { day: 3 })).status === 403);

// Several tries on one house: random questions from the bank, never repeated while unseen remain.
const seen = new Set();
const subjects = new Set();
let leaked = false;
for (let i = 0; i < 12; i++) {
  const { data } = await call('POST', '/days/2/attempts', { day: 3 });
  seen.add(data.question.text);
  subjects.add(data.subject);
  if ('answer' in data.question) leaked = true;
  await call('POST', `/attempts/${data.attemptId}/answer`, { body: { choice: null } });
}
check('12 tries on day 2 gave 12 different questions', seen.size === 12, `${seen.size} unique`);
check('questions come from several subjects', subjects.size >= 2, [...subjects].join(', '));
check('answer is never sent with the question', !leaked);
check('timeouts do not acquire anything', (await states(3)) === 'aaalllllll', await states(3));

// Wrong answer keeps it unlocked-not-acquired.
let { data: a } = await call('POST', '/days/1/attempts', { day: 3 });
const q1 = bank.get(a.question.text);
const wrong = await call('POST', `/attempts/${a.attemptId}/answer`, { body: { choice: (q1.answer + 1) % 5 } });
check('wrong answer -> wrong, correct option not revealed', wrong.data.outcome === 'wrong' && wrong.data.answer === undefined);
check('wrong answer does not acquire', (await states(3))[0] === 'a');
check('letter stays hidden until acquired', (await call('GET', '/days/1/letter')).status === 403);

// Correct answer acquires permanently.
({ data: a } = await call('POST', '/days/1/attempts', { day: 3 }));
const q2 = bank.get(a.question.text);
const right = await call('POST', `/attempts/${a.attemptId}/answer`, { body: { choice: q2.answer } });
check('correct answer -> correct', right.data.outcome === 'correct', right.data.explain);
check('day 1 is now acquired', (await states(3)) === 'caalllllll', await states(3));
check('acquired day gives no more questions', (await call('POST', '/days/1/attempts', { day: 3 })).status === 409);
check('the same attempt cannot be answered twice',
  (await call('POST', `/attempts/${a.attemptId}/answer`, { body: { choice: q2.answer } })).status === 409);
check('letter unlocked after acquiring', (await call('GET', '/days/1/letter')).status === 200);
check('acquired stays acquired on later days', (await states(9))[0] === 'c', await states(9));
check('acquired even before its unlock time (permanent)', (await states(1))[0] === 'c');
check('bad input rejected', (await call('POST', '/attempts/xyz/answer', { body: { choice: 1 } })).status === 400);
// Day 10: no question; arriving at the party acquires it, but only once it has opened.
check('birthday gives no question', (await call('POST', '/days/10/attempts', { day: 10 })).status === 409);
check('birthday party not before its day', (await call('POST', '/days/10/celebrate', { day: 9 })).status === 403);
check('only the birthday can be celebrated', (await call('POST', '/days/5/celebrate', { day: 10 })).status === 403);
check('arriving on the birthday acquires it', (await call('POST', '/days/10/celebrate', { day: 10 })).status === 200
  && (await states(10))[9] === 'c' && (await call('GET', '/days/10/letter')).status === 200);

await call('POST', '/debug/reset');
console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed (progress reset again).');
process.exitCode = failures ? 1 : 0;
