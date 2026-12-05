import {
  Group, Mesh, PlaneGeometry, BoxGeometry, ShaderMaterial, PerspectiveCamera, WebGLRenderTarget,
} from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';
import { MIRROR, MIRROR_STAND, ROOM } from './layout.js';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = vec2(1.0 - uv.x, uv.y); // mirror image
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const fragmentShader = `
  uniform sampler2D uMap;
  uniform float uActive;
  varying vec2 vUv;
  void main() {
    vec3 idle = vec3(0.62, 0.81, 0.89); // linear (shows as a soft glassy blue)
    vec3 col = mix(idle, texture2D(uMap, vUv).rgb, uActive);
    float shine = smoothstep(0.05, 0.0, abs(vUv.x - vUv.y * 0.6 - 0.35)) * 0.22;
    gl_FragColor = vec4(col + shine, 1.0);
    #include <colorspace_fragment>
  }`;

/**
 * Wall mirror. While `active`, a camera at the wall looks at her face and the image is shown
 * mirrored on the glass, so she really sees herself apply lip balm.
 */
export class Mirror {
  constructor() {
    this.group = new Group();
    this.group.rotation.y = -Math.PI / 2; // hung on the right wall, glass facing -X (into the room)
    this.group.add(buildMesh([
      part(new BoxGeometry(1, 1, 1), 'wood', { scale: [MIRROR.w + 0.2, MIRROR.h + 0.2, 0.1] }),
    ]));

    this.target = new WebGLRenderTarget(256, 320);
    this.material = new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: { uMap: { value: this.target.texture }, uActive: { value: 0 } },
    });
    const glass = new Mesh(new PlaneGeometry(MIRROR.w, MIRROR.h), this.material);
    glass.position.z = 0.06; // plane faces +Z, toward the room
    this.group.add(glass);

    this.camera = new PerspectiveCamera(65, MIRROR.w / MIRROR.h, 0.05, 20);
    this.active = false;
    this.place();
  }

  /** Hangs it where the current room (layout.js) has its mirror. */
  place() {
    this.group.position.set(MIRROR.x, MIRROR.y, MIRROR.z);
    // Inside the right wall (back faces are culled), aimed at her face.
    this.camera.position.set(ROOM.halfW, 1.75, MIRROR.z);
    this.camera.lookAt(MIRROR_STAND.x, 1.7, MIRROR_STAND.z);
  }

  setActive(on) {
    this.active = on;
    this.material.uniforms.uActive.value = on ? 1 : 0;
  }

  /** Renders her reflection into the glass texture (call before the main render). */
  render(renderer, scene) {
    if (!this.active) return;
    this.group.visible = false;
    renderer.setRenderTarget(this.target);
    renderer.render(scene, this.camera);
    renderer.setRenderTarget(null);
    this.group.visible = true;
  }
}
