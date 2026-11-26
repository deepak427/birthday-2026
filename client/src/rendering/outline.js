import { Mesh, ShaderMaterial, BackSide } from 'three';

const cache = new Map();

function getOutlineMaterial(thickness, color) {
  const key = `${thickness}:${color}`;
  if (!cache.has(key)) {
    cache.set(
      key,
      new ShaderMaterial({
        side: BackSide,
        uniforms: { uThickness: { value: thickness } },
        vertexShader: `
          uniform float uThickness;
          void main() {
            vec3 p = position + normalize(normal) * uThickness;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `void main() { gl_FragColor = vec4(${hexToVec3(color)}, 1.0); }`,
      }),
    );
  }
  return cache.get(key);
}

function hexToVec3(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => (v / 255).toFixed(3);
  return `${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)}`;
}

/** Inverted-hull ink outline. Returns the same mesh for chaining. */
export function addOutline(mesh, thickness = 0.03, color = '#4a3550') {
  mesh.add(new Mesh(mesh.geometry, getOutlineMaterial(thickness, color)));
  return mesh;
}
