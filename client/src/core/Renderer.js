import { WebGLRenderer, SRGBColorSpace } from 'three';
import { config } from './config.js';

export function createRenderer(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, config.maxPixelRatio));
  return renderer;
}

/** Portrait screens get a wider view, so the world doesn't feel cramped sideways. */
export const fovFor = (aspect) =>
  aspect >= 1 ? config.camera.fov : config.camera.fov + Math.min(18, (1 - aspect) * 30);

/**
 * Keeps renderer and camera in sync with the screen: window resizes, phone rotation,
 * mobile address bar showing/hiding, moving to a monitor with another pixel density.
 */
export function bindResize(renderer, camera) {
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, config.maxPixelRatio));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = fovFor(camera.aspect);
    camera.updateProjectionMatrix();
  };
  const vv = window.visualViewport;
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  vv?.addEventListener('resize', resize);
  resize();
  return () => {
    window.removeEventListener('resize', resize);
    window.removeEventListener('orientationchange', resize);
    vv?.removeEventListener('resize', resize);
  };
}
