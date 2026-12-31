// Siren's pen, copied from the app (bin/art.js). The Stream Deck scenes are left out.
// Lines are redrawn slightly wrong on every frame, so everything trembles like a hand-drawn cartoon.
// Nothing here flashes. Keep it that way.

export const INK = '#160b1e';
export const C = { hot: '#ff3b1f', pink: '#ff5fa2', sun: '#ffc917', slime: '#8fe01e', sky: '#28b8ff', bone: '#fff3d6', plum: '#6a2bd9' };

const rnd = (seed) => { let s = Math.imul(seed, 2654435761) >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const f = (n) => n.toFixed(1);

// Chunky stroke letters on a 4 x 6 grid.
const G = {
  A: ['0,6 2,0 4,6', '0.8,4 3.2,4'], B: ['0,0 0,6 3,6 4,5 4,4 3,3 0,3', '0,0 3,0 3.7,1 3.7,2 3,3'], C: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5'],
  D: ['0,0 0,6 2.5,6 4,4.5 4,1.5 2.5,0 0,0'], E: ['4,0 0,0 0,6 4,6', '0,3 3,3'], F: ['4,0 0,0 0,6', '0,3 3,3'], G: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,3.4 2.4,3.4'],
  H: ['0,0 0,6', '4,0 4,6', '0,3 4,3'], I: ['2,0 2,6'], K: ['0,0 0,6', '4,0 0,3.4 4,6'], L: ['0,0 0,6 4,6'], M: ['0,6 0,0 2,3 4,0 4,6'],
  N: ['0,6 0,0 4,6 4,0'], O: ['1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0'], P: ['0,6 0,0 3,0 4,1 4,2.5 3,3.4 0,3.4'], R: ['0,6 0,0 3,0 4,1 4,2.4 3,3.2 0,3.2', '2,3.2 4,6'],
  S: ['4,1 3,0 1,0 0,1 0,2 1,3 3,3 4,4 4,5 3,6 1,6 0,5'], T: ['0,0 4,0', '2,0 2,6'], V: ['0,0 2,6 4,0'], "'": ['2,0 2,1.4'], U: ['0,0 0,5 1,6 3,6 4,5 4,0'], W: ['0,0 1,6 2,2.5 3,6 4,0'], X: ['0,0 4,6', '4,0 0,6'], Y: ['0,0 2,3 4,0', '2,3 2,6'],
  0: ['1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0'], 1: ['0.8,1.2 2,0 2,6', '0.8,6 3.2,6'], 2: ['0,1 1,0 3,0 4,1 4,2.2 0,6 4,6'], 3: ['0,0.6 1,0 3,0 4,1 4,2 3,3 1.6,3', '3,3 4,4 4,5 3,6 1,6 0,5.4'],
  4: ['3,6 3,0 0,4 4,4'], 5: ['4,0 0,0 0,2.6 3,2.6 4,3.6 4,5 3,6 1,6 0,5.2'], 6: ['3.6,0.4 2.4,0 1,0.6 0,2.4 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,4'], 7: ['0,0 4,0 1.4,6'],
  8: ['1,0 3,0 4,1 4,2 3,3 1,3 0,2 0,1 1,0', '1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3'], 9: ['4,2.6 3,3.4 1,3.4 0,2.4 0,1 1,0 3,0 4,1 4,3.4 3,5.4 1.4,6'],
  ':': ['2,1.6 2,2', '2,4.4 2,4.8'], '!': ['2,0 2,3.8', '2,5.7 2,6'], '?': ['0,1 1,0 3,0 4,1 4,2 2,3.4 2,4', '2,5.7 2,6'], '.': ['2,5.7 2,6'],
};

// Text centred on x,y and squeezed to fit inside w x h.
function word(text, x, y, w, h, fill, seed, shake = 1.6) {
  const r = rnd(seed), n = text.length, gap = 1.9;
  const units = n * 4 + (n - 1) * gap;
  const s = Math.min(w / (units + 2.6), h / 8.6), tall = Math.min(h / 8.6, s * 1.7), wt = s * 1.5; // long words get taller, not tiny
  const x0 = x - (s * units) / 2, y0 = y - tall * 3;
  let d = '';
  [...text].forEach((ch, i) => {
    for (const line of G[ch] ?? []) {
      d += line.split(' ').map((p, k) => {
        const [a, b] = p.split(',').map(Number);
        return `${k ? 'L' : 'M'}${f(x0 + s * (i * (4 + gap) + a) + (r() - .5) * shake)} ${f(y0 + tall * b + (r() - .5) * shake)}`;
      }).join('');
    }
  });
  const stroke = (c, width, off = 0) => `<path d="${d}" transform="translate(${off} ${off})" fill="none" stroke="${c}" stroke-width="${f(width)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return stroke(INK, wt + s * 1.1, s * .35) + stroke(fill, wt);
}

// A wobbly closed blob.
export function blob(cx, cy, rx, ry, seed, wob, fill, extra = `stroke="${INK}" stroke-width="7"`) {
  const r = rnd(seed), n = 14, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = 1 + (r() - .5) * wob; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let m = mid(pts[n - 1], pts[0]), d = `M${f(m[0])} ${f(m[1])}`;
  for (let i = 0; i < n; i++) { m = mid(pts[i], pts[(i + 1) % n]); d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`; }
  return `<path d="${d}Z" fill="${fill}" ${extra}/>`;
}

