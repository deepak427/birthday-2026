import {
  Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, Raycaster, Vector2,
} from 'three';
import gsap from 'gsap';
import { wait } from '@/utils/async.js';
import { BOARD } from './layout.js';
import { LAYOUTS, pickLayout, optionRect } from './boardLayouts.js';
import { drawPuzzle } from './puzzleDraw.js';

/** One canvas + mesh per layout (wide board / tall sheet), created once. */
function createSurface(L, parent) {
  const canvas = document.createElement('canvas');
  canvas.width = L.cw;
  canvas.height = L.ch;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const mesh = new Mesh(new PlaneGeometry(L.w, L.h), new MeshBasicMaterial({ map: texture }));
  mesh.position.set(0, L.y - BOARD.y, 0.12); // in front of the curtain
  mesh.visible = false;
  parent.add(mesh);
  return { L, canvas, ctx: canvas.getContext('2d'), texture, mesh };
}

/**
 * The timed question, drawn on the room's back wall: on the board itself on wide screens,
 * on a pinned portrait sheet on narrow ones. Answer by tapping/clicking an option or 1-5.
 */
export class BoardPuzzle {
  constructor(view, audio, canvasEl) {
    this.view = view;
    this.audio = audio;
    this.canvasEl = canvasEl;
    this.surfaces = Object.fromEntries(
      Object.entries(LAYOUTS).map(([k, L]) => [k, createSurface(L, view.frame.group)]),
    );
    this.surface = this.surfaces.wide;
    this.raycaster = new Raycaster();
    this.pointer = new Vector2();
  }

  /** Picks the layout for the current screen; returns its rect for the camera to frame. */
  prepare() {
    const L = pickLayout(window.innerWidth / window.innerHeight, window.innerHeight);
    this.surface = Object.values(this.surfaces).find((s) => s.L === L);
    return { w: L.w, h: L.h, y: L.y };
  }

  /**
   * `puzzle` comes from the server without the answer. `check(choice)` asks the server
   * (choice 0..4, or null when time ran out) and returns { outcome, answer?, explain? }.
   * Resolves 'correct' | 'wrong' | 'timeout' | 'error' (server unreachable).
   */
  ask({ day, subject, time, question, debugAnswer }, check) {
    const { mesh } = this.surface;
    this.state = {
      day, subject, time, question, left: time, hover: -1, chosen: -1,
      outcome: null, answer: -1, feedback: '', checking: false,
      // Testing hint: sent only by a server with ALLOW_DEBUG=true, shown only in dev builds.
      hint: import.meta.env.DEV && Number.isInteger(debugAnswer) ? debugAnswer : -1,
    };
    mesh.visible = true;
    mesh.scale.set(1, 1, 1);
    this.#draw();
    gsap.from(mesh.scale, { x: 0.85, y: 0.85, duration: 0.5, ease: 'back.out(2)' });

    return new Promise((resolve) => {
      const start = performance.now();
      let lastSec = Math.ceil(time);

      const finish = async (choice) => {
        if (this.state.checking || this.state.outcome) return;
        clearInterval(timer);
        this.#unbind();
        Object.assign(this.state, { checking: true, chosen: choice ?? -1, hover: -1, feedback: 'Checking\u2026' });
        this.#draw();

        let result;
        try {
          result = await check(choice);
        } catch {
          result = { outcome: 'error' };
        }
        const { outcome } = result;
        Object.assign(this.state, { checking: false, outcome, answer: result.answer ?? -1 });
        this.state.feedback = {
          correct: `\u{1F389} ${result.explain ?? 'Correct!'}`,
          timeout: "\u23F0 Time's up!",
          wrong: 'Not quite\u2026 you can try again!',
          error: "Couldn't reach the server. Please try again.",
        }[outcome];
        this.#draw();
        if (outcome !== 'correct') {
          gsap.fromTo(mesh.position, { x: -0.08 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.25)' });
        }
        await wait(outcome === 'correct' ? 2.8 : outcome === 'error' ? 2.2 : 1.4);
        await gsap.to(mesh.scale, { x: 0.001, y: 0.001, duration: 0.3, ease: 'back.in(2)' });
        mesh.visible = false;
        resolve(outcome);
      };
      this.choose = (i) => finish(i);
      this.#bind();

      const timer = setInterval(() => {
        this.state.left = Math.max(0, time - (performance.now() - start) / 1000);
        const sec = Math.ceil(this.state.left);
        if (sec !== lastSec) {
          lastSec = sec;
          this.audio.sfx(this.state.left <= 10 ? 'tickUrgent' : 'tick');
        }
        this.#draw();
        if (this.state.left <= 0) finish(null);
      }, 100);
    });
  }

  #draw() {
    const { ctx, L, texture } = this.surface;
    drawPuzzle(ctx, L, this.state);
    texture.needsUpdate = true;
  }

  // ---- input: pointer on the 3D board + number keys ----

  #bind() {
    this.onKey = (e) => {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < 5) this.choose(i);
    };
    this.onMove = (e) => {
      if (e.pointerType === 'touch') return; // no hover on touch screens
      const i = this.#optionAt(e);
      this.canvasEl.style.cursor = i >= 0 ? 'pointer' : '';
      if (i !== this.state.hover) {
        this.state.hover = i;
        this.#draw();
      }
    };
    this.onDown = (e) => {
      const i = this.#optionAt(e);
      if (i >= 0) this.choose(i);
    };
    window.addEventListener('keydown', this.onKey);
    this.canvasEl.addEventListener('pointermove', this.onMove);
    this.canvasEl.addEventListener('pointerdown', this.onDown);
  }

  #unbind() {
    window.removeEventListener('keydown', this.onKey);
    this.canvasEl.removeEventListener('pointermove', this.onMove);
    this.canvasEl.removeEventListener('pointerdown', this.onDown);
    this.canvasEl.style.cursor = '';
  }

  /** Index of the option under the pointer, or -1. Each answer has a little extra tap slack. */
  #optionAt(e) {
    const { mesh, L } = this.surface;
    const r = this.canvasEl.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    mesh.updateWorldMatrix(true, false);
    this.raycaster.setFromCamera(this.pointer, this.view.camera);
    const hit = this.raycaster.intersectObject(mesh, false)[0];
    if (!hit?.uv) return -1;
    const x = hit.uv.x * L.cw;
    const y = (1 - hit.uv.y) * L.ch;
    const slack = L.optGap / 2;
    for (let i = 0; i < 5; i++) {
      const o = optionRect(L, i);
      if (x >= o.x - slack && x <= o.x + o.w + slack && y >= o.y - slack && y <= o.y + o.h + slack) return i;
    }
    return -1;
  }
}
