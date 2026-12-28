// Siren on the portfolio: the watching eye, the eight-hour day, and the real thing on a button.
// The rules come from the app: one click means "I'm up", holding means "I'm busy", every dodge in a
// row takes longer and brings him back bigger, and getting up makes everything even again.
import { C, INK, MONSTERS, blob, creature, darting, drips, eyeball } from './art.js';

const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const now = () => performance.now() / 1000;

const HOLDS = [2, 5, 10, 20];
const BYES = ['Fine. I’m going. But I’ll be back.', 'Again? OK. But I’ll be back.', 'You said that last time. I’ll be back. Bigger.'];
// Word for word from the books, as in the app.
const LINES = [
  ['The eternal silence of these infinite spaces frightens me.', 'Blaise Pascal, Pensées, 1670'],
  ['As if you could kill time without injuring eternity.', 'Henry David Thoreau, Walden, 1854'],
  ['Oh, God, I did not know you were so big', 'Sojourner Truth, Narrative, 1850'],
  ['While they dream, they do not know that they dream.', 'Chuang Tzŭ, about 300 BC'],
  ['I’m nobody! Who are you? Are you nobody, too?', 'Emily Dickinson, Poems, 1891'],
  ['Who was I? What was I? Whence did I come? What was my destination?', 'Mary Shelley, Frankenstein, 1818'],
  ['the more we see, the more are we capable of seeing.', 'Maria Mitchell, astronomer, 1896'],
  ['I came like Water, and like Wind I go.', 'Omar Khayyam, Rubaiyat, tr. FitzGerald, 1859'],
];
const DARES = ['Go find something older than you.', 'Go stand under the sky. All of it.', 'Go touch three things that were once alive.', 'Go find the farthest thing you can see.', 'Go say hi to something with a heartbeat.', 'Go walk like you just got these legs.', 'Go look at a tree like it might look back.', 'Go up some stairs. Come back down different.'];

