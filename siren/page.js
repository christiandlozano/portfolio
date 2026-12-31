import { MONSTERS, creature } from './art.js';
import { tv } from './bounce.js';
import { eye as way } from './eye.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = (i) => document.getElementById(i), t0 = performance.now(), time = () => (performance.now() - t0) / 1000;
// The link someone came by (…/siren/?from=tiktok) goes along with the download, as a tally. Nothing is stored here.
const from = new URLSearchParams(location.search).get('from')?.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
for (const a of document.querySelectorAll('a.get')) if (a.href.endsWith('/Siren.dmg') && !a.href.startsWith(location.origin)) a.addEventListener('click', () => { if (a.href.endsWith('/Siren.dmg')) navigator.sendBeacon?.(new URL('got?from=' + (from || 'page'), a.href)); });

// Most people see this on a phone, and Siren only runs on a Mac.
if (matchMedia('(pointer: coarse)').matches && innerWidth < 760) for (const a of document.querySelectorAll('a.get')) {
  const url = location.origin + location.pathname + (from ? '?from=' + from : ''); a.textContent = 'Send it to my Mac';
  a.href = `mailto:?subject=${encodeURIComponent('Get this on your Mac')}&body=${encodeURIComponent('Siren, a monster that gets you out of your chair: ' + url)}`;
  if (navigator.share) a.addEventListener('click', (e) => { e.preventDefault(); navigator.share({ title: 'Siren', text: 'A monster that gets you out of your chair', url }).catch(() => {}); });
}

// A whole monster, not cropped by a wall.
const SPARE = 115, HIP = 36, box = (m) => { const e = m.edge, s = SPARE, h = e === 'top' ? HIP : 0; return [e === 'left' ? -s : -h, e === 'top' ? -s : 0, m.w + h * 2 + (e === 'left' || e === 'right' ? s : 0), m.h + (e === 'top' || e === 'bottom' ? s : 0)]; };
const draw = (t, i, sulk) => creature(t, i, sulk).replace(/viewBox="[^"]*"/, `viewBox="${box(MONSTERS[i]).join(' ')}"`);
const arts = [...document.querySelectorAll('.art')];

