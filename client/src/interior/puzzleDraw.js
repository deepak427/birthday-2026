import { COLORS, FONT, roundRect, fitText, drawLines, drawDoodles, drawPins } from './boardCanvas.js';
import { optionRect, feedbackTop } from './boardLayouts.js';

const fmt = (s) => {
  const t = Math.ceil(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** Draws the whole puzzle card for layout `L` (see boardLayouts.js) and puzzle state `s`. */
export function drawPuzzle(ctx, L, s) {
  const { cw, ch, pad } = L;
  const urgent = s.left <= 10 && !s.outcome && !s.checking;

  ctx.clearRect(0, 0, cw, ch);
  roundRect(ctx, 0, 0, cw, ch, 0, COLORS.paper);
  drawPins(ctx, cw, L.pinInset);
  drawDoodles(ctx, cw, ch);
  drawHeader(ctx, L, s, urgent);

  // timer bar
  roundRect(ctx, pad, L.barY, cw - pad * 2, L.barH, L.barH / 2, COLORS.barTrack);
  const frac = s.left / s.time;
  if (frac > 0) {
    roundRect(ctx, pad, L.barY, (cw - pad * 2) * frac, L.barH, L.barH / 2, urgent ? COLORS.barUrgent : COLORS.bar);
  }

  // question
  ctx.fillStyle = COLORS.ink;
  const q = fitText(ctx, s.question.text, cw - pad * 2, L.optTop - L.qTop - 20, { max: L.qMax, min: L.qMin, weight: 700 });
  drawLines(ctx, q.lines, pad, L.qTop, q.size);

  s.question.options.forEach((opt, i) => drawOption(ctx, L, s, i, opt));

  // feedback, or the dev-only answer hint
  const fbTop = feedbackTop(L);
  if (s.feedback) {
    ctx.fillStyle = s.outcome === 'correct' ? '#3c8f56' : s.checking ? COLORS.inkSoft : COLORS.barUrgent;
    const f = fitText(ctx, s.feedback, cw - pad * 2, L.fbH, { max: L.fbFont, min: Math.round(L.fbFont * 0.6), weight: 600 });
    drawLines(ctx, f.lines, pad, fbTop, f.size);
  } else if (s.hint >= 0) {
    drawHint(ctx, L, s.hint, fbTop);
  }
}

/** Subject chip (shortened if it would hit the clock) + countdown on the right. */
function drawHeader(ctx, L, s, urgent) {
  const { cw, pad } = L;
  const clock = `\u23F1 ${fmt(s.left)}`;
  const clockSize = urgent ? Math.round(L.clockFont * 1.12) : L.clockFont;
  ctx.font = `800 ${clockSize}px ${FONT}`;
  const clockW = ctx.measureText(clock).width;

  ctx.font = `700 ${L.chipFont}px ${FONT}`;
  let chip = `Day ${s.day} \u00B7 ${s.subject}`;
  const chipMax = cw - pad * 2 - clockW - 24;
  while (ctx.measureText(chip).width + L.chipH * 0.8 > chipMax && chip.length > 8) chip = `${chip.slice(0, -2)}\u2026`;
  const chipW = ctx.measureText(chip).width + L.chipH * 0.8;
  roundRect(ctx, pad, L.chipY, chipW, L.chipH, L.chipH / 2, COLORS.chip);
  ctx.fillStyle = COLORS.ink;
  ctx.textBaseline = 'middle';
  ctx.fillText(chip, pad + L.chipH * 0.4, L.chipY + L.chipH / 2 + 1);

  ctx.font = `800 ${clockSize}px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = urgent ? COLORS.barUrgent : COLORS.ink;
  ctx.fillText(clock, cw - pad, L.chipY + L.chipH / 2 + 1);
  ctx.textAlign = 'left';
}

function drawOption(ctx, L, s, i, text) {
  const { numR } = L;
  const o = optionRect(L, i);
  let fill = COLORS.card;
  let edge = COLORS.cardEdge;
  if (s.outcome === 'correct' && i === s.answer) [fill, edge] = [COLORS.right, COLORS.rightEdge];
  else if (s.checking && i === s.chosen) [fill, edge] = [COLORS.hover, COLORS.hoverEdge];
  else if (s.outcome && s.outcome !== 'error' && i === s.chosen) [fill, edge] = [COLORS.wrong, COLORS.wrongEdge];
  else if (i === s.hover) [fill, edge] = [COLORS.hover, COLORS.hoverEdge];
  const nudge = i === s.hover ? 6 : 0;
  const x = o.x + nudge;

  roundRect(ctx, x, o.y, o.w - nudge, o.h, o.h * 0.3, fill, edge);
  ctx.beginPath();
  ctx.arc(x + numR + 15, o.y + o.h / 2, numR, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.chip;
  ctx.fill();
  ctx.fillStyle = COLORS.ink;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.font = `800 ${L.numFont}px ${FONT}`;
  ctx.fillText(String(i + 1), x + numR + 15, o.y + o.h / 2 + 1);
  ctx.textAlign = 'left';
  const textX = x + numR * 2 + 32;
  const f = fitText(ctx, text, o.x + o.w - textX - 12, o.h - 6, { max: L.optFont, min: L.optMin, weight: 600 });
  const top = o.y + (o.h - f.lines.length * f.size * 1.3) / 2 + f.size * 0.12;
  drawLines(ctx, f.lines, textX, top, f.size);
}

/** Dev-only: dashed outline on the right option + a note under the options. */
function drawHint(ctx, L, i, top) {
  const o = optionRect(L, i);
  ctx.save();
  ctx.setLineDash([10, 8]);
  roundRect(ctx, o.x - 6, o.y - 6, o.w + 12, o.h + 12, o.h * 0.35, null, '#8b6bb8', 4);
  ctx.restore();
  const text = `\u{1F6E0} DEBUG: answer is option ${i + 1}`;
  const size = Math.round(L.fbFont * 0.85);
  ctx.font = `700 ${size}px ${FONT}`;
  roundRect(ctx, L.pad, top, ctx.measureText(text).width + 36, size * 1.7, size, '#ece4fb');
  ctx.fillStyle = '#6b4fa0';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, L.pad + 18, top + size * 0.88);
}
