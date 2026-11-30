import { CanvasTexture, TextureLoader, VideoTexture, SRGBColorSpace } from 'three';
import { VIDEO_DAYS } from '@/data/houses.js';

const loader = new TextureLoader();
const cache = new Map();
const VIDEO_WAIT_MS = 8000; // don't hold the loading screen longer than this for a video
const base = (day) => `day${String(day).padStart(2, '0')}`;

function placeholder(day) {
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 400;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffe3ec';
  ctx.fillRect(0, 0, 600, 400);
  ctx.fillStyle = '#ff7fa8';
  ctx.font = '120px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('\u{1F496}', 300, 200);
  ctx.fillStyle = '#4a3550';
  ctx.font = '600 30px system-ui';
  ctx.fillText(`Photo for day ${day} goes here`, 300, 290);
  ctx.font = '20px system-ui';
  ctx.fillText(`public/assets/photos/${base(day)}.webp`, 300, 330);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function loadImage(day) {
  return new Promise((resolve) => {
    loader.load(
      `/assets/photos/${base(day)}.webp`,
      (tex) => {
        tex.colorSpace = SRGBColorSpace;
        resolve(tex); // shown whole at its own aspect (see PhotoFrame.setPhoto)
      },
      undefined,
      () => resolve(placeholder(day)),
    );
  });
}

/**
 * Muted, looping, inline video (the game's music keeps playing). Resolves once its size is
 * known; falls back to the photo if the file is missing or can't be decoded.
 */
function loadVideo(day) {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous' });
    video.setAttribute('playsinline', '');
    video.setAttribute('muted', '');
    let settled = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const asTexture = () => {
      const tex = new VideoTexture(video);
      tex.colorSpace = SRGBColorSpace;
      tex.userData.isVideo = true;
      return tex;
    };
    // iOS may not fetch until play(); keep going after a while, the size is fixed up later.
    const timer = setTimeout(() => done(asTexture()), VIDEO_WAIT_MS);
    video.addEventListener('loadedmetadata', () => done(asTexture()), { once: true });
    video.addEventListener('error', () => {
      clearTimeout(timer);
      if (!settled) loadImage(day).then(done);
    }, { once: true });
    video.src = `/assets/photos/${base(day)}.mp4`;
    video.load();
  });
}

/** Photo or video for a day (cached): a texture for PhotoFrame.setPhoto. */
export function loadPhoto(day) {
  if (!cache.has(day)) cache.set(day, VIDEO_DAYS.includes(day) ? loadVideo(day) : loadImage(day));
  return cache.get(day);
}
