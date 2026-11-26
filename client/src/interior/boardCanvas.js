/** Canvas drawing helpers for the in-world puzzle board (hand-made, pastel "notice board" look). */

export const COLORS = {
  paper: '#fff6e6',
  ink: '#4a3550',
  inkSoft: '#8a7590',
  chip: '#ffd3e2',
  card: '#ffffff',
  cardEdge: '#f1dccf',
  hover: '#ffe9f1',
  hoverEdge: '#ff9ec0',
  right: '#d7f5dc',
  rightEdge: '#5fbf7f',
  wrong: '#ffdede',
  wrongEdge: '#e85a5a',
  bar: '#6cc08b',
  barUrgent: '#e85a5a',
  barTrack: '#f1e3d6',
};

export const FONT = "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";

export function roundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** Splits text into lines that fit `maxWidth` (respects explicit newlines). */
export function wrapLines(ctx, text, maxWidth) {
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        out.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    out.push(line);
  }
  return out;
}

/** Largest font size (px) at which `text` fits in the box; returns { size, lines }. */
export function fitText(ctx, text, maxWidth, maxHeight, { max = 40, min = 18, weight = 600 } = {}) {
  for (let size = max; size >= min; size -= 2) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    const lines = wrapLines(ctx, text, maxWidth);
    if (lines.length * size * 1.3 <= maxHeight) return { size, lines };
  }
  ctx.font = `${weight} ${min}px ${FONT}`;
  return { size: min, lines: wrapLines(ctx, text, maxWidth) };
}

export function drawLines(ctx, lines, x, y, size) {
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * 1.3));
}

/** Little doodles in the corners so the board feels hand-decorated. */
export function drawDoodles(ctx, w, h) {
  ctx.font = `28px ${FONT}`;
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.45;
  ctx.fillText('\u2740', w - 40, h - 20);
  ctx.fillText('\u2661', 14, h - 20);
  ctx.globalAlpha = 1;
}

/** Two pushpins at the top edge, `inset` px from the sides. */
export function drawPins(ctx, w, inset = 46) {
  for (const x of [inset, w - inset]) {
    ctx.beginPath();
    ctx.arc(x, 30, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#ff7fa8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 4, 26, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}
