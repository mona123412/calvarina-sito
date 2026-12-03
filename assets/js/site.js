/* ==========================================================================
   CALVARINA, script unico per tutte le pagine (nessuna libreria)
   01 Utilita            05 Fischio             09 Guida: indice attivo
   02 Barra e menu       06 Modalita (schede)   10 Codice: pulsante Copia
   03 Entrate            07 Bomba               11 Problemi: ricerca
   04 Hero con lo scroll 08 Pallino e bersagli  12 Commenti (giscus)
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 01 Utilita ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };
  var smoothstep = function (p, e0, e1) { var t = clamp((p - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('visibilitychange', function () {
    document.body.classList.toggle('paused', document.hidden);
  });

  /* ---------- 02 Barra e menu ---------- */
  var nav = $('.nav');
  if (nav) {
    var alwaysSolid = nav.classList.contains('solid');
    var navSolid = alwaysSolid;
    var navHero = $('.hero');
    var onNavScroll = function () {
      /* sulla Home la barra resta trasparente per tutta la discesa del video */
      var limit = (navHero && navHero.offsetHeight) ? navHero.offsetTop + navHero.offsetHeight - 72 : 24;
      var s = alwaysSolid || window.scrollY > limit;
      if (s !== navSolid) { navSolid = s; nav.classList.toggle('solid', s); }
    };
    window.addEventListener('scroll', onNavScroll, { passive: true });
    onNavScroll();

    var toggle = $('.nav-toggle', nav), links = $('.nav-links', nav);
    if (toggle && links) {
      var setMenu = function (open) {
        links.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) nav.classList.add('solid'); else onNavScroll();
        if (!open) navSolid = nav.classList.contains('solid');
      };
      toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
      links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
      });
    }
  }

  /* ---------- 03 Entrate ---------- */
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        revealIO.unobserve(el);
        setTimeout(function () { el.classList.add('done'); }, 1700);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    $$('.rv, [data-in]').forEach(function (el) { revealIO.observe(el); });

    /* elementi vivi: girano solo quando sono sullo schermo */
    var liveIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('live', en.isIntersecting); });
    }, { threshold: 0.15 });
    $$('[data-live]').forEach(function (el) { liveIO.observe(el); });

    /* sfondi caricati solo quando servono */
    var bgIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.backgroundImage = "url('" + en.target.getAttribute('data-bg') + "')";
        bgIO.unobserve(en.target);
      });
    }, { rootMargin: '600px 0px' });
    $$('[data-bg]').forEach(function (el) { bgIO.observe(el); });
  } else {
    $$('.rv, [data-in]').forEach(function (el) { el.classList.add('in', 'done'); });
    $$('[data-bg]').forEach(function (el) { el.style.backgroundImage = "url('" + el.getAttribute('data-bg') + "')"; });
  }

  /* ---------- 04 Hero con lo scroll ---------- */
  var hero = $('.hero');
  if (hero) (function () {
    var stage = $('.stage', hero);
    var video = $('video', stage);
    var ring = $('.ring', stage);
    var num = $('.count-num', stage);
    var posterA = $('.poster-start', stage), posterB = $('.poster-end', stage);
    var VIDEO_URL = 'assets/video/hero-scrub.mp4';
    var VIDEO_BYTES = 3514859;            /* peso reale del file: usato se il server non lo dichiara */
    var POSTER = 'assets/img/hero-poster.jpg', ENDING = 'assets/img/hero-ending.jpg';
    var VIA_AT = 0.88;

    /* LE CINQUE CONDIZIONI: identiche a quelle in style.css */
    var GATES = [
      '(max-width: 720px)',
      '(orientation: portrait) and (max-width: 1024px)',
      '(orientation: portrait) and (pointer: coarse)',
      '(orientation: landscape) and (pointer: coarse) and (max-height: 560px)',
      '(prefers-reduced-motion: reduce)'
    ];

    /* testo diviso in parole, una volta sola */
    function splitWords(el, spread) {
      var text = el.textContent;
      var words = text.split(' ');
      el.textContent = '';
      var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = text;
      var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
      words.forEach(function (w, i) {
        var s = document.createElement('span'); s.className = 'w';
        s.textContent = w + (i < words.length - 1 ? ' ' : '');
        s.style.setProperty('--th', (i / Math.max(1, words.length) * spread).toFixed(3));
        vis.appendChild(s);
      });
      el.appendChild(sr); el.appendChild(vis);
    }
    $$('.band[data-fx="drift"] .line, .band[data-fx="rise"] .line', stage).forEach(function (el) { splitWords(el, 0.45); });
    $$('.band[data-fx="drift"] .sub, .band[data-fx="rise"] .sub', stage).forEach(function (el) {
      splitWords(el, 0.3);
      $$('.w', el).forEach(function (w) { w.style.setProperty('--th', (0.3 + parseFloat(w.style.getPropertyValue('--th'))).toFixed(3)); });
    });
    $$('.band[data-fx="focus"] .line', stage).forEach(function (el) {
      var text = el.textContent; el.textContent = '';
      var a = document.createElement('span'); a.className = 'sharp'; a.textContent = text;
      var b = document.createElement('span'); b.className = 'soft'; b.setAttribute('aria-hidden', 'true'); b.textContent = text;
      el.appendChild(a); el.appendChild(b);
    });

    var bandEls = $$('.band', stage);
    var bands = bandEls.map(function (el, i) {
      return { el: el, a: parseFloat(el.dataset.a), b: parseFloat(el.dataset.b), ramp: parseFloat(el.dataset.ramp) || 0,
               first: i === 0, last: i === bandEls.length - 1, op: -1, k: -1, live: null };
    });

    var target = 0, shown = 0, rafId = null, lastTick = 0, heroOnScreen = true;
    var loadK = 0, lastN = null, lastVia = null, lastScrolled = null, lastEnd = -1;
    var seekBusy = false, pendingTime = null;

    function heroProgress() {
      var range = hero.offsetHeight - window.innerHeight;
      if (range <= 0) return 0;
      return clamp(-hero.getBoundingClientRect().top / range, 0, 1);
    }

    function requestSeek(t) {
      if (!video.duration || !isFinite(video.duration)) return;
      t = Math.min(t, video.duration - 0.03);
      if (seekBusy) { pendingTime = t; return; }
      if (Math.abs(video.currentTime - t) < 0.004) return;
      seekBusy = true;
      video.currentTime = t;
    }
    video.addEventListener('seeked', function () {
      seekBusy = false;
      if (pendingTime !== null) { var t = pendingTime; pendingTime = null; requestSeek(t); }
    });
    video.addEventListener('error', function () { seekBusy = false; pendingTime = null; failVideo(); });

    function updateCaptions(p) {
      for (var i = 0; i < bands.length; i++) {
        var bd = bands[i], a = bd.a, b = bd.b;
        var f = Math.min(0.02, (b - a) / 3);
        var op = (bd.first ? 1 : smoothstep(p, a, a + f)) * (bd.last ? 1 : 1 - smoothstep(p, b - f, b));
        var k = clamp((p - a) / (bd.ramp || Math.min(0.025, (b - a) * 0.35)), 0, 1);
        if (bd.first) k = Math.max(k, loadK);
        if (Math.abs(op - bd.op) > 0.004 || (op === 0 && bd.op !== 0) || (op === 1 && bd.op !== 1)) { bd.op = op; bd.el.style.opacity = op.toFixed(3); }
        if (Math.abs(k - bd.k) > 0.008 || (k === 1 && bd.k !== 1) || (k === 0 && bd.k !== 0)) { bd.k = k; bd.el.style.setProperty('--k', k.toFixed(3)); }
        var live = op > 0.6;
        if (live !== bd.live) { bd.live = live; bd.el.classList.toggle('live', live); bd.el.inert = !live; }
      }
      /* conto alla rovescia: scrive solo quando il numero cambia */
      var via = p >= VIA_AT;
      var n = via ? 0 : 10 - Math.min(9, Math.floor(p / (VIA_AT / 10)));
      if (n !== lastN) {
        var had = lastN !== null;
        lastN = n;
        if (!via) {
          num.textContent = n;
          if (had) { var a2 = num.classList.contains('tick-a'); num.classList.toggle('tick-a', !a2); num.classList.toggle('tick-b', a2); }
        }
      }
      if (via !== lastVia) { lastVia = via; stage.classList.toggle('is-via', via); }
      var sc = p > 0.015;
      if (sc !== lastScrolled) { lastScrolled = sc; stage.classList.toggle('scrolled', sc); }
      /* senza video il viaggio lo portano le due immagini */
      var e = smoothstep(p, 0.42, 0.62);
      if (Math.abs(e - lastEnd) > 0.01 || (e === 1 && lastEnd !== 1) || (e === 0 && lastEnd !== 0)) { lastEnd = e; posterB.style.opacity = e.toFixed(2); }
    }

    function tick(now) {
      var dt = Math.min(100, now - (lastTick || now));
      lastTick = now;
      var k = 0.16;
      shown += (target - shown) * (1 - Math.pow(1 - k, dt / 16.667));
      if (Math.abs(target - shown) < 0.0005) { shown = target; rafId = null; lastTick = 0; }
      else rafId = requestAnimationFrame(tick);
      requestSeek(shown * (video.duration || 0));
      updateCaptions(shown);
    }
    function onScroll() {
      target = heroProgress();
      if (rafId === null && heroOnScreen) rafId = requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        heroOnScreen = en[0].isIntersecting;
        if (heroOnScreen && scrubOn) onScroll();
      }).observe(hero);
    }

    /* video come Blob, dietro al poster, con anello di caricamento vero */
    var started = false, inited = false;
    function failVideo() { stage.classList.add('video-failed'); }
    function loadHeroBlob() {
      var ctrl = new AbortController();
      var watchdog = setTimeout(function () { ctrl.abort(); }, 20000);
      return fetch(VIDEO_URL, { priority: 'low', signal: ctrl.signal }).then(function (res) {
        if (!res.ok || !res.body) throw new Error('video');
        var total = Number(res.headers.get('Content-Length')) || VIDEO_BYTES;
        var reader = res.body.getReader(), chunks = [], got = 0, lastRing = 0;
        function pump() {
          return reader.read().then(function (r) {
            if (r.done) return;
            clearTimeout(watchdog);
            watchdog = setTimeout(function () { ctrl.abort(); }, 20000);
            chunks.push(r.value); got += r.value.length;
            var frac = Math.min(1, got / total), now = performance.now();
            if (now - lastRing > 100 || frac === 1) { lastRing = now; ring.style.setProperty('--ld', Math.round(126 * (1 - frac))); }
            return pump();
          });
        }
        return pump().then(function () {
          clearTimeout(watchdog);
          ring.style.setProperty('--ld', 0);
          video.src = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
          video.load();
          video.addEventListener('canplay', function () {
            requestSeek(heroProgress() * video.duration);
            stage.classList.add('video-ready');
          }, { once: true });
        });
      });
    }
    function startBlobFetch() {
      if (started) return; started = true;
      loadHeroBlob().catch(failVideo);
    }
    function initHeroOnce() {
      if (inited) return; inited = true;
      posterA.style.backgroundImage = "url('" + POSTER + "')";
      posterB.style.backgroundImage = "url('" + ENDING + "')";
      var img = new Image();
      img.onload = startBlobFetch; img.onerror = startBlobFetch; img.src = POSTER;
      setTimeout(startBlobFetch, 4000);
      /* la prima fascia si compone da sola all'apertura, poi passa allo scroll */
      var t0 = null;
      (function ramp(now) {
        if (t0 === null) t0 = now;
        var t = clamp((now - t0 - 250) / 900, 0, 1);
        loadK = t * t * (3 - 2 * t);
        updateCaptions(shown);
        if (t < 1) requestAnimationFrame(ramp);
      })(performance.now());
    }

    var scrubOn = false;
    function enableScrub() {
      if (scrubOn) return; scrubOn = true;
      initHeroOnce();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      bands.forEach(function (b) { b.op = -1; b.k = -1; b.live = null; });
      lastN = null; lastVia = null; lastScrolled = null; lastEnd = -1;
      shown = target = heroProgress();
      updateCaptions(shown);
      onScroll();
    }
    function disableScrub() {
      if (!scrubOn) return; scrubOn = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; lastTick = 0; }
    }
    function applyHeroMode() {
      if (GATES.some(function (q) { return matchMedia(q).matches; })) disableScrub();
      else enableScrub();
    }
    var MQLS = GATES.map(function (q) { return matchMedia(q); });
    MQLS.forEach(function (m) {
      if (m.addEventListener) m.addEventListener('change', applyHeroMode); else m.addListener(applyHeroMode);
    });
    applyHeroMode();
  })();

  /* ---------- 05 Fischio (generato dal browser, solo su richiesta) ---------- */
  var actx = null;
  function whistle() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!actx) actx = new AC();
    if (actx.state === 'suspended') actx.resume();
    var t = actx.currentTime + 0.02, dur = 0.95;
    var out = actx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.2, t + 0.035);
    out.gain.setValueAtTime(0.2, t + dur - 0.14);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(actx.destination);
    /* la pallina dentro il fischietto: un tremolio veloce dell'altezza */
    var lfo = actx.createOscillator(); lfo.frequency.value = 41;
    var lfoGain = actx.createGain(); lfoGain.gain.value = 130;
    lfo.connect(lfoGain);
    [[2890, 0.6], [3210, 0.38]].forEach(function (v) {
      var o = actx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(v[0] * 0.88, t);
      o.frequency.exponentialRampToValueAtTime(v[0], t + 0.07);
      lfoGain.connect(o.frequency);
      var g = actx.createGain(); g.gain.value = v[1];
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + dur + 0.02);
    });
    /* il soffio */
    var len = Math.floor(actx.sampleRate * dur), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var noise = actx.createBufferSource(); noise.buffer = buf;
    var bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3050; bp.Q.value = 3;
    var ng = actx.createGain(); ng.gain.value = 0.16;
    noise.connect(bp); bp.connect(ng); ng.connect(out);
    noise.start(t); noise.stop(t + dur);
    lfo.start(t); lfo.stop(t + dur + 0.02);
  }
  $$('[data-whistle]').forEach(function (b) { b.addEventListener('click', whistle); });

  /* ---------- 06 Modalita (schede) ---------- */
  var modes = $('.modes');
  if (modes) (function () {
    var tabs = $$('.mode-tab', modes), imgs = $$('.mode-phone img', modes);
    var current = null, timer = null, team = 0, inView = false;
    var TEAMS = [['blu', 'var(--team-blue)'], ['rossa', 'var(--team-red)']];
    function show(mode) {
      imgs.forEach(function (im) {
        var on = im.dataset.mode === mode && (mode !== 'dominio' || im.dataset.team === TEAMS[team][0]);
        im.classList.toggle('on', on);
      });
      if (mode === 'dominio') modes.style.setProperty('--tint', TEAMS[team][1]);
    }
    function clock() {
      var want = current === 'dominio' && inView && !REDUCE.matches && !document.hidden;
      if (want && !timer) timer = setInterval(function () { team = 1 - team; show('dominio'); }, 2600);
      if (!want && timer) { clearInterval(timer); timer = null; }
    }
    function select(mode, focus) {
      current = mode;
      modes.dataset.mode = mode;
      tabs.forEach(function (t) {
        var on = t.dataset.mode === mode;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      show(mode); clock();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t.dataset.mode); });
      t.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        select(tabs[(i + d + tabs.length) % tabs.length].dataset.mode, true);
      });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; clock(); }, { threshold: 0.2 }).observe(modes);
    }
    document.addEventListener('visibilitychange', clock);
    select(tabs[0].dataset.mode);
  })();

  /* ---------- 07 Bomba ---------- */
  var bomb = $('.bomb');
  if (bomb) (function () {
    var TOTAL = 30, HOLD = 3, BACK = 1.2;
    var timerEl = $('.bomb-timer', bomb), hold = $('.hold', bomb), status = $('.bomb-status', bomb), live = $('.bomb-live', bomb);
    var win = $('.bomb-end.win', bomb), lose = $('.bomb-end.lose', bomb);
    var state = 'idle', left = TOTAL, p = 0, holding = false, inView = false, raf = null, last = 0, shownSec = null, shownP = -1;

    function fmt(s) { var c = Math.ceil(s); var m = Math.floor(c / 60), r = c % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
    function draw() {
      var sec = Math.ceil(left);
      if (sec !== shownSec) { shownSec = sec; timerEl.textContent = fmt(left); timerEl.classList.toggle('low', sec <= 10 && state === 'armed'); }
      if (Math.abs(p - shownP) > 0.004 || p === 0 || p === 1) { shownP = p; hold.style.setProperty('--p', p.toFixed(3)); }
    }
    function frame(now) {
      var dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
      if (state !== 'armed') { raf = null; return; }
      left = Math.max(0, left - dt);
      p = holding ? Math.min(1, p + dt / HOLD) : Math.max(0, p - dt / BACK);
      draw();
      if (p >= 1) return finish(true);
      if (left <= 0) return finish(false);
      raf = inView ? requestAnimationFrame(frame) : null;
      if (!raf) last = 0;
    }
    function run() { if (state === 'armed' && inView && raf === null) { last = 0; raf = requestAnimationFrame(frame); } }
    function arm() {
      state = 'armed'; left = TOTAL; p = 0; holding = false; shownSec = null; shownP = -1;
      bomb.classList.remove('defused', 'exploded', 'boom'); bomb.classList.add('armed');
      win.classList.remove('in'); lose.classList.remove('in'); hold.classList.remove('down');
      status.textContent = status.dataset.text; live.textContent = '';
      draw(); run();
    }
    function finish(ok) {
      state = ok ? 'defused' : 'exploded'; raf = null; holding = false;
      bomb.classList.remove('armed'); hold.classList.remove('down');
      timerEl.classList.remove('low');
      bomb.classList.add(ok ? 'defused' : 'exploded');
      if (!ok && !REDUCE.matches) { bomb.classList.remove('boom'); void bomb.offsetWidth; bomb.classList.add('boom'); }
      (ok ? win : lose).classList.add('in');
      live.textContent = ok ? 'Bomba disinnescata! Vincono i difensori.' : 'BOOM! La bomba è esplosa.';
      var btn = $('button', ok ? win : lose); if (btn && document.activeElement === hold) btn.focus();
    }
    function press(on) {
      if (state !== 'armed') return;
      holding = on; hold.classList.toggle('down', on); run();
    }
    hold.addEventListener('pointerdown', function (e) { e.preventDefault(); hold.focus(); try { hold.setPointerCapture(e.pointerId); } catch (_) {} press(true); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { hold.addEventListener(ev, function () { press(false); }); });
    hold.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    hold.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(true); }
    });
    hold.addEventListener('keyup', function (e) {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); press(false); }
    });
    hold.addEventListener('blur', function () { press(false); });
    hold.addEventListener('click', function (e) { e.preventDefault(); });
    $$('[data-retry]', bomb).forEach(function (b) { b.addEventListener('click', function () { arm(); hold.focus(); }); });

    timerEl.textContent = fmt(TOTAL);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView && state === 'idle') arm(); else run();
      }, { threshold: 0.55 }).observe(bomb);
    } else { inView = true; arm(); }
  })();

  /* ---------- 08 Pallino e bersagli ---------- */
  var bb = $('.bb'), targets = $$('.target');
  if (bb && targets.length) (function () {
    var WIDE = matchMedia('(min-width:1300px) and (min-height:561px) and (pointer:fine)');
    var heroEl = $('.hero'), foot = $('.foot');
    var hits = targets.map(function () { return false; });
    var lastY = window.scrollY, trail = 0.12, raf = null, on = null, lastTrail = -1;
    function frame() {
      raf = null;
      if (!WIDE.matches || REDUCE.matches) { if (on !== false) { on = false; bb.classList.remove('on'); } return; }
      var y = window.scrollY, dy = y - lastY; lastY = y;
      var py = window.innerHeight * 0.42;
      var visible = y > 200;
      if (heroEl && heroEl.offsetHeight) visible = heroEl.getBoundingClientRect().bottom < py - 40;
      if (foot && foot.getBoundingClientRect().top < py + 60) visible = false;
      var spent = false;
      targets.forEach(function (t, i) {
        var r = t.getBoundingClientRect(), c = r.top + r.height / 2;
        if (!hits[i] && c <= py && visible) { hits[i] = true; t.classList.add('hit'); }
        if (hits[i] && c <= py + 4 && c > py - 340) spent = true;
      });
      var show = visible && !spent;
      if (show !== on) { on = show; bb.classList.toggle('on', show); }
      trail += (clamp(Math.abs(dy) / 46, 0.12, 1) - trail) * 0.3;
      if (Math.abs(trail - lastTrail) > 0.02) { lastTrail = trail; bb.style.setProperty('--trail', trail.toFixed(2)); }
      if (trail > 0.14) raf = requestAnimationFrame(frame);
    }
    function kick() { if (raf === null) raf = requestAnimationFrame(frame); }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });
    kick();
  })();

  /* ---------- 09 Guida: indice attivo ---------- */
  var tocLinks = $$('.toc a, .toc-m a');
  if (tocLinks.length) (function () {
    var byId = {};
    tocLinks.forEach(function (a) { var id = a.getAttribute('href').slice(1); (byId[id] = byId[id] || []).push(a); });
    var heads = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var active = null;
    function setActive(id) {
      if (id === active) return;
      if (active && byId[active]) byId[active].forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
      active = id;
      if (byId[id]) byId[id].forEach(function (a) { a.classList.add('on'); a.setAttribute('aria-current', 'location'); });
      var d = $('.toc a.on'); var box = $('.toc');
      if (d && box && box.scrollHeight > box.clientHeight) {
        var top = d.offsetTop - box.clientHeight / 2;
        box.scrollTop = clamp(top, 0, box.scrollHeight);
      }
    }
    if (!heads.length) return;
    var spyRaf = null;
    function spy() {
      spyRaf = null;
      var line = window.innerHeight * 0.28, best = null;
      for (var i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top <= line) best = heads[i]; else break; }
      setActive((best || heads[0]).id);
    }
    function spyKick() { if (spyRaf === null) spyRaf = requestAnimationFrame(spy); }
    window.addEventListener('scroll', spyKick, { passive: true });
    window.addEventListener('resize', spyKick, { passive: true });
    spy();
    var mob = $('.toc-m');
    if (mob) mob.addEventListener('click', function (e) { if (e.target.closest('a')) mob.removeAttribute('open'); });
  })();

  /* ---------- 10 Codice: pulsante Copia ---------- */
  $$('.code').forEach(function (box) {
    var pre = $('pre', box); if (!pre) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copia';
    b.setAttribute('aria-label', 'Copia il comando');
    b.addEventListener('click', function () {
      var text = pre.innerText.replace(/\n$/, '');
      var done = function () { b.textContent = 'Copiato'; b.classList.add('ok'); setTimeout(function () { b.textContent = 'Copia'; b.classList.remove('ok'); }, 1600); };
      var old = function () {
        var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { if (document.execCommand('copy')) done(); } catch (_) {}
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, old);
      else old();
    });
    box.appendChild(b);
  });

  /* ---------- 11 Problemi: ricerca ---------- */
  var search = $('#cerca');
  if (search) (function () {
    var items = $$('details.issue'), cats = $$('.issue-cat'), info = $('.search-info'), empty = $('.empty');
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var index = items.map(function (it) { return norm(it.textContent + ' ' + (it.getAttribute('data-k') || '')); });
    var total = items.length;
    function apply() {
      var terms = norm(search.value).split(/\s+/).filter(Boolean);
      var shown = 0;
      items.forEach(function (it, i) {
        var ok = terms.every(function (t) { return index[i].indexOf(t) !== -1; });
        it.hidden = !ok;
        if (ok) shown++;
      });
      cats.forEach(function (c) { c.hidden = !$$('details.issue', c).some(function (it) { return !it.hidden; }); });
      if (terms.length && shown > 0 && shown <= 3) items.forEach(function (it) { if (!it.hidden) it.open = true; });
      empty.classList.toggle('on', shown === 0);
      info.textContent = !terms.length ? total + ' voci in tutto' : shown === 0 ? 'Nessuna voce trovata' : shown === 1 ? '1 voce trovata' : shown + ' voci trovate';
    }
    search.addEventListener('input', apply);
    search.addEventListener('keydown', function (e) { if (e.key === 'Escape') { search.value = ''; apply(); } });
    apply();
    function openHash() {
      var el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (el && el.tagName === 'DETAILS') el.open = true;
    }
    window.addEventListener('hashchange', openHash); openHash();
  })();

  /* ---------- 12 Commenti (giscus, caricato solo su richiesta) ---------- */
  var gBox = $('#giscus-box');
  if (gBox) (function () {
    var btn = $('[data-load-comments]', gBox), off = $('.comments-off', gBox), frame = $('.giscus-frame', gBox);
    var d = gBox.dataset;
    var ready = d.repoId && d.categoryId && d.repoId.indexOf('DA-INSERIRE') === -1 && d.categoryId.indexOf('DA-INSERIRE') === -1;
    if (!ready) { if (btn) btn.hidden = true; if (off) off.hidden = false; return; }
    btn.addEventListener('click', function () {
      var s = document.createElement('script');
      s.src = 'https://giscus.app/client.js';
      s.async = true; s.crossOrigin = 'anonymous';
      s.setAttribute('data-repo', d.repo);
      s.setAttribute('data-repo-id', d.repoId);
      s.setAttribute('data-category', d.category);
      s.setAttribute('data-category-id', d.categoryId);
      s.setAttribute('data-mapping', 'specific');
      s.setAttribute('data-term', 'Commenti dal sito');
      s.setAttribute('data-strict', '1');
      s.setAttribute('data-reactions-enabled', '1');
      s.setAttribute('data-emit-metadata', '0');
      s.setAttribute('data-input-position', 'top');
      s.setAttribute('data-theme', 'transparent_dark');
      s.setAttribute('data-lang', 'it');
      frame.appendChild(s);
      btn.hidden = true;
    });
  })();
})();
