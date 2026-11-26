import { Mesh, SphereGeometry } from 'three';
import { config } from '@/core/config.js';
import { createWaterMaterial } from '@/rendering/WaterMaterial.js';
import { WATER_LEVEL } from './terrain.js';

export function createWater() {
  const material = createWaterMaterial();
  const mesh = new Mesh(new SphereGeometry(config.planetRadius + WATER_LEVEL, 96, 64), material);
  return { mesh, update: (dt) => (material.uniforms.uTime.value += dt) };
}
