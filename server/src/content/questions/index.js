import { ENGLISH } from './english.js';
import { QUANT } from './quant.js';
import { REASONING } from './reasoning.js';
import { BANKING } from './banking.js';

/** Time limit (seconds) per subject, roughly the pace of a real prelims section. */
const SUBJECTS = [
  { subject: 'English', time: 45, list: ENGLISH },
  { subject: 'Quantitative Aptitude', time: 90, list: QUANT },
  { subject: 'Reasoning', time: 75, list: REASONING },
  { subject: 'Banking Awareness', time: 30, list: BANKING },
];

/** The shared question bank (any house can draw any of these). Validated on build. */
export function buildQuestions() {
  const seen = new Set();
  return SUBJECTS.flatMap(({ subject, time, list }) =>
    list.map(({ id, ...q }) => {
      if (seen.has(id)) throw new Error(`questions: duplicate id ${id}`);
      seen.add(id);
      if (q.options.length !== 5 || !(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 5)) {
        throw new Error(`questions: ${id} needs 5 options and an answer index 0-4`);
      }
      return { _id: id, subject, time, ...q };
    }));
}
