/**
 * Vercel entry: every /api/* request runs the game server's Express app as one function.
 * The game itself (client/dist) is served as static files by Vercel's CDN.
 * The MongoDB connection is created once per warm instance and reused.
 */
import { createApp } from '../server/src/app.js';
import { connect } from '../server/src/db.js';

const app = createApp();

export default async function handler(req, res) {
  try {
    await connect();
  } catch (err) {
    console.error('[api] MongoDB connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: 'db_unavailable' }));
    return;
  }
  return app(req, res);
}
