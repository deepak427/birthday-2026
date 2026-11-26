import { config } from './config.js';
import { connect } from './db.js';
import { seedContent } from './seed/seed.js';
import { createApp } from './app.js';

try {
  await connect();
  const seeded = await seedContent(); // inserts missing content only; keeps progress
  console.log(`[server] content ok (days ${seeded.days}, questions ${seeded.questions} newly written)`);
  const server = createApp().listen(config.port, () => {
    console.log(`[server] http://localhost:${config.port}  (debug ${config.allowDebug ? 'ON' : 'off'})`);
  });
  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE'
      ? `[server] port ${config.port} is already in use (is the server already running in another terminal?)`
      : `[server] ${err.message}`);
    process.exit(1);
  });
} catch (err) {
  console.error('[server] failed to start:', err.message);
  process.exit(1);
}