// The one in the corner: drag it, throw it out of the window, and it comes back.
const pet = $('pet'), head = $('busy'); let who = 5, x = 0, y = 0, grab = null, gone = false, trail = [];
pet.innerHTML = '<div></div>'; const body = pet.firstChild;
// What each one says when you put it down, and when you throw it. The same as in the app.
const PUT = ['Fine. I’ll scream from here.', 'Fine. We can see you from here too.', 'Ooh. New view.', 'Fine. I’ll chew on this corner.', 'We don’t like it here.', 'Fine. I can point from here.'];
const OW = ['Aaaaah! I’ll be back!', 'We’ll remember this! And we’ll be back!', 'Wheeeee! I’ll be back!', 'You taste rude! I’ll be back!', 'Rude! To all of us! We’ll be back!', 'Detention! I’ll be back!'];
const say = (s) => { pet.querySelector('.say')?.remove(); if (s) { const e = document.createElement('p'); e.className = 'say'; e.textContent = s; pet.append(e); } };
const put = () => { pet.style.transform = `translate(${x}px,${y}px)`; };
function arrive() {
  const [, , w, h] = box(MONSTERS[who]), small = innerWidth < 760, H = small ? 230 : Math.min(500, innerWidth * .34), W = H * w / h; Object.assign(pet.style, { width: W + 'px', height: H + 'px', left: 0, top: 0 });
  x = small ? (innerWidth - W) / 2 : innerWidth * .76 - W / 2; y = small ? head.clientHeight - H - 70 : (head.clientHeight - H) / 2 - 20; gone = false; put(); say('Throw me.');
  if (!still) pet.animate([{ translate: '0 120%' }, { translate: '0 0' }], { duration: 600, easing: 'cubic-bezier(.3,1.5,.6,1)' });
}
pet.addEventListener('pointerdown', (e) => { if (gone) return; pet.setPointerCapture(e.pointerId); grab = [e.clientX - x, e.clientY - y]; trail = [[performance.now(), e.clientX, e.clientY]]; pet.classList.add('held'); say(''); });
pet.addEventListener('pointermove', (e) => { if (!grab) return; x = e.clientX - grab[0]; y = e.clientY - grab[1]; trail.push([performance.now(), e.clientX, e.clientY]); trail = trail.filter((p) => performance.now() - p[0] < 120); put(); });
const drop = () => {
  if (!grab) return; grab = null; pet.classList.remove('held'); const n = performance.now(), end = trail.at(-1); trail = [...trail.filter((p) => n - p[0] < 120), [n, end[1], end[2]]]; const a = trail[0], b = trail.at(-1), dt = Math.max(.016, (b[0] - a[0]) / 1000); let vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt;
  const w = pet.offsetWidth, h = pet.offsetHeight, cx = x + w / 2 + vx * .3, cy = y + h / 2 + vy * .3;
  if (Math.hypot(vx, vy) < 500 || (cx > 0 && cx < innerWidth && cy > 0 && cy < head.clientHeight)) { if (x + w / 2 < 0 || x + w / 2 > innerWidth) { vx = x < 0 ? -1500 : 1500; vy = 0; } else { say(PUT[who]); return; } }
  gone = true; const fly = pet.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + vx}px,${y + vy}px) rotate(${vx > 0 ? 540 : -540}deg)` }], { duration: still ? 1 : 650, easing: 'linear', fill: 'forwards' });
  fly.finished.then(() => { pet.style.visibility = 'hidden'; const note = document.createElement('p'); note.className = 'say'; note.textContent = OW[who]; Object.assign(note.style, { position: 'absolute', left: Math.min(Math.max(cx, 130), innerWidth - 130) + 'px', top: Math.min(Math.max(cy, 90), head.clientHeight - 90) + 'px', zIndex: 4 }); head.append(note);
    setTimeout(() => { note.remove(); fly.cancel(); pet.style.visibility = ''; who = who % 5 + 1; arrive(); paint(); }, 2600); });
};
pet.addEventListener('pointerup', drop); pet.addEventListener('pointercancel', drop); let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; arrive(); } });

const FACTS = ['Your heart beat about 380 times. You didn’t ask it to.', 'Earth carried you 5,600 miles around the sun.', 'Your body built about 1.1 billion new cells.', 'Lightning struck about 13,000 times. It missed you.', '8 billion people had those same minutes. Nobody else had yours.', 'The iron in your blood was made inside a star. It just went for a walk.'];
const SPEND = ['All of that is in you. Spend it on something.', 'Whatever you touch next, mean it.', 'Do the next thing like you chose it.', 'Pick one thing. Give it all of that.']; let f = 0;
if (!still) setInterval(() => { if (document.hidden) return; f++; $('fact').textContent = FACTS[f % FACTS.length]; $('spend').textContent = SPEND[f % SPEND.length]; }, 5000);

// Everything below only moves while it's on screen, a few times a second, like the app's drawings.
const seen = new Set(), eye = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); })); for (const a of [...arts, head]) eye.observe(a);
function paint(all) { const t = time(); if (all || seen.has(head)) body.innerHTML = draw(t, who, gone); for (const a of arts) if (all || seen.has(a)) a.innerHTML = draw(t + 3, +a.dataset.m); }
const top = $('top'); if (!still) { top.querySelector('.stage').append(top.querySelector('.inside')); top.classList.add('deep'); way(top); }
arrive(); paint(true); if (!still) setInterval(() => { if (!document.hidden && seen.size) paint(); }, 200);

// The screensaver at the very bottom, made when you get near it and running only while you can see it.
let set = null, on = false, begun = null, was = 0;
new IntersectionObserver(([e], me) => { set = tv($('tv'), { osd: 'That’s the whole page', bright: true, says: [['Perfect corner.', 'Now get up.'], ['Still here?', 'Go for a walk.']] }); set.draw(3); me.disconnect(); addEventListener('resize', () => set.size());
  if (!still) new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(run); }).observe($('tv')); }, { rootMargin: '600px' }).observe($('tv'));
function run(n) { if (!on) return; requestAnimationFrame(run); if (n - was < 30) return; was = n; begun ??= n; set.draw((n - begun) / 1000 + 2); }
