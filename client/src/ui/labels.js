export const isTouch = window.matchMedia('(pointer: coarse)').matches;

const TOUCH_LABEL = { confirm: 'Tap \u2726', letter: 'Tap \u2709', balm: 'Tap \u{1F484}' };
const KEY_LABEL = { confirm: 'Press J', letter: 'Press D', balm: 'Hold J + D' };

/** How to trigger an action on this device, e.g. "Press J" / "Tap ✦". */
export const label = (action) => (isTouch ? TOUCH_LABEL[action] : KEY_LABEL[action]);
