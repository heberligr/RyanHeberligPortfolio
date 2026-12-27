/* =============================================================
   MAIN.JS — shared behavior for every page. No build step,
   no dependencies. Each feature below only runs if the markup
   it needs is on the page.

     1.  Helpers (icons, toast, contact email)
     3.  Nav (scroll state, mobile menu, active link)
     4.  Dropdown menus
     5.  Copy to clipboard
     6.  Scroll reveal + count-up numbers + charts
     7.  Image loading skeletons
     8.  Gallery lightbox
     9.  Search dialog (⌘K / Ctrl+K / "/")
     10. Projects page: search, filter, sort
     11. Reading progress + back to top
     12. Résumé viewer loading state
   ============================================================= */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  };

  /* ---------- 1. Helpers ---------- */
  var ICONS = {
    check: '<path d="m5 12 5 5L20 7"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    play: '<path d="M8 5.5v13l10.5-6.5Z"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    right: '<path d="m9 6 6 6-6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    link: '<path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    enter: '<path d="M20 5v7a3 3 0 0 1-3 3H5M9 11l-4 4 4 4"/>',
    // Project icons, chosen per project with data-icon on projects.html entries.
    bolt: '<path d="M13 3 5 13.5h6.5L10.5 21 19 10.5h-6.5z"/>',
    wrench: '<path d="M14.5 3.5a4.5 4.5 0 0 0-4.1 6.3L4 16.2 7.8 20l6.4-6.4a4.5 4.5 0 0 0 6.3-4.1c0-.6-.1-1.2-.3-1.7l-2.9 2.9-2.6-.4-.4-2.6 2.9-2.9a4.5 4.5 0 0 0-1.7-.3Z"/>',
    braille: '<circle cx="8" cy="4.8" r="2.3" fill="currentColor" stroke="none"/><circle cx="16" cy="4.8" r="2.1"/><circle cx="8" cy="12" r="2.3" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="2.3" fill="currentColor" stroke="none"/><circle cx="8" cy="19.2" r="2.1"/><circle cx="16" cy="19.2" r="2.3" fill="currentColor" stroke="none"/>',
    wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M3.3 10.5h6.3M14.4 10.5h6.3M12 14.5V21"/>',
    gauge: '<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="M12 17l4.5-5.5"/><circle cx="12" cy="17" r="1.4"/><path d="M6 12.2l1.3.9M12 8.5V10M18 12.2l-1.3.9"/>',
    indexer: '<circle cx="12" cy="12" r="9.5"/><circle cx="12.00" cy="6.80" r="2.1"/><circle cx="17.20" cy="12.00" r="2.1"/><circle cx="12.00" cy="17.20" r="2.1"/><circle cx="6.80" cy="12.00" r="2.1"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // The contact address comes from the page's own mailto: link,
  // so it only ever needs changing in the HTML.
  var CONTACT_EMAIL = (function () {
    var a = document.querySelector('a[href^="mailto:"]');
    return a ? a.getAttribute('href').replace(/^mailto:/, '').split('?')[0] : '';
  })();
  var LINKEDIN = (function () {
    var a = document.querySelector('a[href*="linkedin.com/in/"]');
    return a ? a.getAttribute('href') : '';
  })();

  // Toasts: small confirmations at the bottom of the screen.
  var toastRegion = null;
  function toast(message, type) {
    if (!toastRegion) {
      toastRegion = document.createElement('div');
      toastRegion.className = 'toast-region';
      toastRegion.setAttribute('role', 'status');
      toastRegion.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastRegion);
    }
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' toast--error' : '');
    el.innerHTML = '<span class="toast-ico">' + icon(type === 'error' ? 'x' : 'check') + '</span><span>' + esc(message) + '</span>';
    toastRegion.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () { el.remove(); }, 300);
    }, 2600);
  }

  // Keyboard focus helpers for dialogs.
  function focusables(container) {
    return Array.prototype.filter.call(
      container.querySelectorAll('a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])'),
      function (el) { return el.getClientRects().length > 0; }
    );
  }
  function trapTab(e, container) {
    if (e.key !== 'Tab') return;
    var items = focusables(container);
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- 3. Nav ---------- */
  var nav = document.querySelector('.site-nav');
  var toggleBtn = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');

  function setMenu(open) {
    if (!toggleBtn || !navLinks) return;
    navLinks.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggleBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('is-open'));
    });
    navLinks.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) { setMenu(false); toggleBtn.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 820) setMenu(false); });
  }

  // Highlight the link for this page (<body data-page="...">).
  var currentPage = document.body.getAttribute('data-page');
  if (currentPage) {
    document.querySelectorAll('.nav-links a[data-page]').forEach(function (link) {
      if (link.getAttribute('data-page') === currentPage) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------- 4. Dropdown menus ---------- */
  // <button data-menu-trigger aria-controls="id"> + <div class="menu" id="id">
  var openMenu = null;
  function closeMenu(focusTrigger) {
    if (!openMenu) return;
    openMenu.menu.classList.remove('is-open');
    openMenu.trigger.setAttribute('aria-expanded', 'false');
    if (focusTrigger) openMenu.trigger.focus();
    openMenu = null;
  }
  document.querySelectorAll('[data-menu-trigger]').forEach(function (trigger) {
    var menu = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!menu) return;
    var items = function () { return Array.prototype.slice.call(menu.querySelectorAll('.menu-item')); };

    function open(focusFirst) {
      closeMenu(false);
      menu.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      openMenu = { menu: menu, trigger: trigger };
      if (focusFirst) items()[0].focus();
    }
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      if (openMenu && openMenu.menu === menu) closeMenu(false);
      else open(e.detail === 0); // opened from the keyboard → move focus in
    });
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); open(true); }
    });
    menu.addEventListener('keydown', function (e) {
      var list = items(), i = list.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); }
      else if (e.key === 'Tab') closeMenu(false);
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('.menu-item')) closeMenu(false); });
  });
  document.addEventListener('click', function (e) {
    if (openMenu && !openMenu.menu.contains(e.target)) closeMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openMenu) closeMenu(true);
  });

  /* ---------- 5. Copy to clipboard ---------- */
  // <button data-copy="email"> copies the contact address;
  // any other data-copy value is copied as written.
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { if (document.execCommand('copy')) resolve(); else reject(); } catch (err) { reject(err); }
      ta.remove();
    });
  }
  function copyEmail() {
    if (!CONTACT_EMAIL) return;
    copyText(CONTACT_EMAIL).then(function () {
      toast('Email address copied');
    }, function () {
      toast('Couldn’t copy. The address is ' + CONTACT_EMAIL, 'error');
    });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var value = btn.getAttribute('data-copy');
    if (value === 'email') { copyEmail(); return; }
    copyText(value).then(function () { toast('Copied to clipboard'); },
      function () { toast('Couldn’t copy. Select the text and copy it manually.', 'error'); });
  });

  /* ---------- 6. Scroll reveal, count-up, charts ---------- */
  var REVEAL = '.sec-head, .stat, .tile, .xp-row, .entry, .numbers > div, .par > div, .fixture, .figs figure, .step, .pager a, .chart, .spec';
  var canAnimate = 'IntersectionObserver' in window && !reduceMotion.matches;

  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var finalHTML = el.innerHTML;
    var start = null, dur = 1100;
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(frame);
      else el.innerHTML = finalHTML; // restore the exact original markup
    }
    requestAnimationFrame(frame);
  }

  if (canAnimate) {
    // Stagger siblings that share a parent (e.g. cards in a row).
    var counts = new Map();
    document.querySelectorAll(REVEAL).forEach(function (el) {
      var parent = el.parentElement;
      var n = counts.get(parent) || 0;
      counts.set(parent, n + 1);
      el.style.setProperty('--i', Math.min(n, 6));
      el.classList.add('reveal');
    });
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-in');
        el.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.chart').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 7. Image loading skeletons ---------- */
  document.querySelectorAll('main img').forEach(function (img) {
    if (img.complete && img.naturalWidth) return;
    img.classList.add('is-loading');
    var done = function () { img.classList.remove('is-loading'); };
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });

  /* ---------- Looping animations (video[data-loop]) ---------- */
  // Muted looping clips get a pause/play button (needed for anything
  // that moves for more than 5 s) and stay paused for visitors who
  // ask for reduced motion.
  document.querySelectorAll('video[data-loop]').forEach(function (v) {
    var wrap = v.parentNode;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'icon-btn loop-toggle';
    wrap.appendChild(btn);
    function sync() {
      var paused = v.paused;
      btn.innerHTML = icon(paused ? 'play' : 'pause');
      btn.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    }
    btn.addEventListener('click', function () { if (v.paused) v.play(); else v.pause(); });
    v.addEventListener('click', function () { btn.click(); });
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    if (reduceMotion.matches) { v.removeAttribute('autoplay'); v.pause(); }
    else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    sync();
  });

  /* ---------- Tabs (e.g. design iterations) ---------- */
  // <div role="tablist" data-tabs> of role="tab" buttons, each with
  // aria-controls pointing at a role="tabpanel". The panel's
  // data-tab-label fills the nearest [data-tab-count] in its section.
  document.querySelectorAll('[data-tabs]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var section = list.closest('section') || document;
    var countEl = section.querySelector('[data-tab-count]');
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (!panel) return;
        panel.hidden = !on;
        if (on) {
          panel.classList.remove('tab-enter');
          void panel.offsetWidth; // restart the fade-in
          panel.classList.add('tab-enter');
          if (countEl && panel.dataset.tabLabel) countEl.textContent = panel.dataset.tabLabel;
        }
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    select(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0], false);
  });
  // <button data-tab-jump="TAB-ID"> switches to that tab and brings the tab row into view.
  document.querySelectorAll('[data-tab-jump]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tab = document.getElementById(btn.getAttribute('data-tab-jump'));
      if (!tab) return;
      tab.click();
      var row = tab.closest('[role="tablist"]');
      (row || tab).scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
      tab.focus({ preventScroll: true });
    });
  });

  /* ---------- 8. Gallery lightbox ---------- */
  // Every image inside a .gallery-grid opens full size here, with
  // prev/next, arrow keys, swipe, and focus returned on close.
  var galleries = document.querySelectorAll('.gallery-grid');
  if (galleries.length) {
    var overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Image viewer');
    overlay.innerHTML =
      '<figure class="lightbox-figure"><span class="lightbox-spinner" hidden></span><img class="lightbox-img" alt=""></figure>' +
      '<button type="button" class="lb-btn lightbox-close" aria-label="Close image viewer">' + icon('x') + '</button>' +
      '<button type="button" class="lb-btn lightbox-prev" aria-label="Previous image">' + icon('left') + '</button>' +
      '<button type="button" class="lb-btn lightbox-next" aria-label="Next image">' + icon('right') + '</button>' +
      '<div class="lightbox-bar"><span class="lightbox-caption"></span><span class="lightbox-counter"></span></div>';
    document.body.appendChild(overlay);

    var lbImg = overlay.querySelector('.lightbox-img');
    var lbSpin = overlay.querySelector('.lightbox-spinner');
    var lbCap = overlay.querySelector('.lightbox-caption');
    var lbCount = overlay.querySelector('.lightbox-counter');
    var lbBar = overlay.querySelector('.lightbox-bar');
    var lbImages = [], lbIndex = 0, lbReturn = null, spinTimer = null;

    // Join caption parts with spacing ("Fig. 2" + "Free-body…").
    function captionText(cap) {
      return Array.prototype.map.call(cap.childNodes, function (n) { return n.textContent.replace(/\s+/g, ' ').trim(); })
        .filter(Boolean).join(' · ').replace(/ · (✕|✓|→)/g, ' $1');
    }
    function lbShow(i) {
      lbIndex = (i + lbImages.length) % lbImages.length;
      var src = lbImages[lbIndex];
      lbImg.classList.remove('is-ready');
      clearTimeout(spinTimer);
      spinTimer = setTimeout(function () { lbSpin.hidden = false; }, 150);
      lbImg.onload = function () { clearTimeout(spinTimer); lbSpin.hidden = true; lbImg.classList.add('is-ready'); };
      lbImg.onerror = function () { clearTimeout(spinTimer); lbSpin.hidden = true; toast('That image couldn’t be loaded.', 'error'); };
      lbImg.src = src.currentSrc || src.src;
      lbImg.alt = src.alt || '';
      var fig = src.closest('figure');
      var cap = fig ? fig.querySelector('figcaption') : null;
      lbCap.textContent = cap ? captionText(cap) : (src.alt || '');
      lbCount.textContent = (lbIndex + 1) + ' / ' + lbImages.length;
      lbBar.hidden = !lbCap.textContent && lbImages.length <= 1;
    }
    function lbOpen(images, i, from) {
      lbImages = images;
      lbReturn = from;
      overlay.classList.toggle('is-single', images.length <= 1);
      lbShow(i);
      overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      overlay.querySelector('.lightbox-close').focus();
    }
    function lbClose() {
      overlay.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lbReturn) lbReturn.focus();
    }

    galleries.forEach(function (gallery) {
      var imgs = Array.prototype.slice.call(gallery.querySelectorAll('img'));
      imgs.forEach(function (img, i) {
        img.setAttribute('tabindex', '0');
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', 'View larger: ' + (img.alt || 'image ' + (i + 1)));
        img.addEventListener('click', function () { lbOpen(imgs, i, img); });
        img.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(imgs, i, img); }
        });
      });
    });

    overlay.querySelector('.lightbox-close').addEventListener('click', lbClose);
    overlay.querySelector('.lightbox-prev').addEventListener('click', function () { lbShow(lbIndex - 1); });
    overlay.querySelector('.lightbox-next').addEventListener('click', function () { lbShow(lbIndex + 1); });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.classList.contains('lightbox-figure')) lbClose();
    });
    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
      else if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
      else trapTab(e, overlay);
    });
    var touchX = null;
    overlay.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    overlay.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (dx > 40) lbShow(lbIndex - 1); else if (dx < -40) lbShow(lbIndex + 1);
      touchX = null;
    });
  }

  /* ---------- 9. Search dialog ---------- */
  // Pages are listed here; projects are read from projects.html,
  // so a project added there shows up in search automatically.
  var PAGES = [
    { title: 'Home', sub: 'Selected work and experience', href: 'index.html', ico: 'home' },
    { title: 'All projects', sub: 'Search, filter and sort every project', href: 'projects.html', ico: 'grid' },
    { title: 'Experience', sub: 'Co-ops, teams and roles', href: 'index.html#experience', ico: 'briefcase' },
    { title: 'Résumé', sub: 'View or download the PDF', href: 'resume.html', ico: 'file' }
  ];
  var ACTIONS = [];
  if (CONTACT_EMAIL) {
    ACTIONS.push({ title: 'Copy email address', sub: CONTACT_EMAIL, ico: 'copy', run: copyEmail });
    ACTIONS.push({ title: 'Send an email', sub: 'Opens your mail app', ico: 'mail', href: 'mailto:' + CONTACT_EMAIL });
  }
  if (LINKEDIN) ACTIONS.push({ title: 'Open LinkedIn', sub: LINKEDIN.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), ico: 'link', href: LINKEDIN, external: true });

  function readProjects(doc) {
    return Array.prototype.map.call(doc.querySelectorAll('.entry'), function (entry) {
      var a = entry.querySelector('h2 a');
      var label = entry.querySelector(':scope > div > .mono');
      var tags = Array.prototype.map.call(entry.querySelectorAll('.tags li'), function (li) { return li.textContent; });
      return {
        title: a ? a.textContent.trim() : '',
        href: a ? a.getAttribute('href') : 'projects.html',
        sub: (label ? label.textContent.trim() : '') + (tags.length ? ' · ' + tags.join(', ') : ''),
        keywords: entry.textContent.replace(/\s+/g, ' ').toLowerCase(),
        ico: ICONS[entry.getAttribute('data-icon')] ? entry.getAttribute('data-icon') : 'box'
      };
    });
  }

  var cmdk = null, cmdkInput, cmdkList, cmdkItems = [], cmdkSel = 0, cmdkReturn = null;
  var projectIndex = null, projectState = 'idle'; // idle | loading | ready | error

  function loadProjects() {
    if (projectState === 'ready' || projectState === 'loading') return;
    if (document.getElementById('entries')) {
      projectIndex = readProjects(document);
      projectState = 'ready';
      return;
    }
    projectState = 'loading';
    fetch('projects.html', { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        projectIndex = readProjects(new DOMParser().parseFromString(html, 'text/html'));
        projectState = 'ready';
      })
      .catch(function () { projectState = 'error'; })
      .then(function () { if (cmdk && cmdk.classList.contains('is-open')) renderCmdk(); });
  }

  function matches(item, q) {
    if (!q) return true;
    var hay = (item.title + ' ' + item.sub + ' ' + (item.keywords || '')).toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }

  function renderCmdk() {
    var q = cmdkInput.value.trim().toLowerCase();
    var groups = [];
    if (projectState === 'ready') {
      var projects = projectIndex.filter(function (p) { return matches(p, q); });
      if (projects.length) groups.push({ name: 'Projects', items: projects });
    }
    var pages = PAGES.filter(function (p) { return matches(p, q); });
    if (pages.length) groups.push({ name: 'Pages', items: pages });
    var actions = ACTIONS.filter(function (p) { return matches(p, q); });
    if (actions.length) groups.push({ name: 'Actions', items: actions });

    var html = '';
    cmdkItems = [];
    if (projectState === 'loading') html += '<div class="cmdk-status" role="status"><span class="lightbox-spinner"></span>Loading projects…</div>';
    groups.forEach(function (g) {
      html += '<div class="cmdk-group mono" role="presentation">' + g.name + '</div>';
      g.items.forEach(function (item) {
        var n = cmdkItems.length;
        cmdkItems.push(item);
        html += '<div class="cmdk-item" role="option" id="cmdk-opt-' + n + '" data-i="' + n + '" aria-selected="false">' +
          '<span class="cmdk-ico">' + icon(item.ico, 'icon--sm') + '</span>' +
          '<span class="cmdk-text"><span class="cmdk-title">' + esc(item.title) + '</span><span class="cmdk-sub">' + esc(item.sub) + '</span></span>' +
          '<span class="cmdk-enter">' + icon('enter', 'icon--sm') + '</span></div>';
      });
    });
    if (projectState === 'error') html += '<div class="cmdk-status">Project search couldn’t load. Browse the <a class="text-link" href="projects.html">projects page</a> instead.</div>';
    else if (!cmdkItems.length && projectState !== 'loading') html += '<div class="cmdk-status">No results for “' + esc(cmdkInput.value.trim()) + '”</div>';
    cmdkList.innerHTML = html;
    selectCmdk(0);
  }

  function selectCmdk(i) {
    var els = cmdkList.querySelectorAll('.cmdk-item');
    if (!els.length) { cmdkInput.removeAttribute('aria-activedescendant'); return; }
    cmdkSel = (i + els.length) % els.length;
    els.forEach(function (el, n) { el.setAttribute('aria-selected', n === cmdkSel ? 'true' : 'false'); });
    els[cmdkSel].scrollIntoView({ block: 'nearest' });
    cmdkInput.setAttribute('aria-activedescendant', els[cmdkSel].id);
  }

  function runCmdk(i, newTab) {
    var item = cmdkItems[i];
    if (!item) return;
    closeCmdk(!item.href);
    if (item.run) { item.run(); return; }
    if (newTab || item.external) window.open(item.href, '_blank', 'noopener');
    else window.location.href = item.href;
  }

  function buildCmdk() {
    cmdk = document.createElement('div');
    cmdk.className = 'cmdk';
    cmdk.setAttribute('role', 'dialog');
    cmdk.setAttribute('aria-modal', 'true');
    cmdk.setAttribute('aria-label', 'Search the site');
    cmdk.innerHTML =
      '<div class="cmdk-panel">' +
        '<div class="cmdk-input-row">' + icon('search') +
          '<input class="cmdk-input" type="text" placeholder="Search projects, pages and actions…" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" autocomplete="off" spellcheck="false">' +
          '<kbd>Esc</kbd></div>' +
        '<div class="cmdk-list" id="cmdk-list" role="listbox" aria-label="Results"></div>' +
        '<div class="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>Esc</kbd> close</span></div>' +
      '</div>';
    document.body.appendChild(cmdk);
    cmdkInput = cmdk.querySelector('.cmdk-input');
    cmdkList = cmdk.querySelector('.cmdk-list');

    cmdkInput.addEventListener('input', renderCmdk);
    cmdk.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); selectCmdk(cmdkSel + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); selectCmdk(cmdkSel - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); runCmdk(cmdkSel, e.metaKey || e.ctrlKey); }
      else if (e.key === 'Escape') { e.preventDefault(); closeCmdk(true); }
      else trapTab(e, cmdk);
    });
    cmdkList.addEventListener('mousemove', function (e) {
      var it = e.target.closest('.cmdk-item');
      if (it && +it.getAttribute('data-i') !== cmdkSel) selectCmdk(+it.getAttribute('data-i'));
    });
    cmdkList.addEventListener('click', function (e) {
      var it = e.target.closest('.cmdk-item');
      if (it) runCmdk(+it.getAttribute('data-i'), e.metaKey || e.ctrlKey);
    });
    cmdk.addEventListener('mousedown', function (e) { if (e.target === cmdk) closeCmdk(true); });
  }

  function openCmdk() {
    if (!cmdk) buildCmdk();
    closeMenu(false);
    setMenu(false);
    cmdkReturn = document.activeElement;
    loadProjects();
    cmdkInput.value = '';
    renderCmdk();
    cmdk.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    // Focus now so fast typists don't lose keystrokes; retry next frame
    // in case the open transition hadn't made the input focusable yet.
    cmdkInput.focus();
    requestAnimationFrame(function () { if (document.activeElement !== cmdkInput) cmdkInput.focus(); });
  }
  function closeCmdk(restore) {
    if (!cmdk) return;
    cmdk.classList.remove('is-open');
    document.body.style.overflow = '';
    if (restore && cmdkReturn && cmdkReturn.focus) cmdkReturn.focus();
  }

  document.querySelectorAll('[data-cmdk-open]').forEach(function (b) { b.addEventListener('click', openCmdk); });
  // Show the right shortcut for the visitor's OS.
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!isMac) {
    document.querySelectorAll('.search-btn .kbd').forEach(function (k) { k.textContent = 'Ctrl K'; });
    document.querySelectorAll('[data-cmdk-open][data-tip]').forEach(function (b) { b.setAttribute('data-tip', 'Search (Ctrl K)'); });
  }

  document.addEventListener('keydown', function (e) {
    var ae = document.activeElement;
    var typing = ae && (/INPUT|TEXTAREA|SELECT/.test(ae.tagName) || ae.isContentEditable);
    var isOpen = cmdk && cmdk.classList.contains('is-open');
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) closeCmdk(true); else openCmdk();
    } else if (e.key === '/' && !typing && !isOpen) {
      // On the projects page "/" focuses the page's own search box.
      var pageSearch = document.getElementById('project-search');
      e.preventDefault();
      if (pageSearch) pageSearch.focus(); else openCmdk();
    }
  });

  /* ---------- 10. Projects page: search, filter, sort ---------- */
  var list = document.getElementById('entries');
  if (list) {
    var entries = Array.prototype.slice.call(list.querySelectorAll('.entry'));
    var searchInput = document.getElementById('project-search');
    var clearBtn = document.getElementById('project-search-clear');
    var sortSelect = document.getElementById('project-sort');
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var meta = document.getElementById('results-meta');
    var empty = document.getElementById('empty-state');
    var resetBtn = document.getElementById('reset-filters');
    var searchKbd = searchInput.parentElement.querySelector('.kbd');

    entries.forEach(function (el, i) {
      el.dataset.order = i;
      el.dataset.text = el.textContent.replace(/\s+/g, ' ').toLowerCase();
    });
    chips.forEach(function (chip) {
      var f = chip.getAttribute('data-filter');
      var n = f === 'all' ? entries.length : entries.filter(function (e) { return e.dataset.category === f; }).length;
      var c = chip.querySelector('.chip-count');
      if (c) c.textContent = n;
    });

    var params = new URLSearchParams(window.location.search);
    var state = {
      q: params.get('q') || '',
      cat: params.get('category') || 'all',
      sort: params.get('sort') || store.get('projectSort') || 'featured'
    };
    if (!chips.some(function (c) { return c.getAttribute('data-filter') === state.cat; })) state.cat = 'all';
    if (!sortSelect.querySelector('option[value="' + state.sort + '"]')) state.sort = 'featured';
    searchInput.value = state.q;
    sortSelect.value = state.sort;

    function syncURL() {
      var p = new URLSearchParams();
      if (state.q) p.set('q', state.q);
      if (state.cat !== 'all') p.set('category', state.cat);
      if (state.sort !== 'featured') p.set('sort', state.sort);
      var qs = p.toString();
      try { history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '')); } catch (e) { /* file:// */ }
    }

    function apply() {
      var words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      entries.forEach(function (el) {
        var ok = (state.cat === 'all' || el.dataset.category === state.cat) &&
                 words.every(function (w) { return el.dataset.text.indexOf(w) !== -1; });
        el.hidden = !ok;
        if (ok) { shown++; el.classList.add('is-in'); }
      });

      entries.slice().sort(function (a, b) {
        if (state.sort === 'newest') return b.dataset.date.localeCompare(a.dataset.date) || a.dataset.order - b.dataset.order;
        if (state.sort === 'oldest') return a.dataset.date.localeCompare(b.dataset.date) || a.dataset.order - b.dataset.order;
        if (state.sort === 'az') return a.querySelector('h2').textContent.trim().localeCompare(b.querySelector('h2').textContent.trim());
        return a.dataset.order - b.dataset.order;
      }).forEach(function (el) { list.appendChild(el); });

      chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-filter') === state.cat ? 'true' : 'false'); });
      clearBtn.hidden = !state.q;
      if (searchKbd) searchKbd.hidden = !!state.q;

      var filtered = state.q.trim() || state.cat !== 'all';
      meta.innerHTML = filtered
        ? 'Showing <b>' + shown + '</b> of ' + entries.length + ' projects'
        : '<b>' + entries.length + '</b> projects';
      empty.hidden = shown !== 0;
      syncURL();
    }

    var debounce;
    searchInput.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () { state.q = searchInput.value; apply(); }, 90);
    });
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && searchInput.value) { e.stopPropagation(); searchInput.value = ''; state.q = ''; apply(); }
    });
    clearBtn.addEventListener('click', function () { searchInput.value = ''; state.q = ''; apply(); searchInput.focus(); });
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { state.cat = chip.getAttribute('data-filter'); apply(); });
    });
    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      store.set('projectSort', state.sort);
      apply();
    });
    resetBtn.addEventListener('click', function () {
      state.q = ''; state.cat = 'all';
      searchInput.value = '';
      apply();
      searchInput.focus();
    });
    apply();
  }

  /* ---------- 11. Reading progress + back to top ---------- */
  var progress = null;
  if (document.body.classList.contains('project-page')) {
    progress = document.createElement('div');
    progress.className = 'progress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progress);
  }
  var toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'icon-btn to-top';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.setAttribute('data-tip', 'Back to top');
  toTop.setAttribute('data-tip-pos', 'top');
  toTop.innerHTML = icon('up');
  document.body.appendChild(toTop);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    var brand = document.querySelector('.brand');
    if (brand) brand.focus({ preventScroll: true });
  }
  toTop.addEventListener('click', scrollToTop);
  document.querySelectorAll('[data-scroll-top]').forEach(function (b) { b.addEventListener('click', scrollToTop); });

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (nav) nav.classList.toggle('is-scrolled', y > 4);
      if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      toTop.classList.toggle('is-visible', y > window.innerHeight * 1.2);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 12. Résumé viewer loading state ---------- */
  var viewer = document.querySelector('.resume-viewer');
  if (viewer) {
    var frameEl = viewer.querySelector('iframe');
    var markLoaded = function () { viewer.classList.add('is-loaded'); };
    if (frameEl) frameEl.addEventListener('load', markLoaded);
    setTimeout(markLoaded, 6000); // never leave the skeleton up indefinitely
  }
})();
