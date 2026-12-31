(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const navigation = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const isReload = navigation ? navigation.type === 'reload' : !!(performance.navigation && performance.navigation.type === 1);
  const preview = params.get('preview') === '1' && !isReload;
  const demo = params.get('demo') === '1' || (params.get('preview') === '1' && isReload);
  // 12:00 AM January 1, 2027 in Cairo (UTC+2).
  const TARGET = Date.UTC(2026, 11, 30, 22, 0, 0);
  let deadline = demo ? Date.now() + 5000 : TARGET;
  let clockReady = false;
  const lock = $('lock'), site = $('site'), fx = $('fx');
  let opened = false, timer = null, skew = 0;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  /* ---------- snow: one layer over the whole page, on every screen ---------- */
  (function () {
    var cv = document.getElementById('snowfall');
    if (!cv) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var flakes = [], W = 0, H = 0, dpr = 1, raf = null, last = 0;

    function make(anywhere) {
      var r = 0.9 + Math.random() * 1.65;
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : -8,
        r: r,
        v: 26 + Math.random() * 58 * (1 - (r - 0.9) / 3.4 * 0.45),
        a: 0.14 + Math.random() * 0.3,
        p: Math.random() * 6.2832,
        w: 0.4 + Math.random() * 0.9
      };
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.min(240, Math.max(45, Math.round(W * H / 4700)));
      if (flakes.length !== want) {
        flakes = [];
        for (var i = 0; i < want; i++) flakes.push(make(true));
      }
    }
    function draw(dt) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (dt) {
          f.y += f.v * dt;
          f.p += f.w * dt;
          f.x += (Math.sin(f.p) * 9 + 5) * dt;
          if (f.y - f.r > H + 8) { f.y = -8; f.x = Math.random() * W; }
          if (f.x > W + 10) f.x = -10;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,244,230,' + f.a.toFixed(2) + ')';
        ctx.fill();
      }
    }
    function loop(t) {
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
      last = t;
      draw(dt);
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(loop); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    size();
    if (reduce) draw(0); else start();
    window.addEventListener('resize', function () { size(); if (reduce) draw(0); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
  })();

  /* ---------- celebration ---------- */
  function celebrate(done) {
    var ctx = fx.getContext('2d');
    if (!ctx || reducedMotion) { done(); return; }
    var W, H, parts = [], bursts = [], ribbons = [], t0 = performance.now(), DUR = 5400;
    var ny = document.getElementById('ny'), nyOn = false, nyOut = false;
    function size() {
      W = fx.width = Math.floor(window.innerWidth * Math.min(devicePixelRatio || 1, 2));
      H = fx.height = Math.floor(window.innerHeight * Math.min(devicePixelRatio || 1, 2));
    }
    size();
    var colors = ['#f7e7c8', '#c9a24b', '#e6c3b4', '#fbf6ec', '#d4555f', '#ffd9a0', '#b3122b'];
    var i;
    for (i = 0; i < 190; i++) {
      parts.push({
        x: Math.random() * W, y: -Math.random() * H * 0.9,
        vx: (Math.random() - 0.5) * 1.9, vy: 2.0 + Math.random() * 4.2,
        r: 3 + Math.random() * 6, c: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.26
      });
    }
    for (i = 0; i < 22; i++) {
      ribbons.push({
        x: Math.random() * W, y: -Math.random() * H,
        vx: (Math.random() - 0.5) * 1.1, vy: 1.7 + Math.random() * 2.6,
        len: 26 + Math.random() * 40, w: 3 + Math.random() * 3,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.16,
        c: colors[(Math.random() * colors.length) | 0]
      });
    }
    function burst(x, y) {
      var n = 64, arr = [];
      for (var k = 0; k < n; k++) {
        var ang = (k / n) * Math.PI * 2, sp = 2.4 + Math.random() * 5.6;
        arr.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1, c: colors[(Math.random() * colors.length) | 0] });
      }
      bursts.push(arr);
    }
    var next = 0, finished = false, safety = null;
    function finish() {
      if (finished) return;
      finished = true;
      if (safety) clearTimeout(safety);
      if (ny) { ny.className = ''; }
      ctx.clearRect(0, 0, W, H);
      fx.classList.remove('on');
      if (done) done();
    }
    safety = setTimeout(finish, DUR + 900);
    function frame(t) {
      var el = t - t0;
      ctx.clearRect(0, 0, W, H);

      // opening flash: a warm wash over the velvet for the first half second
      if (el < 520) {
        var f = 1 - el / 520;
        var g = ctx.createRadialGradient(W / 2, H * 0.44, 0, W / 2, H * 0.44, Math.max(W, H) * 0.75);
        g.addColorStop(0, 'rgba(255,246,228,' + (0.42 * f).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(201,162,75,' + (0.18 * f).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      if (el > next && el < DUR - 1400) { burst(Math.random() * W, H * (0.12 + Math.random() * 0.45)); next = el + 360; }

      // the words write themselves while the bursts are going
      if (ny && !nyOn && el > 800) {
        nyOn = true;
        ny.classList.add('on');
        requestAnimationFrame(function () { ny.classList.add('writing'); });
      }
      if (ny && nyOn && !nyOut && el > 4700) { nyOut = true; ny.classList.add('out'); }

      ribbons.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.012; p.rot += p.vr;
        if (p.y > H + 60) { p.y = -60; p.x = Math.random() * W; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.globalAlpha = 0.9;
        ctx.fillRect(-p.w / 2, -p.len / 2, p.w, p.len);
        ctx.restore();
      });
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.rot += p.vr;
        if (p.y > H + 30) { p.y = -30; p.x = Math.random() * W; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.globalAlpha = 0.95;
        ctx.fillRect(-p.r / 2, -p.r, p.r, p.r * 2);
        ctx.restore();
      });
      bursts.forEach(function (arr) {
        arr.forEach(function (p) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.985; p.vy *= 0.985; p.life -= 0.011;
          if (p.life > 0) {
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.c;
            ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 6.2832); ctx.fill();
          }
        });
      });
      ctx.globalAlpha = 1;
      if (el < DUR && !finished) requestAnimationFrame(frame);
      else finish();
    }
    fx.classList.add('on');
    requestAnimationFrame(frame);
  }

  // A server Date header is useful on a hosted site; direct file opening uses the device time.
  async function hostTime() {
    if (location.protocol === 'file:' || demo || preview) return null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2200);
    try {
      const start = Date.now();
      const response = await fetch('t.txt?x=' + start, {method:'HEAD', cache:'no-store', signal:controller.signal});
      const server = Date.parse(response.headers.get('date') || '');
      return response.ok && Number.isFinite(server) ? server + (Date.now() - start) / 2 : null;
    } catch { return null; }
    finally { clearTimeout(timeout); }
  }

  function paint(ms) {
    let seconds = Math.max(0, Math.ceil(ms / 1000));
    const d = Math.floor(seconds / 86400); seconds %= 86400;
    const h = Math.floor(seconds / 3600); seconds %= 3600;
    const m = Math.floor(seconds / 60); seconds %= 60;
    for (const [id, n] of [['cd-d',d],['cd-h',h],['cd-m',m],['cd-s',seconds]]) $(id).textContent = String(n).padStart(2,'0');
  }

  function showGate() {
    lock.hidden = true;
    site.hidden = false;
    document.body.classList.add('locked');
    window.scrollTo(0, 0);
  }
  function unlock(skipAnimation = false) {
    if (opened) return;
    opened = true;
    clearInterval(timer);
    lock.classList.add('gone');
    if (skipAnimation || reducedMotion) showGate();
    else celebrate(showGate);
  }
  function tick() {
    if (opened || !clockReady) return;
    const left = deadline - (Date.now() + skew);
    paint(left);
    if (left <= 0) unlock();
  }
  function start() {
    if (preview) { unlock(true); return; }
    // Preserve Cairo midnight; after it passes, replay a five-second countdown.
    const replayCaption = () => {
      document.querySelector('.wait').textContent = 'Get ready for the surprise.';
      document.querySelector('.timezone').textContent = 'Celebrating 2027';
    };
    if (demo || Date.now() >= TARGET) {
      paint(5000);
      replayCaption();
    } else paint(TARGET - Date.now());
    hostTime().then(now => {
      if (now !== null) skew = now - Date.now();
      const current = Date.now() + skew;
      if (demo || current >= TARGET) {
        deadline = current + 2000;
        replayCaption();
      } else {
        deadline = TARGET;
        document.querySelector('.wait').textContent = 'Come back at midnight, December 31.';
        document.querySelector('.timezone').textContent = 'Cairo time · January 1, 2027';
      }
      clockReady = true;
      tick();
      if (!opened) timer = setInterval(tick, 250);
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    window.addEventListener('pageshow', tick);
  }

  // Open the red envelope, then move directly to the automatic gift animation.
  let giftOpened = false;
  function openGift() {
    if (!opened || giftOpened) return;
    giftOpened = true;
    $('gate').classList.add('opening');
    $('envbtn').disabled = true;
    $('envelope').disabled = true;
    setTimeout(function () {
      const next = new URL('Memories_Christmas_Updated/index.html', location.href);
      next.searchParams.set('from', 'envelope');
      next.searchParams.set('mode', demo || preview ? 'demo' : 'live');
      location.replace(next.href);
    }, reducedMotion ? 0 : 520);
  }
  $('envbtn').addEventListener('click', openGift);
  $('envelope').addEventListener('click', openGift);
  start();
})();
