import { ShaderMaterial, Color } from 'three';
import vertexShader from './shaders/water.vert.glsl';
import fragmentShader from './shaders/water.frag.glsl';
import { lighting } from './lighting.js';

/** Flat turquoise water with animated light streaks (no reflections). */
export function createWaterMaterial() {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new Color('#62d1cf') },
      uLight: { value: new Color('#b6f5ea') },
      uNight: lighting.night, // shared with the toon material
    },
  });
}
