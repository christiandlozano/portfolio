// The old bouncing-logo screensaver, but it's a monster, it turns into another one on every edge,
// and it loses its mind when it lands a perfect corner. Everything depends only on the time, so the
// page can play it and scripts/campaign.mjs can film it as a perfect loop.
import { C, INK, MONSTERS, creature } from './art.js';
export const LOOP = 16;
const COLORS = [C.sun, C.pink, C.sky, C.slime, C.hot, C.plum], FIRST = 6; // the first corner comes 6 seconds in, the second 8 later
const tri = (u) => { const f = u - Math.floor(u); return f < .5 ? f * 2 : 2 - f * 2; };
const css = `.tv{position:relative;overflow:hidden;background:${INK};container-type:size}.tv .who{will-change:transform;position:absolute;left:0;top:0;transform-origin:50% 50%}.tv svg{display:block;width:100%;height:100%;overflow:visible}
.tv .lines{position:absolute;inset:0;background:repeating-linear-gradient(#160b1e00 0 var(--l),#160b1e3d var(--l) calc(var(--l)*2));pointer-events:none}.tv .osd{position:absolute;left:5cqw;top:4cqh;font:800 max(16px,3.4cqmin)/1 Hand,sans-serif;color:${C.bone};letter-spacing:.06em}
.tv .big{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;padding:4cqw;gap:3cqmin}.tv .big[hidden]{display:none}.tv .big b{font:400 clamp(38px,17cqmin,230px)/.92 Fat,sans-serif;color:${C.bone};paint-order:stroke;-webkit-text-stroke:.16em ${INK};max-width:9ch}.tv .big p{margin:0;font:800 max(17px,5cqmin)/1.15 Hand,sans-serif;color:${INK};background:${C.bone};border:.16em solid ${INK};border-radius:.7em;padding:.35em .7em;rotate:-1.4deg}`;
export function tv(el, { bright = false, osd = 'CH 2027', says = [['Perfect corner.', 'Now get up.'], ['2027 has monsters.', 'Siren. Free for Mac.']] } = {}) {
  if (!document.getElementById('tvcss')) { const s = document.createElement('style'); s.id = 'tvcss'; s.textContent = css; document.head.append(s); }
  el.classList.add('tv'); el.innerHTML = '<div class="crowd"></div><div class="who"></div><div class="big" hidden><b></b><p></p></div><div class="osd"></div><div class="lines"></div>';
  const q = (c) => el.querySelector(c), who = q('.who'), big = q('.big'), crowd = q('.crowd'); q('.osd').textContent = osd; if (bright) q('.lines').style.opacity = .3;
  // The real edges of each drawing, so it touches the glass and not an invisible box.
  const box = MONSTERS.map((m, i) => { let a = [1e9, 1e9, -1e9, -1e9]; for (let k = 0; k < 8; k++) { who.innerHTML = creature(k * .37, i); const s = who.firstChild; s.innerHTML = `<g>${s.innerHTML}</g>`; const b = s.firstChild.getBBox(); a = [Math.min(a[0], b.x), Math.min(a[1], b.y), Math.max(a[2], b.x + b.width), Math.max(a[3], b.y + b.height)]; } return [a[0] - 6, a[1] - 6, a[2] - a[0] + 12, a[3] - a[1] + 12]; });
  const pic = (t, i) => creature(t, i).replace(/viewBox="[^"]*"/, `viewBox="${box[i].join(' ')}"`);
  let W, H, a, b, drawn = '', paper = ''; // a and b: trips across and down per loop. No common factor, so it meets a corner only twice.
  const size = () => { W = el.clientWidth; H = el.clientHeight; [a, b] = W < H * .8 ? [5, 2] : [3, 4]; el.style.setProperty('--l', Math.max(2, Math.round(H / 270)) + 'px'); };
  size();
  return {
    size,
    draw(time) {
      const t = ((time % LOOP) + LOOP) % LOOP, u = (t - FIRST + LOOP) / LOOP, fx = tri(u * a), fy = tri(u * b);
      // Count the edges touched so far; a corner touches two at once and counts as one.
      const half = LOOP / 2, hits = []; for (let k = 0; k < 2 * a; k++) hits.push(k * LOOP / (2 * a)); for (let k = 0; k < 2 * b; k++) { const h = k * LOOP / (2 * b); if (!hits.some((v) => Math.abs(v - h) < 1e-6)) hits.push(h); } hits.sort((p, r) => p - r);
      const now = (t - FIRST + LOOP) % LOOP, n = hits.filter((h) => h <= now + 1e-9).length - 1, since = now - hits[n], corner = now % half, i = n % 6, color = COLORS[(n + 3) % 6];
      const [, , bw, bh] = box[i], S = Math.min(W, H) * (W > H ? .46 : .5), k = Math.min(S / bw, S * 1.15 / bh), w = bw * k, h = bh * k, squash = since < .22 ? Math.sin(since / .22 * Math.PI) * .16 : 0;
      const wild = corner < 2.4 ? corner : -1;
      const back = wild >= 0 ? COLORS[now < half ? 0 : 5] : bright ? MONSTERS[i].paper : [INK, '#2a0f52', '#0d2f52', '#4a0f33'][n % 4]; if (back !== paper) { paper = back; el.style.background = back; q('.osd').style.color = bright && back !== C.plum ? INK : C.bone; }
      who.style.cssText = `width:${w}px;height:${h}px;transform:translate(${(W - w) * fx}px,${(H - h) * fy}px) scale(${1 + squash},${1 - squash});visibility:${wild > .1 && wild < 2.15 ? 'hidden' : 'visible'}`; // at a corner it bursts into the small ones
      const frame = Math.floor(t * 8) + '/' + i; if (frame !== drawn) { drawn = frame; who.innerHTML = pic(t, i); }
      if (wild >= 0) { // everyone bursts out of the corner it hit
        const ox = now < half ? 0 : (a % 2 ? W : 0), oy = now < half ? 0 : (b % 2 ? H : 0);
        if (!crowd.childElementCount) crowd.innerHTML = Array.from({ length: 12 }, (_, j) => { const [, , jw, jh] = box[j % 6], z = Math.min(W, H) * (.17 + (j * 7 % 5) * .02); return `<div style="position:absolute;will-change:transform;width:${z}px;height:${z * jh / jw}px">${pic(j, j % 6)}</div>`; }).join('');
        [...crowd.children].forEach((c, j) => { const z = Math.min(W, H) * (.17 + (j * 7 % 5) * .02), d = wild * (.55 + (j * 5 % 7) * .09), ang = (j + .5) / 12 * Math.PI / 2, far = Math.hypot(W, H) * d * .8, x = ox + (ox ? -1 : 1) * Math.cos(ang) * far, y = oy + (oy ? -1 : 1) * Math.sin(ang) * far; c.style.transform = `translate(${x - z / 2}px,${y - z / 2}px) rotate(${(j % 2 ? 1 : -1) * wild * 150}deg)`; });
        const [x, y] = says[now < half ? 0 : 1]; big.hidden = false; if (q('.big b').textContent !== x) { q('.big b').textContent = x; q('.big p').textContent = y; }
        const pop = Math.min(1, wild / .3), out = wild > 2.15 ? (2.4 - wild) / .25 : 1; q('.big b').style.scale = (pop < 1 ? pop * 1.15 : 1) * out; q('.big p').style.scale = Math.max(0, Math.min(1, (wild - .7) / .2)) * out;
      } else if (!big.hidden) { big.hidden = true; crowd.innerHTML = ''; q('.big b').textContent = ''; }
      return { fx, fy, n, wild };
    },
  };
}
