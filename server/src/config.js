function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var ${name} (see server/.env.example)`);
  return value;
}

export const config = {
  mongoUri: required('MONGODB_URI'),
  dbName: process.env.MONGODB_DB || 'birthday',
  port: Number(process.env.PORT) || 8787,
  allowDebug: process.env.ALLOW_DEBUG === 'true',
  corsOrigin: process.env.CORS_ORIGIN || null,
  answerGraceMs: 4000, // network slack allowed after the puzzle's time limit
};
