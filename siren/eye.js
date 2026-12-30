// The way in. The page looks like a plain pink page, but the whole window is an eye and that's its lid, the same
// flat lid with a sagging ink edge the app draws. Scroll, wait, click it or wave the mouse about, and it lifts.
// Keep scrolling and you go through the pupil. One canvas, and it only draws while something is changing.
import { C, INK, blob } from './art.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => v * v * (3 - 2 * v);
export const WAIT = 15, STIR = 2600; // seconds before it opens by itself; pixels of mouse waving that wake it
export function eye(head) {
  const $ = (s) => head.querySelector(s), stage = $('.stage'), copy = $('.copy'), link = $('.eye'), lid = $('.lid'), nav = $('nav'), hint = $('.hint'), tip = $('.tip'), inside = $('.inside');
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { alpha: false }); link.append(cv);
  let W, H, cx, cy, B, veins, raf = 0, last = 0, seen = true, want = 0, open = 0, waited = 0, stirred = 0, mouse = null, aim = [0, 0], look = [0, 0], shape = -1, iris;
  const path = (r, seed) => new Path2D(blob(0, 0, r, r, seed, .05, '').match(/d="([^"]+)/)[1]);
  function size() {
    W = stage.clientWidth; H = stage.clientHeight; const k = Math.min(devicePixelRatio, 1.5), tall = W < H * .8;
    cv.width = W * k; cv.height = H * k; cv.k = k; cx = W / 2; cy = H * .53; B = tall ? W * .85 : Math.min(W, H) * .66; iris = [1, 2, 3, 4].map((s) => path(B * .47, s));
    let d = ''; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + .3, p = (r, o) => `${cx + Math.cos(a + o) * W * .56 * r} ${cy + Math.sin(a + o) * H * .56 * r}`; d += `M${p(1.1, 0)}L${p(.86, .1)}L${p(.7 + i % 3 * .04, 0)}`; } veins = new Path2D(d); kick();
  }
  // Where the lid's edge is: below the window when shut, a band across the top when open.
  const edge = (o) => [H + 40 + (44 - H) * o, H * .1 * (1 - o * .75)];
  function draw(o, z, px, py, n) {
    const k = cv.k, w = clamp(B * .036, 9, 22); g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK;
    if (o <= 0) { g.fillStyle = C.pink; g.fillRect(0, 0, W, H); return; }
    g.fillStyle = C.bone; g.fillRect(0, 0, W, H); g.transform(z, 0, 0, z, px - px * z, py - py * z);
    if (z < 6) { g.strokeStyle = C.hot; g.lineWidth = w * .8; g.stroke(veins); g.strokeStyle = INK; }
    g.save(); g.translate(px, py); g.fillStyle = C.sky; g.lineWidth = w; const i = iris[Math.floor(n / 170) % 4]; g.fill(i); g.stroke(i); g.restore();
    const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; dot(px, py, B * .24, INK); dot(px - B * .16, py - B * .18, B * .1, '#fff');
    if (z < 3) { const [e, sag] = edge(o); g.fillStyle = C.pink; g.lineWidth = w; g.beginPath(); g.moveTo(-W * .1, -H); g.lineTo(W * 1.1, -H); g.lineTo(W * 1.1, e); g.quadraticCurveTo(cx, e + sag * 2, -W * .1, e); g.closePath(); g.fill(); g.stroke(); }
  }
  function frame(n) {
    raf = 0; const dt = Math.min(.05, (n - last) / 1000); last = n; const p = clamp((scrollY - head.offsetTop) / Math.max(1, head.offsetHeight - H));
    open = want > open ? Math.min(want, open + dt * 1.6) : Math.max(want, open - dt * 2.4);
    const o = Math.max(ease(clamp(p / .3)), ease(open)), zoom = clamp((p - .3) / .5), z = Math.exp(Math.log(Math.hypot(W, H) / 2 / (B * .24) * 1.2) * ease(zoom)), hold = 1 - ease(clamp(zoom * 4));
    let still = open === want; look = look.map((v, i) => { const to = aim[i] * hold, d = to - v; if (Math.abs(d) < .004) return to; still = false; return v + d * Math.min(1, dt * 10); });
    const px = cx + look[0] * W * .16, py = cy + look[1] * H * .13, inn = ease(clamp((p - .72) / .14)), key = [o, z, px, py].map((v) => v.toFixed(3)).join();
    if (key !== shape && zoom < 1) { shape = key; draw(o, z, px, py, n); }
    link.style.visibility = zoom >= 1 ? 'hidden' : ''; link.style.pointerEvents = zoom > .1 ? 'none' : '';
    lid.style.height = zoom > .02 ? 0 : clamp(edge(o)[0], 0, H) + 'px'; lid.ariaLabel = o > .5 ? 'Close the eye' : 'Open the eye';
    // The title is printed on the lid, so it rides up with it.
    copy.style.transform = `translate(-50%,-50%) translateY(${(edge(o)[0] - edge(0)[0]).toFixed(1)}px)`; copy.style.visibility = o > .97 ? 'hidden' : '';
    nav.style.opacity = Math.max(1 - clamp((o - .04) * 8), clamp((o - .85) * 8)) * (1 - clamp(zoom * 5)); nav.style.visibility = zoom > .2 ? 'hidden' : '';
    hint.style.opacity = o > .02 ? 0 : 1; tip.style.opacity = o > .9 && zoom < .05 ? 1 : 0; inside.style.opacity = inn; inside.style.transform = `translateY(${((1 - inn) * 40).toFixed(1)}px)`;
    if (!still) kick();
  }
  function kick() { if (raf || !seen) return; if (performance.now() - last > 60) last = performance.now() - 16; raf = requestAnimationFrame(frame); }
  const top = () => scrollY - head.offsetTop < 4, busy = () => copy.querySelector('a:hover,a:focus-visible');
  const wake = (on) => { want = on ? 1 : 0; waited = on ? 0 : -Infinity; stirred = 0; kick(); }; // once you've shut it, only you can open it
  lid.addEventListener('click', () => { if (!top()) { wake(false); scrollTo({ top: head.offsetTop }); } else wake(!want); });
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', size);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !seen) return; const n = performance.now();
    if (mouse) { stirred = Math.max(0, stirred - (n - mouse[2]) * .5) + Math.hypot(e.clientX - mouse[0], e.clientY - mouse[1]); if (!want && stirred > STIR && top() && !busy()) wake(true); }
    mouse = [e.clientX, e.clientY, n]; aim = [clamp((e.clientX - cx) / (W / 2), -1, 1), clamp((e.clientY - cy) / (H / 2), -1, 1)]; if (want || scrollY > 4) kick();
  }, { passive: true });
  setInterval(() => {
    if (document.hidden || !seen) return;
    if (!want && top() && !busy() && ++waited >= WAIT) wake(true);
    // Left alone, it glances about every few seconds and rests in between.
    if (want && Math.random() < .4 && (!mouse || performance.now() - mouse[2] > 3000)) { aim = [Math.random() * 1.6 - .8, Math.random() * 1.2 - .6]; kick(); }
  }, 1000);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); }).observe(head); size();
}
