import {
  Group, Mesh, BoxGeometry, PlaneGeometry, MeshBasicMaterial, CanvasTexture, SRGBColorSpace,
} from 'three';
import gsap from 'gsap';
import { part, buildMesh } from '@/world/builders/parts.js';
import { BOARD } from './layout.js';

const { w: W, h: H } = BOARD;

function coverTexture() {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fdf2e4';
  ctx.fillRect(0, 0, 480, 320);
  ctx.strokeStyle = '#f2cfa8';
  ctx.lineWidth = 6;
  ctx.setLineDash([14, 10]);
  ctx.strokeRect(14, 14, 452, 292);
  ctx.fillStyle = '#e8a3b8';
  ctx.font = '700 160px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 240, 170);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Cream paper with small hearts, shown beside portrait photos. */
function backingTexture() {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff6e6';
  ctx.fillRect(0, 0, 480, 320);
  ctx.fillStyle = '#f8c9d6';
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let y = 30; y < 320; y += 52) {
    for (let x = (y / 52) % 2 ? 50 : 24; x < 480; x += 52) ctx.fillText('\u2661', x, y);
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/**
 * The big board on the back wall. A curtain covers it while the puzzle is drawn on top;
 * solving rolls the curtain up to show her photo (whole, at its own aspect ratio).
 */
export class PhotoFrame {
  constructor() {
    this.group = new Group();
    this.group.position.set(BOARD.x, BOARD.y, BOARD.z);
    this.group.add(buildMesh([
      part(new BoxGeometry(1, 1, 1), 'wood', { scale: [W + 0.4, H + 0.4, 0.12] }),
    ]));

    // Soft paper behind the photo: fills the sides when the photo is portrait (e.g. 3:4).
    this.backing = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ map: backingTexture() }));
    this.backing.position.z = 0.065;

    // `holder` does the reveal "pop"; `photo` is sized to the picture's own aspect inside it.
    this.holder = new Group();
    this.holder.position.z = 0.07;
    this.photo = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: '#ffffff' }));
    this.holder.add(this.photo);

    // Curtain pivots at its top edge so it can roll up.
    const curtainGeo = new PlaneGeometry(W, H).translate(0, -H / 2, 0);
    this.questionCover = coverTexture();
    this.curtain = new Mesh(curtainGeo, new MeshBasicMaterial({ map: this.questionCover }));
    this.curtain.position.set(0, H / 2, 0.09);
    this.group.add(this.backing, this.holder, this.curtain);
  }

  /**
   * Fits the whole picture or video inside the board without cropping (any aspect).
   * A video starts playing (muted, looping) from the beginning.
   */
  setPhoto(texture) {
    this.#stopVideo();
    this.#fit(texture.image);
    this.photo.material.map = texture;
    this.photo.material.color.set('#ffffff');
    this.photo.material.needsUpdate = true;
    if (texture.userData?.isVideo) {
      const video = texture.image;
      this.video = video;
      if (!video.videoWidth) video.addEventListener('loadedmetadata', () => this.#fit(video), { once: true });
      video.currentTime = 0;
      video.play().catch(() => { /* muted inline video is allowed; if not, it stays on frame 1 */ });
    }
  }

  #fit(media) {
    const width = media?.videoWidth || media?.width || W;
    const height = media?.videoHeight || media?.height || H;
    const aspect = width / height;
    const margin = aspect < W / H ? 0.94 : 1; // a little paper border around portrait media
    const [pw, ph] = aspect > W / H ? [W, W / aspect] : [H * aspect, H];
    this.photo.scale.set(pw * margin, ph * margin, 1);
  }

  #stopVideo() {
    this.video?.pause();
    this.video = null;
  }

  /** Covered and empty: nothing of any photo can show (used when entering a room). */
  clear() {
    this.#stopVideo();
    this.photo.material.map = null;
    this.photo.material.color.set('#fff6e6');
    this.photo.material.needsUpdate = true;
    this.cover(true);
  }

  /** Stops a playing video (when she leaves the room); the picture stays as it is. */
  pauseMedia() {
    this.video?.pause();
  }

  /** The photo's own rect on the wall, so the camera can fill the screen with it. */
  photoRect() {
    return { w: this.photo.scale.x, h: this.photo.scale.y, y: BOARD.y };
  }

  /** What the curtain shows: the big "?" (default), or e.g. the day 10 birthday card. */
  setCoverArt(texture = null) {
    this.curtain.material.map = texture ?? this.questionCover;
    this.curtain.material.needsUpdate = true;
  }

  /** Instantly show/hide the curtain. */
  cover(on) {
    this.curtain.visible = on;
    this.curtain.scale.y = 1;
  }

  /** Curtain rolls up and the photo pops. */
  reveal() {
    return gsap
      .timeline()
      .to(this.curtain.scale, { y: 0.001, duration: 1.1, ease: 'power3.inOut' })
      .fromTo(this.holder.scale, { x: 0.94, y: 0.94 }, { x: 1, y: 1, duration: 0.6, ease: 'back.out(2)' }, '-=0.4')
      .then(() => (this.curtain.visible = false));
  }
}
