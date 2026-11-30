(function () {
  var GAMES = window.SITE_GAMES || [];
  var cs = document.currentScript;
  var BASE = cs ? cs.src.replace(/assets\/js\/main\.js.*$/, '') : '/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); }
    catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function url(g) { return g.slug === GAMES[0].slug ? BASE : BASE + g.slug + '/'; }
  function row(g) { return '<a href="' + url(g) + '"><img src="' + BASE + 'assets/thumbs/' + g.slug + '.webp" alt="' + esc(g.name) + '" width="40" height="40" loading="lazy">' + esc(g.name) + '</a>'; }

  /* Mobile menu */
  var toggle = $('.menu-toggle'), mm = $('.mobile-menu');
  if (toggle && mm) toggle.addEventListener('click', function () {
    var open = mm.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  /* Search */
  $$('.search').forEach(function (box) {
    var input = $('input', box), res = $('.search__results', box);
    function run() {
      var q = input.value.trim().toLowerCase();
      if (!q) { res.classList.remove('show'); return; }
      var hits = GAMES.filter(function (g) { return g.name.toLowerCase().indexOf(q) > -1; });
      res.innerHTML = hits.length ? hits.slice(0, 8).map(row).join('') : '<div class="empty">No games found</div>';
      res.classList.add('show');
    }
    input.addEventListener('input', run);
    input.addEventListener('focus', function () { var fp = document.querySelector('.fav-panel'); if (fp) fp.classList.remove('show'); run(); });
    box.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = $('a', res); if (a) location.href = a.getAttribute('href');
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) res.classList.remove('show'); });
  });

  /* Favorites */
  var favs = store('sk_favs') || [];
  var favBtn = $('.fav-toggle'), favPanel = $('.fav-panel'), favCount = $('.fav-count');
  function renderFavs() {
    if (favCount) { favCount.textContent = favs.length; favCount.style.display = favs.length ? 'inline-flex' : 'none'; }
    if (favPanel) {
      var list = GAMES.filter(function (g) { return favs.indexOf(g.slug) > -1; });
      favPanel.innerHTML = '<h3>Favorite games</h3>' + (list.length ? list.map(row).join('') : '<p>No favorites yet. Tap "Add to favorites" under any game.</p>');
    }
    var add = $('.add-fav');
    if (add) {
      var on = favs.indexOf(add.dataset.slug) > -1;
      add.classList.toggle('on', on);
      $('.txt', add).textContent = on ? 'Saved to favorites' : 'Add to favorites';
    }
  }
  if (favBtn) favBtn.addEventListener('click', function (e) { e.stopPropagation(); favPanel.classList.toggle('show'); });
  document.addEventListener('click', function (e) { if (favPanel && !favPanel.contains(e.target)) favPanel.classList.remove('show'); });
  var addFav = $('.add-fav');
  if (addFav) addFav.addEventListener('click', function () {
    var s = addFav.dataset.slug, i = favs.indexOf(s);
    if (i > -1) favs.splice(i, 1); else favs.unshift(s);
    store('sk_favs', favs); renderFavs();
  });
  renderFavs();

  /* Play cover -> iframe */
  var frame = $('.game-frame');
  var playBtn = $('.play-btn');
  if (frame && playBtn) playBtn.addEventListener('click', function () {
    var src = frame.dataset.src;
    if (!src) { $('.game-cover__note').textContent = 'This game is coming soon. Try another game below!'; return; }
    var f = document.createElement('iframe');
    f.src = src;
    f.title = frame.dataset.title || 'Game';
    f.setAttribute('allow', 'autoplay; fullscreen; clipboard-write; gamepad');
    f.setAttribute('allowfullscreen', '');
    frame.appendChild(f);
    var cover = $('.game-cover'); if (cover) cover.remove();
  });

  /* Theater + fullscreen */
  var th = $('.btn-theater');
  if (th) th.addEventListener('click', function () {
    var on = document.body.classList.toggle('theater');
    $('.txt', th).textContent = on ? 'Exit theater' : 'Theater mode';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  var fs = $('.btn-fullscreen');
  if (fs) fs.addEventListener('click', function () {
    var w = $('.game-wrap');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (w.requestFullscreen) w.requestFullscreen();
    else if (w.webkitRequestFullscreen) w.webkitRequestFullscreen();
  });

  /* Share */
  var sh = $('.btn-share');
  if (sh) sh.addEventListener('click', function () {
    var data = { title: document.title, url: location.href };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () {
      $('.txt', sh).textContent = 'Link copied!';
      setTimeout(function () { $('.txt', sh).textContent = 'Share'; }, 1800);
    });
  });

  /* Rating (saved on this device only) */
  var stars = $('.stars');
  if (stars) {
    var key = 'sk_rate_' + stars.dataset.slug, btns = $$('button', stars), label = $('span', stars);
    function paint(n) { btns.forEach(function (b, i) { b.classList.toggle('lit', i < n); }); }
    var saved = store(key) || 0; paint(saved);
    label.textContent = saved ? 'You rated ' + saved + '/5' : 'Rate this game';
    btns.forEach(function (b, i) {
      b.addEventListener('mouseenter', function () { paint(i + 1); });
      b.addEventListener('mouseleave', function () { paint(store(key) || 0); });
      b.addEventListener('click', function () { store(key, i + 1); paint(i + 1); label.textContent = 'Thanks! ' + (i + 1) + '/5'; });
    });
  }

  /* Pager for "Play Other Games" */
  $$('[data-pager]').forEach(function (sec) {
    var cards = $$('.card', sec), per = +sec.dataset.pager, pages = Math.ceil(cards.length / per), nav = $('.pager', sec);
    if (pages < 2) { if (nav) nav.remove(); return; }
    function show(p) {
      cards.forEach(function (c, i) { c.style.display = (i >= p * per && i < (p + 1) * per) ? '' : 'none'; });
      $$('button', nav).forEach(function (b, i) { b.classList.toggle('active', i === p); });
    }
    for (var i = 0; i < pages; i++) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1;
      b.setAttribute('aria-label', 'Page ' + (i + 1));
      (function (p) { b.addEventListener('click', function () { show(p); }); })(i);
      nav.appendChild(b);
    }
    show(0);
  });

  /* Back to top */
  var top = $('.to-top');
  if (top) {
    window.addEventListener('scroll', function () { top.classList.toggle('show', window.scrollY > 500); }, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
})();
