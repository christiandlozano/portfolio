// The way in. The page looks like a plain pink page, but the whole window is an eye and that's its lid, the same
// flat lid with a sagging ink edge the app draws. Scroll, or wait, and it lifts; keep scrolling and you go through the pupil, which is a real hole with the next part of the page moving behind it.
import { C, INK, blob } from './art.js';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => v * v * (3 - 2 * v), f = (n) => n.toFixed(1);
export const WAIT = 15; // seconds before it opens by itself
export function eye(head, { still, onIn }) {
  const stage = head.querySelector('.stage'), copy = head.querySelector('.copy'), link = head.querySelector('.eye'), nav = head.querySelector('nav'), hint = head.querySelector('.hint'), tip = head.querySelector('.tip');
  let W, H, cx, cy, B, alone = 0, waited = 0, last = performance.now(), look = [0, 0], aim = null, drawn = '', on = true, dirty = true;
  link.innerHTML = '<svg aria-hidden="true"><defs><mask id="hole" maskUnits="userSpaceOnUse"><rect fill="#fff"/><g></g></mask></defs><g class="out"><g class="all"><g class="in"></g><g class="lid"></g></g></g></svg>';
  const q = (s) => link.querySelector(s), svg = q('svg'), all = q('.all'), out = q('.out'), hole = q('#hole g');
  function size() {
    W = stage.clientWidth; H = stage.clientHeight; const tall = W < H * .8;
    cx = W / 2; cy = H * .53; B = tall ? W * .85 : Math.min(W, H) * .66; // B is the size of the ball the app would draw
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); for (const r of link.querySelectorAll('rect')) { r.setAttribute('width', W); r.setAttribute('height', H); }
    drawn = ''; dirty = true;
  }
  // Everything that trembles, redrawn eight times a second.
  function ink(t, o, soft) {
    const s = Math.floor(t * 8) % 5, w = clamp(B * .036, 9, 22), j = (n) => Math.sin(s * 2.4 + n * 5.1) * w * .16, line = `stroke="${INK}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"`;
    const x = cx + look[0] * W * .16, y = cy + look[1] * H * .13, P = B * .24; let veins = '';
    for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + .3, p = (d, o) => `${f(cx + Math.cos(a + o) * W * .56 * d + j(i))} ${f(cy + Math.sin(a + o) * H * .56 * d + j(i + 4))}`; veins += `M${p(1.1, 0)}L${p(.86, .1)}L${p(.7 + i % 3 * .04, 0)}`; }
    q('.in').innerHTML = `<rect x="-9" y="-9" width="${W + 18}" height="${H + 18}" fill="${C.bone}"/><path d="${veins}" fill="none" stroke="${C.hot}" stroke-width="${f(w * .8)}" stroke-linecap="round" stroke-linejoin="round"/>` + blob(x, y, B * .47, B * .47, s + 1, .06 * soft, C.sky, line) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(P)}" fill="${INK}" style="opacity:var(--p,1)"/><circle cx="${f(x - B * .16)}" cy="${f(y - B * .18)}" r="${f(B * .1)}" fill="#fff"/>`;
    hole.innerHTML = `<circle cx="${f(x)}" cy="${f(y)}" r="${f(P)}" fill="#000"/>`;
    // Shut, its edge is below the window. Open, it stays as a band across the top.
    const [e, sag] = edge(o);
    q('.lid').innerHTML = `<path d="M${-W * .1} ${-H}H${W * 1.1}V${f(e + j(1))}Q${f(cx + j(2))} ${f(e + sag * 2 + j(3))} ${-W * .1} ${f(e + j(4))}Z" fill="${C.pink}" ${line}/>`;
  }
  const edge = (o) => { const sag = H * .1, shut = H + 40; return [shut + (84 - shut) * o, sag * (1 - o * .75)]; };
  function frame(n) {
    const dt = Math.min(.1, (n - last) / 1000), t = n / 1000; last = n;
    const p = still ? 0 : clamp((scrollY - head.offsetTop) / Math.max(1, head.offsetHeight - H));
    // It opens on its own after a while, but never out from under someone about to press the button.
    if (!still && p === 0 && !document.hidden && !copy.querySelector('a:hover,a:focus-visible')) waited += dt;
    if (waited > WAIT) alone = clamp(alone + dt * 1.5);
    const blink = alone === 1 && p < .05 && t % 7 < .4 ? Math.sin(t % 7 / .4 * Math.PI) : 0;
    const o = Math.max(ease(clamp(p / .26)), ease(alone) * (1 - blink)), zoom = clamp((p - .24) / .52), z = Math.exp(Math.log(Math.hypot(W, H) / 2 / (B * .24) * 1.25) * ease(zoom));
    const to = aim && p < .24 ? aim : [Math.sin(t * .9) * .5, Math.sin(t * .63) * .35], g = 1 - ease(clamp(zoom * 4)); look = look.map((v, i) => v + ((to[i] * g) - v) * Math.min(1, dt * 9)); if (zoom > .3) look = [0, 0];
    const key = Math.floor(t * 8) + '/' + o.toFixed(3) + '/' + look.map((v) => v.toFixed(2)); if (key !== drawn && (!still || dirty) && zoom < 1) { drawn = key; dirty = false; ink(still ? 0 : t, o, 1 / z ** .6); }
    const px = cx + look[0] * W * .16, py = cy + look[1] * H * .13, m = z > 1.001 ? `translate(${f(px)} ${f(py)}) scale(${z.toFixed(4)}) translate(${f(-px)} ${f(-py)})` : '';
    all.setAttribute('transform', m); hole.setAttribute('transform', m); link.style.setProperty('--p', 1 - clamp((zoom - .04) / .2));
    zoom > .04 ? out.setAttribute('mask', 'url(#hole)') : out.removeAttribute('mask');
    link.style.visibility = zoom >= 1 ? 'hidden' : ''; link.style.pointerEvents = zoom > .12 ? 'none' : '';
    // The title is printed on the lid, so it rides up with it.
    copy.style.transform = `translate(-50%,-50%) translateY(${f(edge(o)[0] - edge(0)[0])}px)`; copy.style.visibility = o >= .98 ? 'hidden' : ''; link.style.cursor = o > .3 ? '' : 'default';
    nav.style.opacity = Math.max(1 - clamp((o - .04) * 8), clamp((o - .85) * 8)) * (1 - clamp(zoom * 5)); nav.style.visibility = zoom > .2 ? 'hidden' : ''; hint.style.opacity = o > .02 ? 0 : 1; tip.style.opacity = o > .9 && zoom < .05 && !blink ? 1 : 0;
    onIn(zoom > .04 || still);
    if (on && !still) requestAnimationFrame(frame);
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') aim = [clamp((e.clientX - cx) / (W / 2), -1, 1), clamp((e.clientY - cy) / (H / 2), -1, 1)]; });
  addEventListener('resize', () => { size(); if (still) frame(performance.now()); });
  if (!still) new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(frame); } if (!on) onIn(false); }).observe(head);
  size(); requestAnimationFrame(frame);
}
