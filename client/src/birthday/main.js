/**
 * /birthday: tap the envelope -> the flap opens, the letter rises out, our photo pops in
 * and the words appear one paragraph at a time. The letter comes from the server (notes).
 */
const BASE = import.meta.env.VITE_API_URL ?? '/api';
const FALLBACK = { title: 'Happy Birthday \u{1F49B}', photo: '/assets/photos/day02.webp', lines: ["The letter couldn't load right now. Check the internet and reload \u2661"] };
const FLOATERS = ['\u{1F497}', '\u{1F338}', '\u2728', '\u{1F496}', '\u{1F33C}'];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (id) => document.getElementById(id);

async function loadNote() {
  try {
    const res = await fetch(`${BASE}/notes/birthday`);
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } catch (err) {
    console.warn('[birthday] letter not loaded', err.message);
    return FALLBACK;
  }
}

function floatHearts() {
  const sky = document.querySelector('.bd-sky');
  const n = window.innerWidth < 600 ? 14 : 22;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    el.textContent = FLOATERS[i % FLOATERS.length];
    el.style.left = `${Math.random() * 100}%`;
    el.style.fontSize = `${14 + Math.random() * 16}px`;
    el.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
    el.style.animationDuration = `${11 + Math.random() * 10}s`;
    el.style.animationDelay = `${-Math.random() * 20}s`;
    sky.append(el);
  }
}

function fill(note) {
  $('title').textContent = note.title;
  $('photo').src = note.photo;
  const body = $('body');
  body.replaceChildren(...note.lines.map((line) => {
    const p = document.createElement('p');
    p.textContent = typeof line === 'string' ? line : line.text;
    if (line.style) p.classList.add(line.style); // 'question' | 'answer': highlighted
    return p;
  }));
}

async function open(note) {
  const page = document.body;
  page.classList.add('opening');
  await wait(1100); // seal pops, flap folds back, the paper peeks out
  page.classList.add('opened'); // the envelope drops away
  await wait(800);
  $('env').hidden = true;
  $('tap').hidden = true;
  const letter = $('letter');
  letter.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => letter.classList.add('show')));
  await wait(1100);
  for (const p of $('body').children) {
    p.classList.add('in');
    await wait(note === FALLBACK ? 0 : 750);
  }
  document.querySelector('.bd-sign').classList.add('in');
}

floatHearts();
const notePromise = loadNote().then((note) => {
  fill(note);
  return note;
});
$('env').addEventListener('click', async () => {
  $('env').disabled = true;
  open(await notePromise);
}, { once: true });