// Deals a shuffled deck, so nothing repeats until everything has been seen.
function dealer(items) {
  let deck = [];
  return () => {
    if (!deck.length) deck = items.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
    return deck.pop();
  };
}
const nextLine = dealer(LINES), nextDare = dealer(DARES);
// The green one opens, because the pink one gets lost on a pink page. Then the other five, then everyone again.
let line = [1, ...[0, 2, 3, 4, 5].map((i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map((p) => p[1])];
const deal = dealer(MONSTERS.map((_, i) => i));
const nextMonster = () => (line.length ? line.shift() : deal());

export function start(section) {
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/siren/siren.css';
  document.head.append(css);

  // ---- the eye in the section: opens as you arrive, then watches the pointer
  const eye = $('sirenEye'), drip = $('sirenDrip'), pet = $('sirenPet');
  let look = [0, 0], aim = null, opened = STILL ? 1 : 0, visible = false, timer = null;
  addEventListener('pointermove', (e) => {
    if (!visible) return;
    const r = eye.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2), d = Math.hypot(x, y) || 1, k = Math.min(1, d / 260);
    aim = [(x / d) * k, (y / d) * k];
  }, { passive: true });
  function paintEye(t) {
    const b = Math.floor(t * 8) + 1, to = aim ?? darting(t);
    look = look.map((v, i) => v + (to[i] - v) * (STILL ? 1 : 0.45));
    let s = blob(200, 200, 194, 176, b, 0.09, C.sun) + eyeball(200, 200, 138 + 3 * Math.sin(t * 5), t, b, look, C.slime);
    if (opened < 1) { // the lid lifts from fully shut
      const y = 350 - 310 * opened;
      s += `<clipPath id="sirenLid"><circle cx="200" cy="200" r="143"/></clipPath><path clip-path="url(#sirenLid)" d="M30 20H370V${y.toFixed(1)}Q200 ${(y + 40).toFixed(1)} 30 ${y.toFixed(1)}Z" fill="${C.pink}" stroke="${INK}" stroke-width="10"/>`;
      opened = Math.min(1, opened + 0.07);
    }
    eye.innerHTML = s;
  }
  function paintDrip(t) {
    const k = innerWidth < 700 ? 1.3 : 2.1, w = Math.max(320, drip.clientWidth) / k; // big, lazy drips
    drip.setAttribute('viewBox', `0 0 ${w} ${150 / k}`);
    drip.innerHTML = drips(t * 0.5, '#9fdcff', 4, 74, 21, w).replace('stroke-width="6"', `stroke-width="${7 / k}"`);
  }
  function paintPet(t) { pet.innerHTML = MONSTERS[4].draw(t, Math.floor(t * 8) + 1, false); }
  function tick() { const t = now(); paintEye(t); paintDrip(t); paintPet(t); }
  paintDrip(1); paintPet(1);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting; clearInterval(timer);
    if (visible) { tick(); if (!STILL) timer = setInterval(tick, 125); }
  }).observe(section);

  // ---- eight hours in a chair, and every time he turns up
  const day = $('sirenDay'), count = $('sirenCount'), pick = $('sirenPick');
  const irises = [C.slime, C.pink, C.sky, C.sun, C.plum, C.hot];
  function fillDay(work) {
    const n = Math.floor(480 / (work + 5));
    day.innerHTML = Array.from({ length: n }, (_, i) =>
      `<svg viewBox="-54 -54 108 108" style="left:${(((work + i * (work + 5)) / 480) * 100).toFixed(2)}%;animation-delay:${i * 45}ms" aria-hidden="true">${eyeball(0, 0, 46, i, i * 7 + 3, [Math.sin(i * 2.3), Math.cos(i * 1.7) * 0.7], irises[i % 6])}</svg>`).join('');
    count.textContent = n;
    pick.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.min === work)));
  }
  pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) fillDay(+b.dataset.min); });
  fillDay(30);

  // ---- set him off
  const go = $('sirenGo');
  let skips = 0, him = null;
  go.addEventListener('click', () => { if (!him) him = scream(nextMonster()); });

  function scream(i) {
    const m = MONSTERS[i], el = document.createElement('button'), tag = document.createElement('p');
    el.type = 'button'; el.className = `him from-${m.edge}`; el.innerHTML = '<span></span>';
    el.setAttribute('aria-label', 'Siren is screaming at you to get up. Press Enter to get up, or Escape to say you’re busy.');
    tag.className = `him-tag ${m.edge === 'bottom' ? 'up' : ''}`; tag.setAttribute('role', 'status');
    document.body.append(el, tag);
    const art = el.firstChild, holdFor = HOLDS[Math.min(skips, 3)], along = m.edge === 'right' || m.edge === 'left' ? 0.5 : 0.3 + Math.random() * 0.4;
    const t0 = now(), hint = `Click: I’m up. Hold: I’m busy.`;
    let p = 0, pressed = null, lastUp = 0, clicks = 0, leaving = false, size = -1;

    function place() { // bigger the longer you ignore him, and for every time you dodged
      const t = now() - t0, stage = Math.min(3, (t < 9 ? 0 : t < 20 ? 1 : 2) + Math.min(skips, 2));
      const h = Math.min(innerHeight * [0.46, 0.58, 0.7, 0.82][stage], (innerWidth * [0.62, 0.74, 0.86, 0.94][stage] * m.h) / m.w), w = (h * m.w) / m.h;
      if (Math.abs(h - size) < 1) return; size = h;
      const x = m.edge === 'right' ? innerWidth - w : m.edge === 'left' ? 0 : (innerWidth - w) * along;
      const y = m.edge === 'top' ? 0 : m.edge === 'bottom' ? innerHeight - h : (innerHeight - h) * along;
      Object.assign(el.style, { width: `${w}px`, height: `${h}px`, left: `${x}px`, top: `${y}px` });
    }
    function say(s) { if (tag.textContent !== s) tag.textContent = s; }
    function paint() {
      art.innerHTML = creature(now() - t0, i, p > 0.3 || leaving);
      el.style.setProperty('--sulk', leaving ? 0.4 : p);
    }
    function beat() {
      if (leaving) return;
      if (pressed && now() - pressed > 0.35) p += 0.05 / holdFor;
      else if (!pressed && clicks === 1 && now() - lastUp > 0.3) return up();      // one click, and no more coming
      else if (!pressed && now() - lastUp > 0.8) { p = 0; clicks = 0; }              // gave up halfway: he springs back
      say(p > 0 ? `Busy? Really? ${Math.max(1, Math.ceil(holdFor * (1 - p)))}` : hint);
      if (p >= 1) busy();
    }
    function done() {
      clearInterval(painter); clearInterval(beater); clearInterval(grower);
      removeEventListener('resize', place); removeEventListener('keydown', key); removeEventListener('pointerup', release); removeEventListener('pointercancel', release);
      el.remove(); tag.remove(); him = null;
    }
    function busy() {
      if (leaving) return;
      leaving = true; say(BYES[Math.min(skips, 2)]); skips++; paint();
      setTimeout(() => el.classList.remove('here'), STILL ? 0 : 1900);
      setTimeout(done, 2700);
      go.textContent = 'Set him off again'; go.focus({ preventScroll: true });
    }
    function up() {
      leaving = true; skips = 0;
      const r = el.getBoundingClientRect(), k = r.width / m.w;
      openBreak([r.left + m.eye[0] * k, r.top + m.eye[1] * k], () => { go.textContent = 'Set him off again'; go.focus({ preventScroll: true }); });
      setTimeout(done, STILL ? 0 : 600);
    }
    function release() { if (!pressed) return; if (now() - pressed < 0.35) { clicks++; if (clicks > 1) p += 0.2 / holdFor; } else clicks = 2; pressed = null; lastUp = now(); }
    function key(e) { if (e.key === 'Escape' && !leaving) busy(); }

    el.addEventListener('pointerdown', (e) => { if (e.button || leaving) return; e.preventDefault(); pressed = now(); });
    addEventListener('pointerup', release); addEventListener('pointercancel', release);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('click', (e) => { if (e.detail === 0 && !leaving) up(); }); // keyboard and screen readers
    addEventListener('keydown', key); addEventListener('resize', place);
    place(); paint(); say(hint);
    el.getBoundingClientRect(); el.classList.add('here'); el.focus({ preventScroll: true });
    const painter = setInterval(paint, STILL ? 1000 : 125), beater = setInterval(beat, 50), grower = setInterval(place, 1000);
    return { busy };
  }

  // Scroll well away from him and he takes the hint.
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && him) him.busy(); }, { rootMargin: '40% 0px' }).observe(section);
}

