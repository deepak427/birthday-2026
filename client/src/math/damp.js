/** Frame-rate independent exponential smoothing factor for lerp/slerp. */
export const damp = (lambda, dt) => 1 - Math.exp(-lambda * dt);
