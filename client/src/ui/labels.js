export const isTouch = window.matchMedia('(pointer: coarse)').matches;

const TOUCH_LABEL = { confirm: 'Tap J', letter: 'Tap \u2709', balm: 'Tap \u{1F484}' };
const KEY_LABEL = { confirm: 'Press J', letter: 'Press D', balm: 'Hold J + D' };

/** How to trigger an action on this device, e.g. "Press J" (keyboard) / "Tap J" (phone button). */
export const label = (action) => (isTouch ? TOUCH_LABEL[action] : KEY_LABEL[action]);
