import { Group, Mesh, BoxGeometry, PlaneGeometry, MeshBasicMaterial } from 'three';
import { part, buildMesh } from '@/world/builders/parts.js';

const box = new BoxGeometry(1, 1, 1);
const BORDER = 0.07;
/**
 * A small picture frame for the day 10 gallery. Fits a photo or video whole inside
 * `maxW` x `maxH` (no cropping); videos play muted and looping.
 */
export class GalleryFrame {
  constructor({ maxW, maxH, color = 'white' }) {
    Object.assign(this, { maxW, maxH, color });
    this.group = new Group();
    this.border = null;
    this.photo = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial());
    this.photo.position.z = BORDER / 2 + 0.005;
    this.group.add(this.photo);
    this.video = null;
  }

  /** `texture` from loadPhoto(). */
  set(tex) {
    this.pause();
    this.photo.material.map = tex;
    this.photo.material.needsUpdate = true;
    this.#fit(tex.image);
    if (tex.userData?.isVideo) {
      this.video = tex.image;
      if (!this.video.videoWidth) this.video.addEventListener('loadedmetadata', () => this.#fit(this.video), { once: true });
      this.video.play().catch(() => { /* stays on its first frame */ });
    }
  }

  pause() {
    this.video?.pause();
    this.video = null;
  }

  #fit(media) {
    const width = media?.videoWidth || media?.width || 1;
    const height = media?.videoHeight || media?.height || 1;
    const aspect = width / height;
    const [w, h] = aspect > this.maxW / this.maxH ? [this.maxW, this.maxW / aspect] : [this.maxH * aspect, this.maxH];
    this.photo.scale.set(w, h, 1);
    if (this.border) {
      this.group.remove(this.border);
      this.border.geometry.dispose();
    }
    this.border = buildMesh([part(box, this.color, { scale: [w + BORDER * 2, h + BORDER * 2, BORDER] })]);
    this.group.add(this.border);
  }
}
