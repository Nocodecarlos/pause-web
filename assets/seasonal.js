/* Seasonal theme switch for try-pause.com (see seasonal.css).
   Loaded in <head> so the theme class is set before first paint.
   October = Halloween, November = Thanksgiving, December = Christmas;
   ?season=<name> previews one and ?season=none turns it off. */
(function () {
  var month = new Date().getMonth(); // 0 = January
  var season = month === 9 ? 'halloween' : month === 10 ? 'thanksgiving' : month === 11 ? 'christmas' : '';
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
    }
  };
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
    var label = document.querySelector('.chapter .eyebrow');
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
    var seen = {};
    grid.querySelectorAll('.puzzle-tile').forEach(function (tile) {
      var name = tile.querySelector('figcaption').textContent.trim();
      var img = tile.querySelector('img');
      if (art[name]) {
        img.src = dir + art[name] + '.' + ext;
        img.removeAttribute('srcset');
        seen[name] = true;
      }
    });
    Object.keys(art).forEach(function (name) {
      if (seen[name]) return;
      var fig = document.createElement('figure');
      fig.className = 'puzzle-tile';
      fig.innerHTML = '<img loading="lazy" width="600" height="600" alt="' + name + ' puzzle">' +
        '<figcaption>' + name + '</figcaption>';
      fig.querySelector('img').src = dir + art[name] + '.' + ext;
      grid.appendChild(fig);
    });
  }

  // "Premium is free all December" callouts (Dec 2026 only, or when previewing
  // with ?season=christmas): the header button, a note under the homepage
  // button, a card on the blog index and at the top of every blog post, and
  // the closing box of each post. They disappear with the theme on Jan 1.
  function promo() {
    if (season !== 'christmas') return;
    if (!forced && new Date().getFullYear() !== 2026) return;
    var STORE = 'https://apps.apple.com/us/app/pause-mindful-scrolling/id6781665628';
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

    // The closing box of each post (the free-December post has its own).
    if (path.indexOf(POST) !== 0) document.querySelectorAll('.cta-box').forEach(function (b) {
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
  function start() { decorate(); promo(); snow(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
