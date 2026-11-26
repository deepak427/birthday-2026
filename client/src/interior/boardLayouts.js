import { BOARD } from './layout.js';

/**
 * Puzzle layouts. `cw/ch` = canvas pixels, `w/h/y` = size and center height in the room,
 * `cols` = answer columns.
 * wide:  on the 3:2 board itself (laptops, tablets, desktops)
 * tall:  a portrait notice sheet over the board (portrait phones/tablets): big text and buttons
 * short: a wider sheet with answers in two columns (phones held sideways: little height)
 */
export const LAYOUTS = {
  wide: {
    cw: 1200, ch: 800, w: BOARD.w, h: BOARD.h, y: BOARD.y, cols: 1,
    pad: 56, pinInset: 46,
    chipY: 54, chipH: 52, chipFont: 30, clockFont: 44,
    barY: 124, barH: 16,
    qTop: 164, qMax: 40, qMin: 22,
    optTop: 380, optH: 58, optGap: 12, optFont: 28, optMin: 16, numFont: 24, numR: 19,
    fbFont: 28, fbH: 64,
  },
  tall: {
    cw: 810, ch: 1200, w: 2.7, h: 4.0, y: 2.4, cols: 1,
    pad: 40, pinInset: 34,
    chipY: 48, chipH: 64, chipFont: 36, clockFont: 54,
    barY: 136, barH: 20,
    qTop: 182, qMax: 52, qMin: 28,
    optTop: 520, optH: 100, optGap: 12, optFont: 44, optMin: 26, numFont: 34, numR: 28,
    fbFont: 34, fbH: 84,
  },
  short: {
    cw: 1400, ch: 760, w: 5.7, h: 3.1, y: BOARD.y, cols: 2,
    pad: 48, pinInset: 40, colGap: 16,
    chipY: 36, chipH: 60, chipFont: 34, clockFont: 50,
    barY: 112, barH: 18,
    qTop: 150, qMax: 46, qMin: 26,
    optTop: 340, optH: 92, optGap: 10, optFont: 38, optMin: 22, numFont: 32, numR: 26,
    fbFont: 34, fbH: 90,
  },
};

/** Picks the layout that stays readable on this screen. */
export function pickLayout(aspect, height) {
  if (aspect < 0.9) return LAYOUTS.tall;
  if (aspect >= 1.3 && height < 560) return LAYOUTS.short;
  return LAYOUTS.wide;
}

/** Canvas rect of answer `i` (0-4). With 2 columns the 5th answer spans the full width. */
export function optionRect(L, i) {
  const full = L.cw - L.pad * 2;
  if (L.cols === 1) return { x: L.pad, y: L.optTop + i * (L.optH + L.optGap), w: full, h: L.optH };
  const row = Math.floor(i / 2);
  const colW = (full - L.colGap) / 2;
  const last = i === 4;
  return {
    x: L.pad + (last ? 0 : (i % 2) * (colW + L.colGap)),
    y: L.optTop + row * (L.optH + L.optGap),
    w: last ? full : colW,
    h: L.optH,
  };
}

/** Top of the feedback line, below the last row of answers. */
export const feedbackTop = (L) => {
  const rows = L.cols === 1 ? 5 : 3;
  return L.optTop + rows * (L.optH + L.optGap) + 6;
};