export function drips(t, fill, base, len, seed, wide = 490) {
  const r = rnd(seed); let d = 'M-20 -20', x = -20;
  while (x < wide + 20) {
    const w = 26 + r() * 22, l = base + len * (.35 + .65 * r()) * (.75 + .25 * Math.sin(t * 2.1 + r() * 9));
    d += `L${f(x)} ${f(base)}C${f(x + 3)} ${f(base + l)} ${f(x + w - 3)} ${f(base + l)} ${f(x + w)} ${f(base)}`;
    x += w + 9;
  }
  return `<path d="${d}L${wide + 20} -20Z" fill="${fill}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
}

export function eyeball(cx, cy, R, t, seed, look, iris = C.sky, lid = null) {
  const r = rnd(seed + 5); let veins = '';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.28 + .3, k = .62 + r() * .1;
    veins += `M${f(cx + Math.cos(a) * R * .95)} ${f(cy + Math.sin(a) * R * .95)}L${f(cx + Math.cos(a + .14) * R * .8)} ${f(cy + Math.sin(a + .14) * R * .8)}L${f(cx + Math.cos(a) * R * k)} ${f(cy + Math.sin(a) * R * k)}`;
  }
  const px = cx + look[0] * R * .4, py = cy + look[1] * R * .32, p = .24 + .05 * Math.sin(t * 7);
  let s = blob(cx, cy, R, R, seed, .05, C.bone) + `<path d="${veins}" fill="none" stroke="${C.hot}" stroke-width="${f(R * .045)}" stroke-linecap="round"/>`
    + blob(px, py, R * .47, R * .47, seed + 1, .06, iris) + `<circle cx="${f(px)}" cy="${f(py)}" r="${f(R * p)}" fill="${INK}"/><circle cx="${f(px - R * .14)}" cy="${f(py - R * .16)}" r="${f(R * .1)}" fill="#fff"/>`;
  if (lid) s += `<path d="M${f(cx - R * 1.08)} ${f(cy)}C${f(cx - R)} ${f(cy - R * 1.45)} ${f(cx + R)} ${f(cy - R * 1.45)} ${f(cx + R * 1.08)} ${f(cy)}Q${f(cx)} ${f(cy + R * .35)} ${f(cx - R * 1.08)} ${f(cy)}Z" fill="${lid}" stroke="${INK}" stroke-width="${f(Math.max(4, R * .07))}" stroke-linejoin="round"/>`;
  return s;
}

export const darting = (t) => { const r = rnd(Math.floor(t * 2.2) + 11); return [r() * 2 - 1, r() * 2 - 1]; };

// ---- monsters: each in its own w x h box, body running off `edge`; `eye` is the pupil you fall through.
const tube = (d, c, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 13}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SHOUT = { up: 'UP!', get: 'GET UP', walk: 'WALK' };
// scripts/site.mjs puts the monsters here, exactly as they are in the app.
// The word is as big as the mouth is open, so a whisper turns into a shout.
const maw = (x, y, rx, ry, b, text, lips = C.hot) => blob(x, y, rx, ry, b, .06, INK, `stroke="${lips}" stroke-width="9"`) + word(text, x, y, rx * 1.55, Math.min(70, ry * 1.45), C.sun, b + 2, 3);

// Temperament. Each one has a routine it repeats, made of these: a bump goes up and down once, a hold stays up a while.
const turn = (t, every, at) => (((t - at) % every) + every) % every;
const bump = (t, every, at, len) => { const x = turn(t, every, at) / len; return x < 1 ? Math.sin(x * Math.PI) : 0; };
const hold = (t, every, at, len) => { const x = turn(t, every, at); return x < len ? Math.min(1, x / .13, (len - x) / .13) : 0; };
export const MOOD = {
  breath: (t) => bump(t, 4.4, 1.8, .9), yell: (t) => hold(t, 4.4, 2.6, 1), limp: (t) => bump(t, 4.4, 3.65, .75), // screamer
  stare: (t) => hold(t, 5.4, 3.5, 1.6),                                                                          // dangler
  lean: (t) => Math.tanh(3 * Math.sin(t * 1.05)), talk: (t) => hold(t, 3.4, 1.7, 1.2),                             // neck
  bite: (t) => bump(t, 2.9, 0, .44) + bump(t, 2.9, .5, .44), lick: (t) => bump(t, 2.9, 1.3, 1.2),                  // gob
  jelly: (t) => Math.sin(t * 6.4), fright: (t) => hold(t, 6.2, 4.2, 1),                                          // clump
  wag: (t) => hold(t, 5, .1, 1.5) * Math.sin(t * 12.5), tap: (t) => bump(t, 5, 2.3, .34) + bump(t, 5, 2.7, .34) + bump(t, 5, 3.1, .34), roll: (t) => turn(t, 5, 3.7) / .95, // hand
};
// Where the cursor is, seen from its eye. Without one it looks straight at you.
let GAZE = null;
export const gaze = (v) => { GAZE = v; };
const you = () => GAZE ?? [0, .12];

export const MONSTERS = [
  // The drama queen. Breathes in, screams, then needs a moment.
  { name: 'screamer', edge: 'right', w: 220, h: 340, eye: [122, 104], pan: [104, 236], paper: C.sky, draw(t, b, sulk) {
    const air = MOOD.breath(t), yell = MOOD.yell(t), limp = MOOD.limp(t), x = 7 * air + 5 * yell * Math.sin(t * 61), y = 4 * Math.sin(t * 2.4) - 6 * air + 11 * limp + 5 * yell * Math.cos(t * 53); let arms = '';
    for (const [i, ay] of [[0, 62], [1, 272]]) { const w = 5 * Math.sin(t * 3 + i * 2) + 12 * yell * Math.sin(t * 25 + i), up = 14 * yell - 20 * limp; arms += `M150 ${ay}Q70 ${f(ay + w)} 26 ${f(ay - 20 + i * 38 + w - up)}`; }
    return tube(arms, C.pink, 21) + `<g transform="translate(${f(x)} ${f(y)})">` + blob(172, 170, 146 + 5 * air, 146 + 5 * air, b, .07, C.pink) + eyeball(122, 104, 64, t, b, yell ? you() : darting(t), C.slime, (sulk || air > .55 || limp > .5) && C.pink) + maw(136, 236, 78 - 16 * air, 32 + 4 * Math.sin(t * 5) - 14 * air + 28 * yell, b + 1, SHOUT.up) + '</g>';
  } },
  // The spy. Three eyes with three opinions, until all of them are looking at you.
  { name: 'dangler', edge: 'top', w: 300, h: 330, eye: [150, 252], pan: [90, 240], paper: C.pink, draw(t, b, sulk) {
    const all = MOOD.stare(t); let s = ''; const at = [[52, 178, 36], [150, 252, 54], [250, 194, 40]];
    at.forEach(([x, y, R], i) => { const sw = 12 * (1 - .85 * all) * Math.sin(t * 2 + i * 2), dy = 18 * bump(t, 5.4, i * 1.1, 1) - 8 * all, r = R * (1 + .08 * all); s += tube(`M${x} 40Q${f(x - sw)} ${y - 70} ${f(x + sw)} ${f(y + dy - r)}`, C.slime, 26) + eyeball(x + sw, y + dy, r, t + i, b + i * 7, all > .5 ? you() : darting(t * .7 + i * 1.3), [C.hot, C.plum, C.sky][i], (sulk || (!all && bump(t, 3.1, i, .3) > .4)) && C.slime); });
    return s + blob(150, 30, 176, 106, b + 3, .07, C.slime) + maw(150, 78, 98, 22 + 3 * Math.sin(t * 4) + 22 * all, b + 1, SHOUT.get);
  } },
  // The curious one. A periscope: peers one way, then the other, then at you.
  { name: 'neck', edge: 'bottom', w: 220, h: 380, eye: [110, 92], pan: [92, 190], paper: C.plum, draw(t, b, sulk) {
    const lean = MOOD.lean(t), x = 110 + 16 * lean, d = `M110 420Q${f(200 - x)} 300 ${f(x)} 190`, tw = (i) => 13 * bump(t, 2.6, i * .8, .32); let spots = '';
    for (let i = 0; i < 4; i++) spots += blob(110 + (i % 2 ? 14 : -14), 392 - i * 38, 11, 9, b + i, .15, C.hot, 'stroke="none"');
    return tube(d, C.sun, 74) + spots + tube(`M${f(x - 52)} 70L${f(x - 78 + tw(0))} ${f(24 + tw(0) * .5)}M${f(x + 52)} 70L${f(x + 78 - tw(1))} ${f(24 + tw(1) * .5)}`, C.sun, 13) + blob(x, 128, 92, 104, b, .06, C.sun) + eyeball(x, 92, 58, t, b, GAZE ?? [lean * .95, .15 * Math.sin(t * 2)], C.pink, (sulk || bump(t, 4.3, 1.1, .3) > .4) && C.sun) + maw(x, 190, 68, 21 + 2 * Math.sin(t * 4) + 19 * MOOD.talk(t), b + 1, 'MOVE');
  } },
  // The hungry one. Chomp, chomp, lick.
  { name: 'gob', edge: 'left', w: 300, h: 290, eye: [136, 118], pan: [118, 200], paper: C.slime, draw(t, b, sulk) {
    const lick = MOOD.lick(t), o = 94 - 32 * MOOD.bite(t), tx = 168 + 24 * lick, ty = 134 + o + 5 * Math.sin(t * 9) * lick; let teeth = '';
    for (let i = 0; i < 5; i++) { const x = 32 + i * 42, u = 126 - o * Math.sqrt(1 - ((x + 17 - 110) / 160) ** 2), l = i % 2 ? 24 : 34; teeth += `M${x} ${f(u - 3)}L${x + 34} ${f(u - 3)}L${x + 30} ${f(u + l)}L${x + 5} ${f(u + l - 3)}Z`; }
    return blob(104, 130, 176, o + 30, b, .05, C.hot) + blob(104, 130, 152, o, b + 1, .04, INK) + eyeball(136, 122, 52 - (94 - o) * .3, t, b, lick > .2 ? [.3, .9] : GAZE ?? darting(t), C.sky, sulk && C.hot)
      + `<path d="${teeth}" fill="${C.bone}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + blob(tx, ty, 104, 46, b + 2, .06, C.pink) + word(SHOUT.walk, tx + 4, ty, 150, 58, C.sun, b + 3, 3);
  } },
  // The nervous crowd. Seven eyes on one jelly, and now and then they all get a fright.
  { name: 'clump', edge: 'bottom', w: 340, h: 270, eye: [170, 92], pan: [80, 180], paper: C.sun, draw(t, b, sulk) {
    const j = MOOD.jelly(t), boo = MOOD.fright(t), sh = boo ? 3 * Math.sin(t * 57) : 0; let s = blob(170 + sh, 190 + 3 * j, 158 + 5 * j, 150 - 6 * j, b, .1, C.sky);
    [[170, 92, 50], [82, 128, 30], [262, 122, 34], [48, 196, 22], [298, 192, 24], [110, 64, 17], [232, 62, 15]].forEach(([x, y, R], i) => { s += eyeball(170 + (x - 170) * (1 + .03 * j) + sh, y + 7 * j * (1 - y / 300) + 2 * Math.sin(t * 6 + i * 2), R * (1 + .15 * boo), t + i, b + i * 5, boo > .5 ? you() : darting(t * 1.2 + i * .31), [C.hot, C.slime, C.pink, C.sun, C.plum, C.slime, C.pink][i], (sulk || (!boo && Math.sin(t * 1.7 + i * 2.4) > .8)) && C.sky); });
    return s + maw(170 + sh, 200, 88, 20 + 7 * Math.abs(Math.sin(t * 8)) * (1 - boo) + 26 * boo, b + 1, 'OUT!');
  } },
  // The boss. Wags, waits, taps, rolls its eye. It has all day, and you don't.
  { name: 'hand', edge: 'bottom', w: 260, h: 390, eye: [130, 236], pan: [90, 270], paper: C.hot, draw(t, b, sulk) {
    const wag = MOOD.wag(t), tap = MOOD.tap(t), r = MOOD.roll(t), w = 4 * Math.sin(t * 2), fx = 96 + 26 * wag, tip = 42 + 36 * tap, look = r < 1 ? [-Math.cos(r * Math.PI) * .9, -Math.sin(r * Math.PI)] : you();
    return tube('M130 430L130 290', C.plum, 104) + tube(`M66 264Q18 ${f(236 + w)} 30 ${f(186 + w - 14 * tap)}`, C.plum, 38) + tube(`M92 190Q${f(92 + 8 * wag)} 120 ${f(fx)} ${f(tip)}`, C.plum, 44)
      + blob(fx, tip - 6, 13, 16, b, .1, C.bone, `stroke="${INK}" stroke-width="5"`) + blob(130, 240, 88, 84, b + 1, .05, C.plum)
      + [0, 1, 2].map((i) => blob(140 + i * 34, 172 + i * 10 + 2 * Math.sin(t * 2 + i), 23, 32, b + 4 + i, .07, C.plum)).join('') + eyeball(130, 244, 50, t, b, look, C.sun, (sulk || tap > .1) && C.plum) + word(SHOUT.up, 130, 344, 104, 62, C.sun, b + 2, 3);
  } },
];
export function creature(t, i = 0, sulk = false) {
  const m = MONSTERS[i]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m.w} ${m.h}">${m.draw(t, Math.floor(t * 8) + 1, sulk)}</svg>`;
}

