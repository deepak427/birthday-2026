import { ShaderMaterial, Vector2, Color } from 'three';
import vertexShader from './shaders/toon.vert.glsl';
import fragmentShader from './shaders/toon.frag.glsl';
import { createColorAtlas, swatchCoords } from './colorAtlas.js';
import { lighting } from './lighting.js';
import { SWATCH } from '@/data/palette.js';

let atlas;
let material;

/** All materials share one atlas texture; mood changes swap/modify it once. */
export const getAtlas = () => (atlas ??= createColorAtlas());

/** One shared toon material for the whole world (colors come from the atlas via UVs). */
export function getToonMaterial() {
  return (material ??= new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uAtlas: { value: getAtlas() },
      uLightDir: { value: lighting.direction },
      uWarm: { value: lighting.warm },
      uCool: { value: lighting.cool },
      uSteps: { value: 3 },
      uNight: lighting.night,
      uLampUV: { value: new Vector2(...swatchCoords(SWATCH.lampGlow)) },
      uGlassUV: { value: new Vector2(...swatchCoords(SWATCH.glass)) },
      uWindow: { value: new Color('#ffd98a') },
    },
  }));
}
