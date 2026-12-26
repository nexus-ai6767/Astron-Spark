/* ASTRON holiday layer: shows from 1 December to 6 January. Add ?xmas=1 to the address to preview any time. */
(function () {
  var d = new Date();
  var inSeason = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  if (!inSeason && !/[?&]xmas=1/.test(location.search)) return;
  document.documentElement.classList.add('xmas');

  function make(tag, cls, html) {
    var el = document.createElement(tag);
    el.className = cls;
    if (html) el.innerHTML = html;
    return el;
  }
  var greeting = '<span aria-hidden="true">🎄</span><span class="en">Happy holidays from ASTRON</span><span class="hi">ASTRON की ओर से छुट्टियों की शुभकामनाएँ</span>';

  var bar = document.querySelector('.nav, .simple-nav');
  if (bar) {
    var lights = make('span', 'xmas-lights');
    lights.setAttribute('aria-hidden', 'true');
    var n = Math.max(8, Math.min(30, Math.floor(innerWidth / 42)));
    for (var i = 0; i < n; i++) lights.appendChild(document.createElement('i'));
    bar.appendChild(lights);
  }

  var hero = document.querySelector('.hero-copy');
  if (hero) hero.insertBefore(make('p', 'xmas-greet', greeting), hero.firstChild);

  var footer = document.querySelector('footer');
  if (footer) footer.appendChild(make('p', 'xmas-greet xmas-foot', greeting));

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var canvas = make('canvas', '');
  canvas.id = 'xmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d'), w, h, flakes = [];

  function resize() {
    var r = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * r; canvas.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    var count = w < 700 ? 70 : 170;
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 2.6 + .9, v: Math.random() * 25 + 18, p: Math.random() * 6.28
    });
  }
  var last = 0;
  function draw(t) {
    var dt = Math.min((t - last) / 1000, .05); last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(240,246,255,.8)';
    ctx.beginPath();
    flakes.forEach(function (f) {
      f.y += f.v * dt;
      f.x += Math.sin(t / 1400 + f.p) * 12 * dt;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      ctx.moveTo(f.x + f.r, f.y);
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
    });
    ctx.fill();
    requestAnimationFrame(draw);
  }
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
})();

/* Music: "Jingle Bells" (1857), generated in the browser, so there is no audio file. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !document.documentElement.classList.contains('xmas')) return;
  var freq = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392 };
  var tune = ('E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 ' +
              'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4').split(' ');
  var ctx, out, timer, next = 0, i = 0, playing = false;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'xmas-music';
  function label() {
    var blocked = playing && ctx.state !== 'running';
    btn.textContent = blocked ? '🔈 Tap for music' : playing ? '🔊 Music on' : '🔈 Play music';
    btn.setAttribute('aria-pressed', playing && !blocked);
  }

  function note(f, at, len) {
    [[2, .5], [4, .1]].forEach(function (h) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * h[0];
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(h[1], at + .01);
      g.gain.exponentialRampToValueAtTime(.001, at + Math.max(len, .5));
      o.connect(g); g.connect(out);
      o.start(at); o.stop(at + Math.max(len, .5));
    });
  }
  function schedule() {
    while (next < ctx.currentTime + 1.5) {
      var n = tune[i], len = parseFloat(n.slice(1)) * .33;
      note(freq[n[0]], next, len);
      next += len;
      i = (i + 1) % tune.length;
      if (!i) next += 1.5;
    }
  }
  function start() {
    if (!ctx) {
      ctx = new AC();
      out = ctx.createGain();
      var limiter = ctx.createDynamicsCompressor();
      out.connect(limiter);
      limiter.connect(ctx.destination);
      ctx.onstatechange = function () { if (ctx) label(); };
    }
    ctx.resume();
    next = ctx.currentTime + .1; i = 0;
    out.gain.value = .6;
    playing = true;
    schedule();
    timer = setInterval(schedule, 500);
    label();
  }
  function stop() {
    playing = false;
    clearInterval(timer);
    ctx.close(); ctx = null;
    label();
  }
  function remember(off) { try { localStorage.setItem('xmas-music-off', off ? '1' : ''); } catch (e) {} }
  btn.addEventListener('click', function () {
    if (playing && ctx.state !== 'running') { ctx.resume(); return; }
    remember(playing);
    playing ? stop() : start();
  });
  /* Browsers that block autoplay let sound begin at the visitor's first tap, click or key press. */
  ['click', 'touchend', 'keydown'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (playing && ctx.state !== 'running' && !btn.contains(e.target)) ctx.resume();
    }, true);
  });
  document.addEventListener('visibilitychange', function () {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume();
  });
  document.body.appendChild(btn);
  var muted = false;
  try { muted = localStorage.getItem('xmas-music-off') === '1'; } catch (e) {}
  muted ? label() : start();
})();
