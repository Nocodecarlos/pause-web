/* Seasonal theme switch for try-pause.com (see seasonal.css).
   Loaded in <head> so the theme class is set before first paint.
   October = Halloween, November = Thanksgiving, December = Christmas, and
   January to September = Pause 2.0, the app's new everyday look (like the
   app's SeasonalTheme.forDate). ?season=<name> previews one (pause2 for 2.0)
   and ?season=none turns it off. */
(function () {
  var month = new Date().getMonth(); // 0 = January
  var season = month === 9 ? 'halloween' : month === 10 ? 'thanksgiving' : month === 11 ? 'christmas' : 'pause2';
  // A page can pin its look with <html data-season="pause2"> (e.g. /parents/).
  season = document.documentElement.getAttribute('data-season') || season;
  var forced = false;
  try {
    var q = new URLSearchParams(location.search).get('season');
    if (q) { season = (q === 'none') ? '' : q; forced = true; }
  } catch (e) {}

  // Seasonal files live next to this script, so a preview copy served from
  // elsewhere still finds its own art.
  var me = document.currentScript;
  var assets = me && me.src ? me.src.replace(/[^\/]*$/, '') : '/assets/';

  var art = {
    'Word Jumble': 'word-jumble', 'Word Search': 'word-search',
    'Five Letters': 'five-letters', 'Memory Match': 'memory-match',
    'Connect the Dots': 'connect-the-dots', 'Connect the Colors': 'connect-the-colors',
    'Maze': 'maze', 'Ball Sort': 'ball-sort', 'Sliding Tile': 'sliding-tile',
    'Sixdoku': 'sixdoku'
  };
  var SEASONS = {
    halloween: {
      font: 'Metal+Mania',
      label: 'Halloween themed',
      decor: 'header-decor-dark.svg'
    },
    thanksgiving: {
      font: 'EB+Garamond:wght@500',
      label: 'Thanksgiving themed',
      decor: 'contour-lines.svg',
      feature: '<img src="{dir}gratitude.jpg" alt="Gratitude puzzle" width="600" height="600">' +
        '<div><span class="chip">New for Thanksgiving</span><h3>Gratitude</h3>' +
        '<p>Instead of a puzzle, list three things you’re grateful for. They come back on your Pause screen all month, right when you reach for an app.</p>' +
        '<p class="note">Your answers are kept private on this phone.</p></div>'
    },
    christmas: {
      font: 'DM+Serif+Display',
      label: 'Christmas themed',
      ext: 'png',
      feature: '<img src="{dir}santas-traffic.png" alt="Santa’s Traffic puzzle" width="432" height="432">' +
        '<div><span class="chip">New · Premium</span><h3>Santa’s Traffic</h3>' +
        '<p>Slide the cars along their lanes to clear Santa’s road to the exit. Three boards in a row, and no way to get stuck.</p>' +
        '<p class="note">Here for the holidays.</p></div>'
    },
    // Pause 2.0: sand paper, Source Serif 4 titles, Bricolage Grotesque text,
    // Pause blue. Follows the visitor's light/dark setting (Midnight in dark),
    // and the puzzle art swaps with it. All 12 puzzles (Gratitude is retired from the app, release B).
    pause2: {
      font: 'Source+Serif+4:opsz,wght@8..60,600&family=Bricolage+Grotesque:opsz,wght@12..96,300..600',
      dual: true,
      art: {
        'Word Jumble': 'word-jumble', 'Word Search': 'word-search',
        'Five Letters': 'five-letters', 'Memory Match': 'memory-match',
        'Connect the Dots': 'connect-the-dots', 'Connect the Colors': 'connect-the-colors',
        'Maze': 'maze', 'Ball Sort': 'ball-sort', 'Sliding Tile': 'sliding-tile',
        'Sixdoku': 'sixdoku', 'Traffic Jam': 'traffic-jam',
        'Water the Garden': 'water-the-garden'
      },
      feature: '<img data-art="water-the-garden" alt="Water the Garden puzzle" width="600" height="600">' +
        '<div><span class="chip">New puzzle</span><h3>Water the Garden</h3>' +
        '<p>Lay the pipes from the valve to every flower bed, then open the valve and watch the garden bloom. Three rounds, easy to hard.</p>' +
        '<p class="note">Puzzle number 12.</p></div>'
    }
  };
  // Site icon (browser tab, home-screen bookmark): the app's icon for the
  // season, light or dark to match the visitor. The static /favicon.png and
  // /apple-touch-icon.png are for crawlers and are swapped on Jan 1.
  var ICONS = { christmas: 'christmas', pause2: 'pause2' };
  (function siteIcon() {
    var name = ICONS[season];
    var tab = document.getElementById('site-icon'), touch = document.getElementById('site-touch-icon');
    if (!name || !tab) return;
    var base = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^\/]*$/, '') : '/assets/') + 'icons/';
    var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
    function apply() { tab.href = base + name + (mq && mq.matches ? '-dark' : '') + '-64.png'; }
    apply();
    if (touch) touch.href = base + name + '-180.png';
    if (mq && mq.addEventListener) mq.addEventListener('change', apply);
  })();

  var cfg = SEASONS[season];
  if (!cfg) return;

  document.documentElement.classList.add('season-' + season);
  var dir = assets + 'seasonal/' + season + '/';

  // The season's display font, loaded only while the theme is on.
  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=' + cfg.font + '&display=swap';
  document.head.appendChild(font);

  var ext = cfg.ext || 'jpg';

  function decorate() {
    if (cfg.decor) {
      var decor = document.createElement('img');
      decor.className = 'season-decor';
      decor.src = dir + cfg.decor;
      decor.alt = '';
      decor.setAttribute('aria-hidden', 'true');
      document.body.appendChild(decor);
    }

    // Callout beside the hero label.
    var label = cfg.label && document.querySelector('.chapter .eyebrow');
    if (label) {
      var tag = document.createElement('span');
      tag.className = 'season-tag';
      tag.textContent = ' · ' + cfg.label;
      label.appendChild(tag);
    }

    // Puzzle gallery: the app's seasonal artwork, all ten puzzles.
    var grid = document.querySelector('.puzzle-grid');
    if (!grid) return;
    if (cfg.feature) {
      var feature = document.createElement('div');
      feature.className = 'season-feature';
      feature.innerHTML = cfg.feature.replace('{dir}', dir);
      grid.parentNode.insertBefore(feature, grid);
    }
    var names = cfg.art || art;
    var count = Object.keys(names).length;
    var head = document.querySelector('.puzzles-beat h2');
    if (head && count === 12) head.textContent = 'Twelve calming puzzles.';
    var seen = {};
    grid.querySelectorAll('.puzzle-tile').forEach(function (tile) {
      var name = tile.querySelector('figcaption').textContent.trim();
      var img = tile.querySelector('img');
      if (names[name]) {
        img.setAttribute('data-art', names[name]);
        img.src = dir + names[name] + (cfg.dual ? '-light' : '') + '.' + ext;
        img.removeAttribute('srcset');
        seen[name] = true;
      }
    });
    Object.keys(names).forEach(function (name) {
      if (seen[name]) return;
      var fig = document.createElement('figure');
      fig.className = 'puzzle-tile';
      fig.innerHTML = '<img loading="lazy" width="600" height="600" alt="' + name + ' puzzle">' +
        '<figcaption>' + name + '</figcaption>';
      var img = fig.querySelector('img');
      img.setAttribute('data-art', names[name]);
      img.src = dir + names[name] + (cfg.dual ? '-light' : '') + '.' + ext;
      grid.appendChild(fig);
    });
    if (cfg.dual) dualArt();
  }

  // 2.0 art comes in a light and a dark version; show the one that matches the
  // visitor's appearance, and swap if it changes while the page is open.
  function dualArt() {
    var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
    function apply() {
      var mode = mq && mq.matches ? 'dark' : 'light';
      document.querySelectorAll('img[data-art]').forEach(function (img) {
        img.src = dir + img.getAttribute('data-art') + '-' + mode + '.jpg';
      });
    }
    apply();
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', apply);
      else if (mq.addListener) mq.addListener(apply);
    }
  }

  // "Premium is free all December" callouts (Dec 2026 only, or when previewing
  // with ?season=christmas): the header button, a note under the homepage
  // button, a card on the blog index and at the top of every blog post, and
  // the closing box of each post. They disappear with the theme on Jan 1.
  function promo() {
    if (season !== 'christmas') return;
    if (!forced && new Date().getFullYear() !== 2026) return;
    var STORE = 'https://apps.apple.com/app/apple-store/id6781665628?pt=127331025&ct=free-december&mt=8';
    var POST = '/blog/pause-premium-free-december.html';
    var path = location.pathname;

    function track(el, where) {
      el.addEventListener('click', function () {
        try { window.posthog && posthog.capture('app_store_link_clicked', { link_location: where }); } catch (e) {}
      });
    }

    // Top bar, with the fixed nav kept just under it until the page scrolls.
    var bar = document.createElement('div');
    bar.className = 'promo-bar';
    bar.innerHTML = '<a href="' + STORE + '"><strong>Pause Premium is free all December</strong>' +
      '<span class="more"> · every puzzle, no trial, no card</span><span class="go">Get Pause</span></a>';
    track(bar.querySelector('a'), 'free-december-bar');
    document.body.insertBefore(bar, document.body.firstChild);
    var navEl = document.querySelector('nav');
    function placeNav() {
      if (navEl) navEl.style.top = Math.max(0, bar.offsetHeight - (window.pageYOffset || 0)) + 'px';
    }
    placeNav();
    window.addEventListener('scroll', placeNav, { passive: true });
    window.addEventListener('resize', placeNav);

    var cta = document.querySelector('nav .navcta');
    if (cta) { cta.textContent = 'Free all December'; cta.setAttribute('aria-label', 'Get Pause. Premium is free all December'); }

    var row = document.querySelector('.chapter[data-ch="0"] .cta-row');
    if (row) {
      var note = document.createElement('p');
      note.className = 'promo-note';
      note.textContent = 'Every Premium feature is free through December 31. No trial, no card.';
      row.appendChild(note);
    }

    var onPost = path.indexOf('/blog/') === 0 && path.indexOf(POST) !== 0;
    var onIndex = /^\/blog\/?(index\.html)?$/.test(path);
    if (onPost || onIndex) {
      var box = document.createElement('aside');
      box.className = 'promo-callout' + (onIndex ? ' in-index' : '');
      box.innerHTML = '<p class="promo-copy"><strong>Pause Premium is free all December</strong>' +
        'Every puzzle, unlimited paused apps and schedules, free until December 31. No trial, no card, nothing to cancel.' +
        '<a class="promo-more" href="' + POST + '">How the free month works</a></p>' +
        '<a class="promo-btn" href="' + STORE + '">Get Pause free</a>';
      track(box.querySelector('.promo-btn'), 'free-december-callout');
      var article = document.querySelector('article');
      var hero = document.querySelector('.hero');
      if (onPost && article) article.insertBefore(box, article.firstChild);
      else if (onIndex && hero) hero.parentNode.insertBefore(box, hero.nextSibling);
    }

    // Homepage FAQ: say up front that December is free (gone again on Jan 1).
    document.querySelectorAll('.faq-item').forEach(function (item) {
      var h = item.querySelector('h3'), p = item.querySelector('p');
      if (h && p && /^Is Pause free\?/.test(h.textContent.trim())) {
        p.innerHTML = '<strong>Right now, yes, even Premium.</strong> Every Premium feature is free through December 31, with no trial and no card. ' +
          'After December, ' + p.innerHTML.replace(/^Yes\.\s*/, '');
      }
    });

    // The closing box of each post (the free-December post has its own).
    // Only App Store boxes: others (e.g. "Follow on Instagram") keep their copy.
    if (path.indexOf(POST) !== 0) document.querySelectorAll('.cta-box').forEach(function (b) {
      if (!b.querySelector('a[href*="apps.apple.com"]')) return;
      var h = b.querySelector('h3'), p = b.querySelector('p');
      if (h) h.textContent = 'Premium is free all December';
      if (p) p.textContent = 'Every puzzle, unlimited paused apps and schedules, free through December 31. No trial, no card, nothing to cancel. iPhone only.';
    });
  }

  // Very subtle snowfall on the homepage: a few dozen soft flakes drifting
  // slowly on a canvas behind the nav. Skipped for reduced-motion visitors and
  // paused while the tab is hidden.
  function snow() {
    if (season !== 'christmas' || !document.querySelector('.page')) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas');
    cv.className = 'season-snow';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [];
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, Math.max(28, W / 22)));
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function make(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -8,
               r: 0.8 + Math.random() * 2.2, v: 0.15 + Math.random() * 0.45,
               a: 0.25 + Math.random() * 0.4, ph: Math.random() * 6.28, sw: 0.2 + Math.random() * 0.5 };
    }
    var last = 0, running = true;
    function frame(t) {
      if (!running) return;
      var dt = Math.min(48, t - last || 16); last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.v * dt * 0.06 * 10 / 10 * 1.0;
        f.x += Math.sin(t / 2600 + f.ph) * f.sw * dt * 0.02;
        if (f.y > H + 8) flakes[i] = f = make(false);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) { last = 0; requestAnimationFrame(frame); }
    });
    window.addEventListener('resize', size);
    size();
    requestAnimationFrame(frame);
  }

  // Clay buttons: the app's hand-pressed look. Each button's outline is its own
  // rounded rectangle pushed gently in and out (the same seeded wobble as the
  // app's ClayShape, smoothed with Catmull-Rom), set as a clip-path variable
  // that the CSS slab and its sand grain use. Redone when the size changes.
  function clay() {
    if (season !== 'christmas' || !window.CSS || !CSS.supports('clip-path', 'path("M0 0")')) return;
    function rng(seed) {
      var a = seed >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function outline(w, h, r) {
      var step = 3, P = [];
      function line(x0, y0, x1, y1) {
        var L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / step));
        for (var i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
      }
      function arc(cx, cy, a0, a1) {
        var n = Math.max(2, Math.round(Math.abs(a1 - a0) * r / step));
        for (var i = 0; i < n; i++) { var a = a0 + (a1 - a0) * i / n; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
      }
      var H = Math.PI / 2;
      line(r, 0, w - r, 0); arc(w - r, r, -H, 0); line(w, r, w, h - r); arc(w - r, h - r, 0, H);
      line(w - r, h, r, h); arc(r, h - r, H, 2 * H); line(0, h - r, 0, r); arc(r, r, 2 * H, 3 * H);
      return P;
    }
    function clipFor(w, h, r) {
      r = Math.max(1, Math.min(r, w / 2, h / 2));
      var P = outline(w, h, r), n = P.length, per = 2 * (w + h);
      var amp = Math.min(3.2, 1 + Math.min(w, h) * 0.035);
      var rand = rng(Math.round(w) * 73856093 ^ Math.round(h) * 19349663);
      var k1 = Math.max(2, Math.round(per / 150)), k2 = Math.max(3, Math.round(per / 60));
      var p1 = rand() * 6.2832, p2 = rand() * 6.2832, p3 = rand() * 6.2832, cx = w / 2, cy = h / 2, Q = [];
      for (var i = 0; i < n; i++) {
        var pr = P[(i - 1 + n) % n], nx = P[(i + 1) % n], p = P[i];
        var tx = nx[1] - pr[1], ty = -(nx[0] - pr[0]), len = Math.hypot(tx, ty) || 1;
        tx /= len; ty /= len;
        if (tx * (p[0] - cx) + ty * (p[1] - cy) < 0) { tx = -tx; ty = -ty; }
        var t = i / n * 6.2832, wv = 0.45 * Math.sin(t + p3) + 0.35 * Math.sin(k1 * t + p1) + 0.2 * Math.sin(k2 * t + p2), d = amp * (wv - 1) / 2;
        Q.push([p[0] + tx * d, p[1] + ty * d]);
      }
      function f(a) { return (Math.round(a[0] * 10) / 10) + ' ' + (Math.round(a[1] * 10) / 10); }
      var s = 'M' + f(Q[0]);
      for (var j = 0; j < n; j++) {
        var a0 = Q[(j - 1 + n) % n], a1 = Q[j], a2 = Q[(j + 1) % n], a3 = Q[(j + 2) % n];
        s += 'C' + f([a1[0] + (a2[0] - a0[0]) / 6, a1[1] + (a2[1] - a0[1]) / 6]) + ' ' +
                   f([a2[0] - (a3[0] - a1[0]) / 6, a2[1] - (a3[1] - a1[1]) / 6]) + ' ' + f(a2);
      }
      return s + 'Z';
    }
    function update(el) {
      var w = el.offsetWidth, h = el.offsetHeight;
      if (w < 8 || h < 8) return;
      var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 12;
      el.style.setProperty('--clay-clip', 'path("' + clipFor(w, h, r) + '")');
    }
    var ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { update(e.target); }); }) : null;
    document.querySelectorAll('.navcta, .appstore, .promo-btn, .cta-box a, .shield-btn, .promo-bar a').forEach(function (el) {
      el.classList.add('clay-btn');
      update(el);
      if (ro) ro.observe(el);
    });
  }
  // 2.0 carved titles: the app's CarvedTitle (a dark wall inside the top of
  // each letter, a faint lit floor, a lit lip below the cut and a soft ridge
  // above it), as SVG filters the CSS applies to the big headings. Values are
  // the app's at about 54 px (k = 2); one set for light, one for Midnight.
  function carve() {
    if (season !== 'pause2') return;
    function filter(id, wall, wallA, floor, floorA, lip, lipA, ridge, ridgeA) {
      return '<filter id="' + id + '" x="-4%" y="-20%" width="108%" height="140%" color-interpolation-filters="sRGB">' +
        '<feComponentTransfer in="SourceAlpha" result="inv"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer>' +
        '<feOffset in="inv" dy="4" result="a1"/><feGaussianBlur in="a1" stdDeviation="1.5" result="a2"/>' +
        '<feComposite in="a2" in2="SourceAlpha" operator="in" result="a3"/>' +
        '<feFlood flood-color="' + wall + '" flood-opacity="' + wallA + '"/><feComposite in2="a3" operator="in" result="wall"/>' +
        '<feOffset in="inv" dy="-2" result="b1"/><feGaussianBlur in="b1" stdDeviation=".5" result="b2"/>' +
        '<feComposite in="b2" in2="SourceAlpha" operator="in" result="b3"/>' +
        '<feFlood flood-color="' + floor + '" flood-opacity="' + floorA + '"/><feComposite in2="b3" operator="in" result="floor"/>' +
        '<feOffset in="SourceAlpha" dy="2" result="c1"/>' +
        '<feFlood flood-color="' + lip + '" flood-opacity="' + lipA + '"/><feComposite in2="c1" operator="in" result="lip"/>' +
        '<feOffset in="SourceAlpha" dy="-2" result="d1"/><feGaussianBlur in="d1" stdDeviation="1" result="d2"/>' +
        '<feFlood flood-color="' + ridge + '" flood-opacity="' + ridgeA + '"/><feComposite in2="d2" operator="in" result="ridge"/>' +
        '<feMerge><feMergeNode in="ridge"/><feMergeNode in="lip"/><feMergeNode in="SourceGraphic"/><feMergeNode in="wall"/><feMergeNode in="floor"/></feMerge>' +
        '</filter>';
    }
    var box = document.createElement('div');
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    box.innerHTML = '<svg width="0" height="0"><defs>' +
      filter('p2-carve-light', '#1A0C04', '.8', '#FFF4E2', '.4', '#FFFFFF', '1', '#7A5A36', '.25') +
      filter('p2-carve-dark', '#787272', '.55', '#FFFFFF', '.25', '#FFFFFF', '.18', '#000000', '.35') +
      '</defs></svg>';
    document.body.appendChild(box);
  }
  function start() { decorate(); promo(); clay(); snow(); carve(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
