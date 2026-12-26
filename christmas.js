/* ASTRON holiday layer: shows from 1 December to 10 January. Add ?xmas=1 to the address to preview any time. */
(function () {
  var d = new Date();
  var inSeason = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 10);
  if (!inSeason && !/[?&]xmas=1/.test(location.search)) return;
  document.documentElement.classList.add('xmas');

  function make(tag, cls, html) {
    var el = document.createElement(tag);
    el.className = cls;
    if (html) el.innerHTML = html;
    return el;
  }
  var greeting = '<span aria-hidden="true">🎄</span><span class="en">Happy holidays from ASTRON</span><span class="hi">ASTRON की ओर से छुट्टियों की शुभकामनाएँ</span>';
  if (d.getMonth() === 0) greeting = '<span aria-hidden="true">🎆</span><span class="en">Happy New Year from ASTRON</span><span class="hi">ASTRON की ओर से नव वर्ष की शुभकामनाएँ</span>';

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
  var dot = document.createElement('canvas'); dot.width = dot.height = 32;
  var dc = dot.getContext('2d'), soft = dc.createRadialGradient(16, 16, 0, 16, 16, 16);
  soft.addColorStop(0, '#fff'); soft.addColorStop(.4, 'rgba(235,245,255,.9)'); soft.addColorStop(1, 'rgba(160,200,255,0)');
  dc.fillStyle = soft; dc.fillRect(0, 0, 32, 32);

  function resize() {
    var r = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * r; canvas.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    var count = w < 700 ? 70 : 170;
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push({
      x: Math.random() * w, y: Math.random() * h, z: .3 + Math.random() * .7, p: Math.random() * 6.28
    });
  }
  var last = 0;
  function draw(t) {
    var dt = Math.min((t - last) / 1000, .05); last = t;
    ctx.clearRect(0, 0, w, h);
    flakes.forEach(function (f) {
      f.y += (12 + f.z * f.z * 55) * dt;
      f.x += Math.sin(t / 1600 + f.p) * 18 * f.z * dt;
      if (f.y > h + 6) { f.y = -8; f.x = Math.random() * w; }
      var size = 2 + f.z * f.z * 8;
      ctx.globalAlpha = .25 + f.z * .65;
      ctx.drawImage(dot, f.x, f.y, size, size);
    });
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
    btn.textContent = '♪';
    btn.dataset.state = blocked ? 'blocked' : playing ? 'on' : 'off';
    btn.setAttribute('aria-label', blocked ? 'Tap to start music' : playing ? 'Turn music off' : 'Play music');
    btn.title = btn.getAttribute('aria-label');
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

/* Celebration button: a Christmas scene, then a New Year scene. The snowfall carries on afterwards. */
(function () {
  if (!document.documentElement.classList.contains('xmas')) return;
  var now = new Date();
  var year = now.getFullYear() + (now.getMonth() >= 6 ? 1 : 0);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function add(parent, tag, cls, text) {
    var el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  /* A Christmas tree drawn as a small neural web, to match the ASTRON artwork. */
  function treeArt() {
    var pts = [[100,22],[78,66],[122,66],[92,80],[108,80],[60,120],[140,120],[82,132],[118,132],[38,182],[162,182],[72,188],[100,150],[128,188],[100,196]];
    var links = '0-1 0-2 1-3 2-4 3-4 1-5 2-6 5-7 6-8 7-8 5-9 6-10 9-11 11-14 14-13 13-10 3-12 4-12 7-12 8-12 12-11 12-13 12-14 1-4 0-3 0-4';
    var lines = links.split(' ').map(function (l, i) {
      var p = l.split('-'), a = pts[p[0]], b = pts[p[1]];
      return '<path pathLength="1" style="animation-delay:' + i * .07 + 's" d="M' + a + 'L' + b + '"/>';
    }).join('');
    var dots = pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6"/>'; }).join('');
    return '<svg class="xmas-tree" viewBox="0 0 200 230" aria-hidden="true">' + lines + dots +
      '<path class="star" d="M100 2l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/><path pathLength="1" d="M100 196v24M80 220h40"/></svg>';
  }
  /* Sleigh and two reindeer in silhouette, facing right. */
  var deer = '<path d="M8 30q2-7 12-7h14l7-12 8 1 3 5-8 2-4 13-4 3 5 15h-3l-8-13H19l-9 13H7l7-15q-5-1-6-5z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M43 11l-5-10m2 4l-6-1m13 7l3-10m-2 5l6-3"/>';
  var sleighArt = '<svg class="xmas-sleigh" viewBox="0 0 230 56" fill="currentColor" aria-hidden="true">' +
    '<path d="M6 22q8 0 10 14h34q8-1 9-9 5 4 2 12-3 7-11 7H18Q6 44 6 22z"/><path fill="none" stroke="currentColor" stroke-width="2.5" d="M8 52h48q9 0 9-9M18 46v6m28-6v6"/>' +
    '<path d="M24 34q-1-12 7-14l1-6 9 3-4 3q8 3 8 14z"/><path fill="none" stroke="currentColor" d="M50 30Q110 44 185 30"/>' +
    '<g transform="translate(90 4)">' + deer + '</g><g transform="translate(165)">' + deer + '</g></svg>';

  var dock = add(document.body, 'div', 'xmas-dock');
  var btn = add(dock, 'button', 'xmas-party', '✦ Celebrate ' + year);
  btn.type = 'button';
  var music = document.querySelector('.xmas-music');
  if (music) dock.appendChild(music);

  btn.addEventListener('click', function () {
    var hi = document.documentElement.lang.indexOf('hi') === 0;
    var show = add(document.body, 'div', 'xmas-show');
    show.setAttribute('role', 'dialog');
    show.setAttribute('aria-label', 'Holiday celebration');
    var sky = add(show, 'div', 'xmas-sky');
    var title = add(show, 'p', 'xmas-title', hi ? 'क्रिसमस की शुभकामनाएँ' : 'Merry Christmas');
    title.setAttribute('aria-live', 'polite');
    var close = add(show, 'button', 'xmas-close', hi ? 'बंद करें' : 'Close');
    close.type = 'button';
    close.focus();
    var timers = [];

    function end() {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      show.remove();
      document.removeEventListener('keydown', key);
      btn.focus();
    }
    function key(e) { if (e.key === 'Escape') end(); }
    close.addEventListener('click', end);
    document.addEventListener('keydown', key);

    sky.innerHTML = treeArt() + (still ? '' : sleighArt);
    if (!still) for (var i = 0; i < 26; i++) {
      var drop = add(sky, 'span', 'xmas-drop', i % 2 ? '✦' : '❄\uFE0E');
      drop.style.cssText = 'left:' + Math.random() * 98 + '%;font-size:' + (10 + Math.random() * 18) +
        'px;animation-delay:' + Math.random() * 3 + 's';
    }

    var raf;
    function fireworks() {
      var cv = add(sky, 'canvas', 'xmas-fire'), c = cv.getContext('2d');
      var w = cv.width = innerWidth, h = cv.height = innerHeight;
      var bits = [], last = 0, next = 0;
      (function frame(t) {
        raf = requestAnimationFrame(frame);
        var k = Math.min((t - last || 16) / 16.7, 3); last = t || 0;
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = 'rgba(0,0,0,' + .18 * k + ')'; c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = 'lighter';
        if (t > next) {
          next = (t || 0) + 450;
          var x = w * (.12 + Math.random() * .76), y = h * (.12 + Math.random() * .45);
          var hue = [205, 188, 250, 42, 355][Math.floor(Math.random() * 5)];
          for (var i = 0; i < 80; i++) {
            var a = Math.random() * 6.283, v = Math.sqrt(Math.random()) * Math.min(w, 700) / 120;
            bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue: hue });
          }
        }
        bits = bits.filter(function (b) { return b.life > 0; });
        bits.forEach(function (b) {
          b.x += b.vx * k; b.y += b.vy * k;
          b.vx *= Math.pow(.97, k); b.vy = b.vy * Math.pow(.97, k) + .05 * k; b.life -= .014 * k;
          c.fillStyle = 'hsla(' + b.hue + ',100%,70%,' + Math.max(b.life, 0) + ')';
          c.fillRect(b.x, b.y, 2.4, 2.4);
        });
      })(0);
    }
    timers.push(setTimeout(function () {
      sky.textContent = '';
      title.textContent = (hi ? 'स्वागत है ' : 'Welcome ') + year;
      title.classList.add('newyear');
      if (!still) fireworks();
    }, 6000));
    timers.push(setTimeout(end, 14000));
  });
})();
