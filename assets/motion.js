/* Through.You — motion layer */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var see = function (els, fn, opt) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }); }, opt || { threshold: .35 });
    els.forEach(function (el) { io.observe(el); });
  };

  /* --- prepare: wrap portraits, split credentials, names and the "both" line --- */
  $$('.portrait').forEach(function (img) { var w = document.createElement('span'); w.className = 'portrait-wrap'; img.parentNode.insertBefore(w, img); w.appendChild(img); });
  $$('.founder .creds').forEach(function (p) {
    p.innerHTML = p.textContent.split(' · ').map(function (t, i) { return '<span style="transition-delay:' + (1.2 + i * .15) + 's">' + t + '</span>'; }).join(' · ');
  });
  $$('.scope p').forEach(function (p) { p.innerHTML = p.textContent.split(' · ').map(function (t) { return '<span>' + t + '</span>'; }).join(' · '); });
  var both = $('.both'); if (both) both.innerHTML = '<span>' + both.innerHTML + '</span>';
  $$('.card').forEach(function (c, i) { c.style.setProperty('--d', (i * .14) + 's'); });
  $$('.ticks').forEach(function (ul) { $$('li', ul).forEach(function (li, i) { li.style.transitionDelay = (.25 + i * .22) + 's'; }); });
  $$('.ticks li').forEach(function (li) { li.insertAdjacentHTML('afterbegin', ''); });
  $$('.menu-card').forEach(function (m) { $$('.dish', m).forEach(function (d, i) { $('.dots', d).style.transitionDelay = (.3 + i * .12) + 's'; $('.tag', d).style.transitionDelay = (.7 + i * .12) + 's'; }); });

  /* tick bullets draw per item: attach the delay to the ::before through a CSS variable */
  var st = document.createElement('style');
  st.textContent = $$('.ticks li').map(function (li, i) { li.dataset.t = i; return '.ticks li[data-t="' + i + '"]::before{transition-delay:' + li.style.transitionDelay + '}'; }).join('');
  document.head.appendChild(st);

  /* --- reveals --- */
  see($$('.folder'), function (s) { s.classList.add('seen'); }, { threshold: .08 });
  see($$('.folder .hl'), function (h) { h.classList.add('inked'); }, { threshold: 1 });
  see($$('.card, .founder, .col, .col-photo, .menu-card, .hq, .both'), function (el) { el.classList.add('in'); }, { threshold: .3 });

  /* --- the thread --- */
  var thread = $('.thread'), fill = $('.thread-line i'), knots = $$('.thread a');
  var secs = $$('main > section');
  var dark = ['why-us', 'chat'];
  function onScroll() {
    var y = scrollY + innerHeight * .4, top = secs[0].offsetTop, end = secs[secs.length - 1].offsetTop;
    var p = Math.max(0, Math.min(1, (y - top) / (end - top)));
    fill.style.setProperty('height', (p * 100) + '%');
    var cur = secs[0];
    secs.forEach(function (s) { if (s.offsetTop <= y) cur = s; });
    var idx = -1;
    knots.forEach(function (k, i) { if (k.dataset.for.split(' ').indexOf(cur.id) > -1) idx = i; });
    knots.forEach(function (k, i) { k.classList.toggle('now', i === idx); k.classList.toggle('past', i < idx); });
    thread.classList.toggle('dark', dark.indexOf(cur.id) > -1);
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

  /* --- logo turns metal, then back: on arrival, every 14 s, on hover, and when the footer comes into view --- */
  if (!calm) {
    var shine = function (m) { if (m.classList.contains('shine')) return; m.classList.add('shine'); setTimeout(function () { m.classList.remove('shine'); }, 3900); };
    var brandM = $('.brand .metal'), footM = $('.foot-logo .metal');
    setTimeout(function () { shine(brandM); }, 900);
    if (innerWidth > 760) setInterval(function () { if (!document.hidden) shine(brandM); }, 14000);
    [brandM, footM].forEach(function (m) { m.parentNode.addEventListener('mouseenter', function () { shine(m); }); });
    see([footM], shine, { threshold: 1 });
  }

  if (calm) return;

  /* --- folder 1: photo follows the pointer; door glow follows the cursor --- */
  var f1 = $('.f1'), ph = $('.f1-photo');
  f1.addEventListener('pointermove', function (e) {
    var r = f1.getBoundingClientRect();
    ph.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    ph.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
  f1.addEventListener('pointerleave', function () { ph.style.setProperty('--mx', 0); ph.style.setProperty('--my', 0); });
  $$('.door').forEach(function (d) {
    d.addEventListener('pointermove', function (e) { var r = d.getBoundingClientRect(); d.style.setProperty('--dx', (e.clientX - r.left) + 'px'); d.style.setProperty('--dy', (e.clientY - r.top) + 'px'); });
  });

  /* --- folder 4: a slow spotlight walks across the client names while visible --- */
  var names = [], lit = -1, timer = null;
  function visibleNames() { return $$('.scope:not(.off) p span'); }
  function step() { names.forEach(function (n) { n.classList.remove('lit'); }); names = visibleNames(); lit = (lit + 1) % names.length; if (names[lit]) names[lit].classList.add('lit'); }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting && !timer) timer = setInterval(step, 650); else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; } });
  }, { threshold: .2 }).observe($('.scopes'));
  $$('.tabs button').forEach(function (b) { b.addEventListener('click', function () { var s = $('.scopes'); s.classList.remove('flip'); void s.offsetWidth; s.classList.add('flip'); lit = -1; }); });

  /* --- folder 6: the three steps light up one after another --- */
  see([$('.steps')], function (ol) {
    $$('li', ol).forEach(function (li, i) { setTimeout(function () { li.classList.add('lit'); setTimeout(function () { if (i < 2) li.classList.remove('lit'); }, 1300); }, 400 + i * 1100); });
  }, { threshold: .5 });
})();
