/* One small toy per case study. Each shows the decision the page is about. No libraries. */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function on(el, ev, fn) { el.addEventListener(ev, fn); }

  /* run a loop only while the toy is on screen */
  function whileSeen(el, frame) {
    var seen = false, last = 0;
    function tick(now) { if (!seen) return; frame(Math.min(0.05, (now - (last || now)) / 1000), now / 1000); last = now; requestAnimationFrame(tick); }
    new IntersectionObserver(function (es) {
      var v = es[es.length - 1].isIntersecting;
      if (v && !seen) { seen = true; last = 0; requestAnimationFrame(tick); } else if (!v) seen = false;
    }).observe(el);
  }
  /* two buttons, one pressed */
  function pair(a, b, cb) {
    var k = document.createElement('div'); k.className = 'keys';
    k.innerHTML = '<button type="button" aria-pressed="true">' + a + '</button><button type="button" aria-pressed="false">' + b + '</button>';
    $$('button', k).forEach(function (btn, i, all) {
      on(btn, 'click', function () { all.forEach(function (x) { x.setAttribute('aria-pressed', x === btn); }); cb(i === 0); });
    });
    return k;
  }

  var TOYS = {

    /* ---- weather: cut a feed. The rest of the wall shouldn't care ---- */
    feeds: function (el) {
      var blocks = [
        ['Radar', '1/1/5/6', '#0b3b2e'], ['Satellite', '1/6/3/10', '#123a8c'], ['Sun', '1/10/3/13', '#3a0f00'],
        ['Wind', '3/6/5/10', '#0e6d8c'], ['Lightning', '3/10/7/13', '#2b1457'], ['Temperature', '5/1/7/6', '#b23a1e'], ['Rain', '5/6/7/10', '#1c2f6b']
      ];
      el.innerHTML = '<div class="wall" role="group" aria-label="A pretend weather wall. Each block is a live feed you can cut.">' + blocks.map(function (b, i) {
        return '<button type="button" aria-pressed="false" style="grid-area:' + b[1] + ';--b:' + b[2] + '" data-i="' + i + '"><svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg><b>' + b[0] + '</b></button>';
      }).join('') + '</div>';
      var wall = $('.wall', el), btns = $$('.wall button', el), svgs = btns.map(function (b) { return $('svg', b); }), alone = true;
      var say = document.createElement('p'); say.className = 'say'; say.setAttribute('aria-live', 'polite');
      function tell() {
        var n = btns.filter(function (b) { return b.classList.contains('cut'); }).length;
        wall.classList.toggle('dead', !alone && n > 0);
        say.textContent = !n ? 'All seven feeds are live.' : alone ? n + (n === 1 ? ' feed is' : ' feeds are') + ' down. Hardly anyone would notice.' : 'One bad feed took the whole wall with it.';
      }
      btns.forEach(function (b) { on(b, 'click', function () { var c = b.classList.toggle('cut'); b.setAttribute('aria-pressed', c); tell(); }); });
      el.appendChild(pair('Each block on its own', 'Everything tied together', function (a) {
        alone = a; tell();
      }));
      var back = document.createElement('button'); back.type = 'button'; back.textContent = 'Reconnect everything';
      on(back, 'click', function () { btns.forEach(function (b) { b.classList.remove('cut'); b.setAttribute('aria-pressed', false); }); tell(); });
      $('.keys', el).appendChild(back);
      el.appendChild(say); tell();
      var draw = [
        function (t) { var a = t * 1.3, s = ''; for (var r = 20; r <= 100; r += 20) s += '<circle cx="100" cy="60" r="' + r + '" fill="none" stroke="#2fb35a" stroke-width="1.4"/>'; [[70, 40, 12], [128, 74, 16], [92, 88, 9], [140, 34, 8]].forEach(function (p, i) { s += '<circle cx="' + (p[0] + Math.sin(t * 0.3 + i) * 6) + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + ['#ffc928', '#ff3b1f', '#8fe01e', '#ffc928'][i] + '"/>'; }); return s + '<path d="M100 60L' + (100 + Math.cos(a) * 130) + ' ' + (60 + Math.sin(a) * 130) + 'L' + (100 + Math.cos(a - 0.3) * 130) + ' ' + (60 + Math.sin(a - 0.3) * 130) + 'Z" fill="#8fe01e"/>'; },
        function (t) { var s = '<circle cx="100" cy="62" r="44" fill="#28b8ff"/>'; for (var i = 0; i < 5; i++) { var x = ((t * 9 + i * 41) % 130) + 35; s += '<ellipse cx="' + x + '" cy="' + (36 + i * 13) + '" rx="' + (17 - i) + '" ry="5" fill="#fff"/>'; } return s; },
        function (t) { var s = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6 + t * 0.12, l = 48 + Math.sin(t * 2 + i * 2) * 9; s += '<path d="M100 60L' + (100 + Math.cos(a) * l) + ' ' + (60 + Math.sin(a) * l) + '" stroke="#ff7a1f" stroke-width="8"/>'; } return s + '<circle cx="100" cy="60" r="30" fill="#ffc928"/>'; },
        function (t) { var s = ''; for (var y = 18; y < 120; y += 20) { var d = 'M-20 ' + y; for (var x = 0; x <= 220; x += 20) d += 'L' + x + ' ' + (y + Math.sin(x / 26 + t * 2.4 + y) * 7).toFixed(1); s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-width="3"/>'; } return s; },
        function (t) { var k = Math.floor(t / 1.4), f = t % 1.4 < 0.55, x = 70 + (k * 37) % 60; return '<path d="M30 34q14-24 38-14q14-20 40-8q34-10 40 16q30 4 20 24H30q-20-6 0-18Z" fill="#8d7bd1"/>' + (f ? '<path d="M' + x + ' 52l-14 28h13l-9 30 30-40h-15l11-18Z" fill="#ffc928"/>' : ''); },
        function (t) { var s = ''; for (var i = 0; i < 9; i++) { var h = 34 + Math.sin(t * 0.9 + i * 0.8) * 16 + i * 3; s += '<rect x="' + (10 + i * 21) + '" y="' + (112 - h) + '" width="15" height="' + h + '" fill="' + (h > 58 ? '#ffc928' : '#ff9a62') + '"/>'; } return s; },
        function (t) { var s = ''; for (var i = 0; i < 26; i++) { var x = (i * 53) % 200, y = ((t * 90 + i * 37) % 150) - 15; s += '<path d="M' + x + ' ' + y + 'l-4 14" stroke="#28b8ff" stroke-width="3"/>'; } return s; }
      ];
      function paint(t) { draw.forEach(function (d, i) { if (!btns[i].classList.contains('cut')) svgs[i].innerHTML = d(t); }); }
      paint(2);
      if (!RM) { var n = 0; whileSeen(el, function (dt, t) { if (++n % 3 === 0) paint(t); }); }
    },

    /* ---- ship: a wheel with noisy sensors, smoothed or not ---- */
    helm: function (el) {
      el.innerHTML = '<div class="views" aria-hidden="true"><div></div><div></div><div></div></div><div class="console">' +
        '<div class="helm" role="slider" tabindex="0" aria-label="Ship\'s wheel" aria-valuemin="-270" aria-valuemax="270" aria-valuenow="0"><svg viewBox="-60 -60 120 120"><g class="rot"><circle r="40" fill="none" stroke="#c98a4b" stroke-width="9"/>' +
        [0, 60, 120, 180, 240, 300].map(function (a) { return '<path d="M0 0V-57" stroke="#c98a4b" stroke-width="6" stroke-linecap="round" transform="rotate(' + a + ')"/>'; }).join('') +
        '<circle r="11" fill="#ffd731"/><circle cy="-52" r="6" fill="#ffd731"/></g></svg></div>' +
        '<label>Throttle<input type="range" min="0" max="100" value="30" /></label></div>';
      function land(x) {
        return '<path d="M' + (x - 14) + ' 172L' + (x - 8) + ' 92H' + (x + 8) + 'L' + (x + 14) + ' 172Z" fill="#fff"/><path d="M' + (x - 12) + ' 144h24l2 16h-28ZM' + (x - 9) + ' 112h18l1.500 14h-21Z" fill="#ff3b1f"/><rect x="' + (x - 8) + '" y="78" width="16" height="15" fill="#ffc928"/><path d="M' + (x - 11) + ' 79L' + x + ' 64l11 15Z" fill="#231f20"/>' +
          '<path d="M' + (x + 700) + ' 172q90-46 180-20t190-10t160 30Z" fill="#2fb35a"/>' +
          '<path d="M' + (x + 1500) + ' 172v-22h150v-26h34v26h30v22Z" fill="#b23a1e"/><path d="M' + (x + 1664) + ' 122v-22h10v22" fill="#231f20"/>' +
          '<path d="M' + (x + 2300) + ' 152H' + (x + 2760) + 'M' + (x + 2300) + ' 152q70-14 110-56q100 92 210 0q50 42 140 56" stroke="#231f20" stroke-width="5" fill="none"/><path d="M' + (x + 2404) + ' 92h12v80h-12ZM' + (x + 2614) + ' 92h12v80h-12Z" fill="#231f20"/>' +
          '<path d="M' + (x - 420) + ' 172q80-36 170-18t150 18Z" fill="#2fb35a"/>';
      }
      var scene = '<rect x="-3600" y="-80" width="10800" height="260" fill="#ffe7a8"/><rect x="-3600" y="172" width="10800" height="220" fill="#2a6fd0"/>' + land(-3600) + land(0) + land(3600);
      var groups = $$('.views div', el).map(function (v) { v.innerHTML = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><g>' + scene + '</g></svg>'; return $('g', v); });
      var helm = $('.helm', el), rot = $('.rot', el), thr = $('input', el);
      var s = { w: 0, t: 0.3, fr: 0, ft: 0.3, h: 342, v: 4, smooth: true, clock: 0 }, drag = null;
      function set(v) { s.w = Math.max(-270, Math.min(270, v)); rot.setAttribute('transform', 'rotate(' + s.w.toFixed(1) + ')'); helm.setAttribute('aria-valuenow', Math.round(s.w)); }
      function ang(e) { var b = helm.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; }
      on(helm, 'pointerdown', function (e) { drag = ang(e); helm.setPointerCapture(e.pointerId); });
      on(helm, 'pointermove', function (e) { if (drag === null) return; var a = ang(e), d = a - drag; if (d > 180) d -= 360; if (d < -180) d += 360; drag = a; set(s.w + d); });
      ['pointerup', 'pointercancel'].forEach(function (n) { on(helm, n, function () { drag = null; }); });
      on(helm, 'keydown', function (e) { var k = { ArrowRight: 20, ArrowUp: 20, ArrowLeft: -20, ArrowDown: -20 }[e.key]; if (!k) return; set(s.w + k); e.preventDefault(); });
      on(thr, 'input', function () { s.t = thr.value / 100; });
      var keys = pair('Smoothing on', 'Smoothing off', function (a) { s.smooth = a; }); el.appendChild(keys);
      var slam = document.createElement('button'); slam.type = 'button'; slam.textContent = 'Slam it like a kid';
      on(slam, 'click', function () { thr.value = 100; s.t = 1; set(s.w > 0 ? -250 : 250); }); keys.appendChild(slam);
      function noise() { return (Math.random() - 0.5) * 0.14 + (Math.random() < 0.04 ? (Math.random() - 0.5) * 0.8 : 0); }
      function step(dt) {
        s.clock += dt;
        var nr = noise(), nt = noise() * 0.8, rr = s.w / 270 + nr, rt = s.t + nt;
        if (s.smooth) { s.fr += (rr - s.fr) * (1 - Math.exp(-dt * 3.2)); s.ft += (rt - s.ft) * (1 - Math.exp(-dt * 2.2)); } else { s.fr = rr; s.ft = rt; }
        s.v += (Math.max(0, Math.min(1, s.ft)) * 14 - s.v) * (1 - Math.exp(-dt * (s.smooth ? 0.7 : 8)));
        s.h = (s.h + s.fr * (s.v / 14 + 0.12) * 28 * dt + 360) % 360;
        var sx = s.smooth || RM ? 0 : nr * 34, sy = s.smooth || RM ? 0 : nt * 30, bob = RM ? 0 : Math.sin(s.clock * 1.4) * 3 * (s.v / 14 + 0.25);
        groups.forEach(function (g, k) { var left = (((s.h + (k - 1) * 40) * 10) % 3600 + 3600) % 3600; g.setAttribute('transform', 'translate(' + (200 - left + sx).toFixed(1) + ',' + (bob + sy).toFixed(1) + ')'); });
      }
      step(0.016); whileSeen(el, step);
    },

    /* ---- toyota: one tap, six screens. Connected, or not ---- */
    sync: function (el) {
      var places = [['Texas', 25, 76, '#ff5a3c', 'Trucks'], ['Kentucky', 76, 40, '#28b8ff', 'Sedans'], ['Mississippi', 62, 78, '#2fb35a', 'Corolla'], ['Indiana', 42, 27, '#ffb3c9', 'Minivans']];
      var screens = '<div>Tap a place</div>';
      el.innerHTML = '<div class="hub">' + screens.repeat(1) + '<div class="map">' + places.map(function (p, i) { return '<button type="button" aria-pressed="false" data-i="' + i + '" style="--b:' + p[3] + ';left:' + p[1] + '%;top:' + p[2] + '%">' + p[0] + '</button>'; }).join('') + '</div>' + screens.repeat(5) + '</div>';
      var out = $$('.hub > div:not(.map)', el), linked = true, timers = [];
      $$('.map button', el).forEach(function (b, i, all) {
        on(b, 'click', function () {
          all.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
          var p = places[i], words = [p[0], p[4], 'People', 'Places', p[0], 'Cars'];
          if (linked) { timers.forEach(clearTimeout); timers = []; }
          out.forEach(function (d, k) {
            function go() { d.style.background = p[3]; d.style.color = '#231f20'; d.textContent = words[k]; }
            if (linked) go(); else timers.push(setTimeout(go, 250 + Math.random() * 2600));
          });
          say.textContent = linked ? 'Six screens, one moment.' : 'Every screen on its own clock. Now you notice.';
        });
      });
      el.appendChild(pair('Connected', 'Unplugged', function (a) { linked = a; say.textContent = a ? 'Connected again. Tap a place.' : 'Unplugged. Tap a place.'; }));
      var say = document.createElement('p'); say.className = 'say'; say.setAttribute('aria-live', 'polite'); el.appendChild(say);
    },

    /* ---- timeline: threads across four screens; the wave crosses the gaps ---- */
    threads: function (el) {
      el.innerHTML = '<canvas class="cloth" role="img" aria-label="Threads stretched across four screens. Touching one sends a wave through its neighbors, across the gaps."></canvas>';
      var c = $('canvas', el), x = c.getContext('2d'), N = 72, a = new Float32Array(N), v = new Float32Array(N), W, H, D;
      var cols = ['#fffdf6', '#fffdf6', '#ffd731', '#fffdf6', '#ff5a3c', '#fffdf6', '#fffdf6', '#28b8ff'];
      function size() { D = Math.min(2, devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = W * D; c.height = H * D; draw(0); }
      function draw(t) {
        x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = '#231f20'; x.fillRect(0, 0, W, H);
        for (var i = 0; i < N; i++) {
          var px = (i + 0.5) / N * W, amp = a[i] * 26;
          x.strokeStyle = cols[i % cols.length]; x.lineWidth = Math.max(1.6, W / N * 0.26);
          x.beginPath(); x.moveTo(px, 0);
          for (var j = 0; j <= 18; j++) { var y = j * H / 18, k = Math.sin(y / H * Math.PI); x.lineTo(px + Math.sin(y / H * Math.PI * 3 + t * 16 + i) * amp * k + a[i] * 20 * k, y); }
          x.stroke();
        }
        x.fillStyle = '#fffdf6'; var g = Math.max(8, W * 0.014);
        for (var q = 1; q < 4; q++) x.fillRect(W * q / 4 - g / 2, 0, g, H);
      }
      var lastI = -1;
      function pluck(e) { var b = c.getBoundingClientRect(), i = Math.max(0, Math.min(N - 1, Math.floor((e.clientX - b.left) / b.width * N))); if (i === lastI) return; v[i] += (i > lastI ? 1 : -1) * 7; lastI = i; if (RM) draw(0); }
      on(c, 'pointermove', pluck); on(c, 'pointerdown', function (e) { lastI = -1; pluck(e); }); on(c, 'pointerleave', function () { lastI = -1; });
      size(); on(window, 'resize', size);
      if (RM) return;
      var idle = 0;
      whileSeen(el, function (dt, t) {
        for (var s = 0; s < 3; s++) {
          var d = dt / 3;
          for (var i = 0; i < N; i++) v[i] += ((a[i - 1] || 0) + (a[i + 1] || 0) - 2 * a[i]) * 420 * d - a[i] * 9 * d - v[i] * 1.5 * d;
          for (i = 0; i < N; i++) a[i] += v[i] * d;
        }
        idle += dt; if (idle > 3.4 && lastI < 0) { idle = 0; v[Math.floor(Math.random() * N)] += 9; }
        draw(t);
      });
    },

    /* ---- fishing: the tray is the button ---- */
    fish: function (el) {
      var F = [['walleye', 'Walleye'], ['bluegill', 'Bluegill'], ['northern-pike', 'Northern pike'], ['smallmouth-bass', 'Smallmouth bass']];
      function url(k) { return '/images/web/cases/fish-' + k + '.webp'; }
      el.innerHTML = '<div class="dock"><div class="fscreen" aria-live="polite"><b>What did you catch?</b></div><div class="tray">Put a fish here</div><div class="bucket">' +
        F.map(function (f, i) { return '<button type="button" data-i="' + i + '"><img src="' + url(f[0]) + '" alt="" loading="lazy" draggable="false" />' + f[1] + '</button>'; }).join('') + '</div></div>';
      var screen = $('.fscreen', el), tray = $('.tray', el), btns = $$('.bucket button', el);
      function land(i) {
        btns.forEach(function (b, k) { b.classList.toggle('out', k === i); });
        tray.innerHTML = '<img src="' + url(F[i][0]) + '" alt="" />';
        screen.classList.remove('pop'); void screen.offsetWidth; screen.classList.add('pop');
        screen.innerHTML = '<div><img src="' + url(F[i][0]) + '" alt="" /><b>' + F[i][1] + '</b></div>';
      }
      btns.forEach(function (b, i) {
        var ghost = null, sx, sy, moved = false;
        on(b, 'pointerdown', function (e) { sx = e.clientX; sy = e.clientY; moved = false; b.setPointerCapture(e.pointerId); });
        on(b, 'pointermove', function (e) {
          if (sx === undefined) return;
          if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { moved = true; ghost = new Image(); ghost.src = url(F[i][0]); ghost.className = 'flying'; ghost.alt = ''; document.body.appendChild(ghost); b.classList.add('out'); }
          if (!ghost) return;
          ghost.style.transform = 'translate(' + (e.clientX - 110) + 'px,' + (e.clientY - 45) + 'px) rotate(-6deg)';
          var r = tray.getBoundingClientRect(); tray.classList.toggle('over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 60 && e.clientY < r.bottom + 20);
        });
        function end() {
          sx = undefined; if (!ghost) return; ghost.remove(); ghost = null;
          if (tray.classList.contains('over')) land(i); else b.classList.remove('out');
          tray.classList.remove('over');
        }
        on(b, 'pointerup', end); on(b, 'pointercancel', end);
        on(b, 'click', function () { if (!moved) land(i); });
      });
    },

    /* ---- registration: it forgets you ---- */
    forget: function (el) {
      el.innerHTML = '<form class="kiosk" autocomplete="off" novalidate><label>Your name<input type="text" autocomplete="off" spellcheck="false" data-1p-ignore data-lpignore="true" maxlength="40" /></label><label>Your favorite fish<input type="text" autocomplete="off" spellcheck="false" maxlength="40" /></label><button class="go" type="submit">Finish</button><div class="wave" aria-live="polite"></div></form>';
      var f = $('form', el), wave = $('.wave', el), ins = $$('input', el), t = null;
      on(f, 'submit', function (e) {
        e.preventDefault(); clearTimeout(t);
        var name = ins[0].value.trim();
        wave.textContent = name ? 'Thank you, ' + name : 'Thank you'; f.classList.add('wipe'); ins.forEach(function (i) { i.blur(); i.disabled = true; });
        t = setTimeout(function () {
          ins.forEach(function (i) { i.value = ''; }); wave.textContent = 'Nobody was here';
          t = setTimeout(function () { f.classList.remove('wipe'); ins.forEach(function (i) { i.disabled = false; }); }, 2000);
        }, 1700);
      });
    },

    /* ---- elsewhere: friction in one direction only ---- */
    door: function (el) {
      var ideas = ['Draw your breakfast at 32 by 32 pixels, then animate the steam', 'Fold a plane you\'ve never made and throw it across the room three times', 'Find the chord that sounds like a sunrise', 'Drive until the scenery changes twice', 'Write about the last sound you heard'], n = 0, busy = false;
      el.innerHTML = '<div class="doors"><button type="button"><span>Somewhere better</span></button><button type="button"><i></i><span>Into Instagram</span></button></div><p class="say" aria-live="polite"></p>';
      var b = $$('.doors button', el), label = $('span', b[1]), say = $('.say', el);
      on(b[0], 'click', function () { say.textContent = ideas[n++ % ideas.length] + '. No waiting.'; });
      on(b[1], 'click', function () {
        if (busy) return; busy = true; b[1].classList.add('breathe'); label.textContent = 'Breathe in'; say.textContent = 'One breath first.';
        setTimeout(function () {
          b[1].classList.remove('breathe'); label.textContent = 'Into Instagram'; busy = false;
          say.textContent = 'You\'re in, no lecture. Bea would just ask what for, and for how long.';
        }, 4000);
      });
    }
  };

  $$('[data-toy]').forEach(function (el) { TOYS[el.dataset.toy](el); });

  /* videos play while you can see them */
  if (!RM) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var p = e.target.play(); if (p) p.catch(function () {}); } else e.target.pause(); }); }, { threshold: 0.4 });
    $$('video[data-auto]').forEach(function (v) { io.observe(v); });
  }
})();
