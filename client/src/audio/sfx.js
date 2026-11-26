/** Tiny synthesized sound effects (no audio files needed). Each takes (ctx, out). */

function tone(ctx, out, { f, to = f, dur = 0.15, type = 'sine', gain = 0.15, delay = 0 }) {
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(out);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const arpeggio = (ctx, out, notes, step, opts) =>
  notes.forEach((f, i) => tone(ctx, out, { f, delay: i * step, ...opts }));

export const SFX = {
  tick: (c, o) => tone(c, o, { f: 1100, to: 900, dur: 0.05, type: 'square', gain: 0.05 }),
  tickUrgent: (c, o) => tone(c, o, { f: 1500, to: 1200, dur: 0.07, type: 'square', gain: 0.09 }),
  unlock: (c, o) => {
    tone(c, o, { f: 600, to: 900, dur: 0.08, type: 'triangle', gain: 0.12 });
    arpeggio(c, o, [988, 1319, 1760], 0.07, { dur: 0.25, type: 'sine', gain: 0.1 });
  },
  door: (c, o) => tone(c, o, { f: 140, to: 70, dur: 0.6, type: 'sawtooth', gain: 0.06 }),
  whoosh: (c, o) => tone(c, o, { f: 300, to: 1400, dur: 0.35, type: 'triangle', gain: 0.07 }),
  thud: (c, o) => tone(c, o, { f: 130, to: 40, dur: 0.25, type: 'sine', gain: 0.3 }),
  success: (c, o) => arpeggio(c, o, [523, 659, 784, 1047, 1319], 0.1, { dur: 0.5, gain: 0.13 }),
  fail: (c, o) => arpeggio(c, o, [392, 330, 262], 0.18, { dur: 0.4, type: 'triangle', gain: 0.14 }),
  pop: (c, o) => tone(c, o, { f: 500, to: 1000, dur: 0.1, type: 'sine', gain: 0.14 }),
  unclip: (c, o) => tone(c, o, { f: 1800, to: 900, dur: 0.06, type: 'triangle', gain: 0.08 }),
  scratch: (c, o) => tone(c, o, { f: 2600, to: 2100, dur: 0.035, type: 'square', gain: 0.035 }),
  pin: (c, o) => tone(c, o, { f: 1500, to: 1300, dur: 0.05, type: 'triangle', gain: 0.1 }),
  /** Wood splintering: a heavy hit plus a quick burst of crackles. */
  crash: (c, o) => {
    tone(c, o, { f: 90, to: 35, dur: 0.4, type: 'sine', gain: 0.45 });
    tone(c, o, { f: 220, to: 60, dur: 0.3, type: 'sawtooth', gain: 0.12 });
    for (let i = 0; i < 7; i++) {
      const f = 500 + Math.random() * 1400;
      tone(c, o, { f, to: f * 0.5, dur: 0.05, type: 'square', gain: 0.05, delay: 0.02 + i * 0.035 });
    }
  },
  lockOpen: (c, o) => {
    tone(c, o, { f: 900, to: 700, dur: 0.05, type: 'square', gain: 0.1 });
    tone(c, o, { f: 220, to: 120, dur: 0.18, type: 'triangle', gain: 0.18, delay: 0.06 });
  },
};
