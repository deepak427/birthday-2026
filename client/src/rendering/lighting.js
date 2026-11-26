import { Vector3, Color } from 'three';

/** Light tints for day and night (warm = lit side, cool = shadow side). */
export const TINTS = {
  day: { warm: new Color('#fff2d6'), cool: new Color('#a2acdc') },
  night: { warm: new Color('#8e9ad8'), cool: new Color('#4a5594') },
};

/**
 * Shared light parameters read by the toon and water materials. Mutate in place
 * (the materials hold references): systems/DayNightSystem.js drives them outdoors.
 */
export const lighting = {
  direction: new Vector3(0.5, 0.8, 0.3).normalize(),
  warm: TINTS.day.warm.clone(),
  cool: TINTS.day.cool.clone(),
  night: { value: 0 }, // uniform object: 0 = day, 1 = full night (lamps and windows glow)
};

/** Day/night blend 0..1 for all lit materials. */
export function setNight(amount) {
  lighting.night.value = amount;
  lighting.warm.lerpColors(TINTS.day.warm, TINTS.night.warm, amount);
  lighting.cool.lerpColors(TINTS.day.cool, TINTS.night.cool, amount);
}
