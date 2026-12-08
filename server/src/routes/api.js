import { Router } from 'express';
import { config } from '../config.js';
import { route, parseDay, parseObjectId, parseChoice, HttpError } from '../http.js';
import { nowFor } from '../services/clock.js';
import * as game from '../services/game.js';

export const api = Router();

api.get('/state', route(async (req, res) => {
  res.json(await game.getState(nowFor(req)));
}));

api.post('/days/:day/attempts', route(async (req, res) => {
  res.status(201).json(await game.startAttempt(parseDay(req.params.day), nowFor(req)));
}));

api.post('/days/:day/celebrate', route(async (req, res) => {
  res.json(await game.celebrate(parseDay(req.params.day), nowFor(req)));
}));

api.post('/attempts/:id/answer', route(async (req, res) => {
  const choice = parseChoice(req.body?.choice ?? null);
  res.json(await game.answerAttempt(parseObjectId(req.params.id), choice));
}));

api.get('/days/:day/letter', route(async (req, res) => {
  res.json(await game.getLetter(parseDay(req.params.day)));
}));

api.get('/notes/:id', route(async (req, res) => {
  const id = String(req.params.id);
  if (!/^[a-z0-9-]{1,40}$/.test(id)) throw new HttpError(400, 'bad_note_id');
  res.json(await game.getNote(id));
}));

api.post('/balm', route(async (_req, res) => {
  res.json(await game.applyBalm());
}));

api.post('/rose', route(async (_req, res) => {
  res.json(await game.giveRose());
}));

api.post('/debug/reset', route(async (_req, res) => {
  if (!config.allowDebug) throw new HttpError(404, 'not_found');
  await game.resetProgress();
  res.json({ ok: true });
}));
