function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var ${name} (see server/.env.example)`);
  return value;
}

/** Her real database. Debug tools (time travel, reset, answer hints) never run against it. */
const PRODUCTION_DB = process.env.PRODUCTION_DB || 'birthday';
const dbName = process.env.MONGODB_DB || PRODUCTION_DB;
const wantsDebug = process.env.ALLOW_DEBUG === 'true';
if (wantsDebug && dbName === PRODUCTION_DB) {
  console.warn(`[config] ALLOW_DEBUG ignored: "${dbName}" is the production database. Use e.g. MONGODB_DB=${PRODUCTION_DB}_dev for testing.`);
}

export const config = {
  mongoUri: required('MONGODB_URI'),
  dbName,
  productionDb: PRODUCTION_DB,
  port: Number(process.env.PORT) || 8787,
  allowDebug: wantsDebug && dbName !== PRODUCTION_DB,
  corsOrigin: process.env.CORS_ORIGIN || null,
  answerGraceMs: 4000, // network slack allowed after the puzzle's time limit
};
