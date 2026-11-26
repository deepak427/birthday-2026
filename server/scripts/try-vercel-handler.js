/**
 * Local check of the Vercel function (api/index.js): serves it on :8899 and calls /api/state.
 * Usage (from server/): node --env-file=.env scripts/try-vercel-handler.js
 */
import http from 'node:http';
import handler from '../../api/index.js';

const server = http.createServer((req, res) => handler(req, res));
server.listen(8899, async () => {
  try {
    const res = await fetch('http://localhost:8899/api/state');
    const data = await res.json();
    console.log(`GET /api/state -> ${res.status}, ${data.days?.length} days, states ${data.days?.map((d) => d.state[0]).join('')}`);
    const miss = await fetch('http://localhost:8899/api/nope');
    console.log(`GET /api/nope  -> ${miss.status}`);
  } catch (err) {
    console.error('FAILED', err.message);
    process.exitCode = 1;
  } finally {
    server.close();
    process.exit();
  }
});