// ---- the break: fall in through his pupil, read one line, and the screen melts to black
function openBreak(at, closed) {
  const [line, who] = nextLine(), box = document.createElement('div');
  box.className = 'melt'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Siren’s break');
  box.innerHTML = `<div class="melt-page" style="--bg:${[C.sun, C.pink, C.slime, C.sky][line.length % 4]}"><svg viewBox="-110 -110 220 220" aria-hidden="true"></svg><p class="melt-line"></p><p class="melt-who"></p><p class="melt-dare"></p></div><canvas></canvas><p class="melt-dark">This is where your five minutes start. The real one waits until you’re back.</p><button type="button" class="melt-close">Back to the site</button>`;
  const page = box.firstChild, eye = page.firstChild, dark = box.querySelector('.melt-dark'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), close = box.lastChild;
  box.querySelector('.melt-line').textContent = line; box.querySelector('.melt-who').textContent = who; box.querySelector('.melt-dare').textContent = nextDare();
  document.body.append(box); document.documentElement.classList.add('melting');
  close.focus({ preventScroll: true });

  let over = false;
  const paint = () => { const t = now(); eye.innerHTML = eyeball(0, 0, 96, t, Math.floor(t * 8) + 1, darting(t), C.plum); };
  paint(); const painter = STILL ? null : setInterval(paint, 125);
  if (!STILL) {
    const where = ` at ${at[0]}px ${at[1]}px`, fall = (e, delay) => e.animate([{ clipPath: `circle(0${where})` }, { clipPath: `circle(150vmax${where})` }], { duration: 850, delay, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'both' });
    fall(box, 0); fall(page, 380);
  }
  const lights = () => { page.remove(); clearInterval(painter); g.fillStyle = '#0d0714'; g.fillRect(0, 0, cv.width, cv.height); dark.classList.add('on'); };
  function melt() {
    if (over) return;
    const W = (cv.width = innerWidth), H = (cv.height = innerHeight), N = W < 700 ? 8 : 16, cols = [C.hot, C.plum, '#0d0714'], seed = cols.map(() => Array.from({ length: N }, Math.random)), t0 = now();
    if (STILL) return lights();
    (function step() {
      if (over) return;
      const t = now() - t0; g.clearRect(0, 0, W, H);
      cols.forEach((c, k) => {
        const T = Math.max(0, t - k * 0.6), w = W / N, b = T * T * H * 0.14; let x = 0;
        g.fillStyle = c; g.beginPath(); g.moveTo(0, -60);
        for (let i = 0; i < N; i++) { const s = 0.55 + seed[k][i] * 0.75, y = T * T * H * 0.18 * s + T * H * 0.06; g.lineTo(x, b - 40); g.bezierCurveTo(x + w * 0.08, y + 40, x + w * 0.92, y + 40, x + w, b - 40); x += w; }
        g.lineTo(W, -60); g.fill();
      });
      t < 4.6 ? requestAnimationFrame(step) : lights();
    })();
  }
  const timer = setTimeout(melt, 8000);
  function leave() {
    if (over) return; over = true; clearTimeout(timer); clearInterval(painter); removeEventListener('keydown', key);
    document.documentElement.classList.remove('melting');
    const end = () => { box.remove(); closed(); };
    if (STILL) return end();
    box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' });
    setTimeout(end, 260); // a timer, because a paused animation never reports that it finished
  }
  function key(e) { if (e.key === 'Escape') leave(); else if (e.key === 'Tab') { e.preventDefault(); close.focus(); } }
  addEventListener('keydown', key); close.addEventListener('click', leave);
}
