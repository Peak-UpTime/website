// Peak UpTime: mobile menu, back-to-top button, resource filters.
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.site-nav a, .header-cta').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var top = document.getElementById('to-top');
  if (top) {
    var onScroll = function () { top.hidden = (window.scrollY || document.documentElement.scrollTop) < 600; };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var chips = document.querySelectorAll('.chips button');
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      document.querySelectorAll('.res-card').forEach(function (card) {
        card.hidden = !(f === 'all' || card.getAttribute('data-cat') === f);
      });
    });
  });

  // ---------- Site search ----------
  var openers = document.querySelectorAll('.search-open');
  if (openers.length) {
    var dlg = document.createElement('div');
    dlg.className = 'search-dlg';
    dlg.hidden = true;
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.setAttribute('aria-label', 'Search the site');
    dlg.innerHTML = '<div class="search-box"><div class="search-row">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>' +
      '<input type="search" id="site-search" placeholder="Search services, guides and posts" autocomplete="off" aria-label="Search">' +
      '<button type="button" class="search-close" aria-label="Close search">Esc</button></div>' +
      '<ul class="search-results" role="list"></ul>' +
      '<p class="search-hint">Try "E-Rate", "backup", "MiVoice" or "shadow AI".</p></div>';
    document.body.appendChild(dlg);
    var input = dlg.querySelector('input'), list = dlg.querySelector('.search-results'), hint = dlg.querySelector('.search-hint');
    var index = null, lastFocus = null;
    var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
    var load = function () {
      if (index) return Promise.resolve(index);
      return fetch('/search-index.json').then(function (r) { return r.json(); }).then(function (d) { index = d; return d; });
    };
    var snippet = function (text, terms) {
      var low = text.toLowerCase(), at = -1;
      for (var i = 0; i < terms.length && at < 0; i++) at = low.indexOf(terms[i]);
      if (at < 0) return '';
      var start = Math.max(0, at - 60), out = text.slice(start, start + 170);
      return (start > 0 ? '…' : '') + out + '…';
    };
    var render = function () {
      var q = input.value.trim().toLowerCase();
      if (q.length < 2) { list.innerHTML = ''; hint.hidden = false; hint.textContent = 'Try "E-Rate", "backup", "MiVoice" or "shadow AI".'; return; }
      var terms = q.split(/\s+/).filter(Boolean);
      var scored = [];
      (index || []).forEach(function (it) {
        var t = it.t.toLowerCase(), d = it.d.toLowerCase(), x = it.x.toLowerCase(), score = 0;
        for (var i = 0; i < terms.length; i++) {
          var w = terms[i], s = 0;
          if (t.indexOf(w) >= 0) s += 10;
          if (d.indexOf(w) >= 0) s += 4;
          var c = x.split(w).length - 1; if (c) s += Math.min(c, 6);
          if (!s) return;
          score += s;
        }
        scored.push([score, it]);
      });
      scored.sort(function (a, b) { return b[0] - a[0]; });
      var top = scored.slice(0, 8);
      if (!top.length) { list.innerHTML = ''; hint.hidden = false; hint.textContent = 'No matches. Try another word, or call 800.797.8388.'; return; }
      hint.hidden = true;
      list.innerHTML = top.map(function (r) {
        var it = r[1], sn = snippet(it.x, terms) || it.d;
        return '<li><a href="' + esc(it.u) + '"><strong>' + esc(it.t) + '</strong><span>' + esc(sn) + '</span></a></li>';
      }).join('');
    };
    var open = function () {
      lastFocus = document.activeElement;
      dlg.hidden = false; document.body.style.overflow = 'hidden';
      input.value = ''; render(); input.focus();
      load().then(render).catch(function () { hint.textContent = 'Search is unavailable right now.'; });
    };
    var close = function () {
      dlg.hidden = true; document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    openers.forEach(function (b) { b.addEventListener('click', open); });
    dlg.querySelector('.search-close').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var a = list.querySelector('a'); if (a) location.href = a.getAttribute('href'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !dlg.hidden) close();
      var tag = (e.target.tagName || '').toLowerCase();
      if (e.key === '/' && dlg.hidden && tag !== 'input' && tag !== 'textarea' && tag !== 'select') { e.preventDefault(); open(); }
    });
  }
})();
