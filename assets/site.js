/* Through.You.Leadership Coaching — page behaviour */
(function () {
  'use strict';
  var C = window.TY || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  document.documentElement.classList.add('js');

  /* ---------- mobile menu ---------- */
  var burger = $('.burger'), drawer = $('.drawer');
  burger.addEventListener('click', function () {
    var open = drawer.hidden; drawer.hidden = !open; burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { drawer.hidden = true; burger.setAttribute('aria-expanded', 'false'); }); });

  /* ---------- reveal on scroll (cards one by one) ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      if (el.classList.contains('stagger')) {
        var sibs = $$('.stagger', el.parentElement), i = sibs.indexOf(el);
        el.style.transitionDelay = (Math.max(0, i) * 0.14) + 's';
      }
      el.classList.add('in'); io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .stagger').forEach(function (el) { io.observe(el); });

  /* rhythm line draws left to right */
  var rh = $('#rhythm');
  new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { rh.classList.add('drawn'); o.disconnect(); } }); }, { threshold: 0.5 }).observe(rh);

  /* active nav link */
  var navMap = { looking: 'looking', who: 'who', 'why-us': 'why-us', trusted: 'why-us', menu: 'menu' };
  var secIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var id = navMap[e.target.id];
      $$('.links a').forEach(function (a) { a.classList.toggle('on', !!id && a.getAttribute('href') === '#' + id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach(function (s) { secIO.observe(s); });

  /* ---------- the three doors ---------- */
  var DOORS = {
    team: {
      line: 'Healthy teams, every voice heard.',
      looking: 'You probably didn\'t come looking for coaching. <span class="hl">You came looking for…</span>',
      iam: 'a team leader'
    },
    leaders: {
      line: 'A partner who stays: we keep showing up after the contract.',
      looking: 'Your leaders won\'t ask for coaching. <span class="hl">They\'ll ask for…</span>',
      iam: 'in HR / L&D'
    },
    founder: {
      line: 'From founder to leader: building the first team, decisions under pressure, commercial focus, wellbeing that lasts.',
      looking: 'You didn\'t build a business to look for coaching. <span class="hl">You came looking for…</span>',
      iam: 'an entrepreneur'
    }
  };
  var doorLine = $('.door-line');
  function setDoor(key, scroll) {
    var d = DOORS[key]; if (!d) return;
    store.set('ty-door', key);
    $$('.door').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.door === key)); });
    doorLine.textContent = d.line; doorLine.hidden = false;
    $('#looking-head').innerHTML = d.looking;
    $('.founder-line').hidden = key !== 'founder';
    $$('input[name=iam]').forEach(function (r) { r.checked = r.value === d.iam; });
    if (scroll) setTimeout(function () { $('#looking').scrollIntoView({ behavior: 'smooth' }); }, 650);
  }
  $$('.door').forEach(function (b) { b.addEventListener('click', function () { setDoor(b.dataset.door, true); }); });
  var saved = store.get('ty-door'); if (DOORS[saved]) setDoor(saved, false);

  /* ---------- founders' video ---------- */
  var frame = $('#video-frame'), poster = $('#video-poster'), player = null, kind = null;
  function videoKind(u) {
    if (!u) return null;
    var m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/); if (m) return { t: 'yt', id: m[1] };
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/); if (m) return { t: 'vimeo', id: m[1] };
    return { t: 'mp4', src: u };
  }
  var V = videoKind(C.video);
  if (!V) { $('.vp-soon').hidden = false; $('.vp-meta').hidden = true; }
  if (C.transcript) { var tt = $('#transcript-text'); C.transcript.split(/\n\s*\n/).forEach(function (p) { var e = document.createElement('p'); e.textContent = p; tt.appendChild(e); }); $('.transcript').hidden = false; }
  function playVideo(at) {
    if (!V) { poster.classList.add('nudge'); $('.vp-soon').hidden = false; return; }
    at = at || 0;
    if (V.t === 'mp4') {
      if (!player) {
        player = document.createElement('video'); player.src = V.src; player.controls = true; player.playsInline = true; player.muted = true;
        frame.appendChild(player); poster.remove();
        var unmute = document.createElement('button'); unmute.className = 'btn btn-or unmute'; unmute.textContent = 'Tap for sound';
        unmute.style.cssText = 'position:absolute;right:16px;bottom:64px;z-index:2';
        unmute.onclick = function () { player.muted = false; unmute.remove(); }; frame.appendChild(unmute);
      }
      player.currentTime = at; player.play();
    } else {
      var src = V.t === 'yt'
        ? 'https://www.youtube-nocookie.com/embed/' + V.id + '?autoplay=1&mute=1&cc_load_policy=1&rel=0&start=' + Math.floor(at)
        : 'https://player.vimeo.com/video/' + V.id + '?autoplay=1&muted=1&texttrack=en#t=' + Math.floor(at) + 's';
      if (player) player.remove(); if (poster.isConnected) poster.remove();
      player = document.createElement('iframe'); player.src = src; player.allow = 'autoplay; fullscreen; picture-in-picture'; player.allowFullscreen = true; player.title = 'Meet us in two minutes';
      frame.appendChild(player);
    }
  }
  poster.addEventListener('click', function () { playVideo(0); });
  $$('.chapters button').forEach(function (b) {
    b.addEventListener('click', function () { playVideo((C.chapters || [])[+b.dataset.ch] || 0); });
  });
  $$('[data-play]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); $('#founders-video').scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { playVideo(0); }, 700);
    });
  });

  /* ---------- trusted by: filter tabs ---------- */
  $$('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f;
      $$('.tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      $$('.scope').forEach(function (s) { s.classList.toggle('off', f !== 'all' && s.dataset.g !== f); });
      $('.scopes').classList.toggle('one', f !== 'all');
    });
  });

  /* ---------- menu: pick your dishes ---------- */
  var picked = [];
  var countEl = $('#place-menu .count');
  $$('.dish').forEach(function (d) {
    d.setAttribute('aria-pressed', 'false');
    d.addEventListener('click', function () {
      var name = $('.dn', d).textContent, on = d.getAttribute('aria-pressed') !== 'true';
      d.setAttribute('aria-pressed', String(on));
      picked = on ? picked.concat(name) : picked.filter(function (n) { return n !== name; });
      countEl.hidden = !picked.length; countEl.textContent = picked.length;
    });
  });
  $('#place-menu').addEventListener('click', function () {
    if (!picked.length) return;
    var ta = $('textarea[name=desk]'), head = 'On my menu: ' + picked.join(', ') + '.';
    ta.value = ta.value.replace(/^On my menu:.*\n?\n?/, '');
    ta.value = head + (ta.value ? '\n\n' + ta.value : '\n\n');
  });

  /* ---------- contacts ---------- */
  var ul = $('#contacts'), ICON = {
    phone: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8a11.3 11.3 0 0 1-4.4-3.9c-.3-.5-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.6 2.1 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>',
    li: '<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.2 1.5-2.2 2.9V21H9z"/></svg>'
  };
  function addC(href, icon, text, cls) { var li = document.createElement('li'); li.innerHTML = '<a href="' + href + '"' + (cls ? ' class="' + cls + '"' : '') + (href.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : '') + '>' + ICON[icon] + text + '</a>'; ul.appendChild(li); }
  if (C.mobile) addC('tel:' + C.mobile.replace(/[^\d+]/g, ''), 'phone', C.mobile);
  if (C.email) addC('mailto:' + C.email, 'mail', C.email);
  if (C.whatsapp) addC('https://wa.me/' + C.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Hello Through.You, I found you on your website.'), 'wa', 'Prefer WhatsApp? So do we.', 'wa');
  addC('https://www.linkedin.com/in/khaled-helmy-70273997', 'li', 'Khaled on LinkedIn');
  addC('https://www.linkedin.com/in/rasha-shaker-665a1429', 'li', 'Rasha on LinkedIn');


  /* ---------- form ---------- */
  var form = $('#chat-form'), msg = $('.form-msg', form);
  function say(t, err) { msg.textContent = t; msg.hidden = false; msg.classList.toggle('err', !!err); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    if (fd.get('website')) return; // spam trap
    if (!fd.get('name') || !fd.get('desk') || !fd.get('contact')) { say('Please add your name, what\'s on your desk, and how we can reach you.', true); return; }
    var body = 'Name: ' + fd.get('name') + '\nCompany: ' + (fd.get('company') || '-') + '\nI am: ' + (fd.get('iam') || '-') +
      '\nLanguage: ' + (fd.get('lang') || '-') + '\nReach me at: ' + fd.get('contact') + '\nDoor chosen: ' + (store.get('ty-door') || '-') + '\n\nWhat\'s on my desk:\n' + fd.get('desk');
    if (C.formEndpoint) {
      var btn = $('button[type=submit]', form); btn.disabled = true;
      fetch(C.formEndpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); say('Thank you. We reply within two working days.'); })
        .catch(function () { say('Sorry, that did not go through. Please try again, or reach us directly below.', true); })
        .then(function () { btn.disabled = false; });
    } else if (C.email) {
      location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Let\'s chat: ' + fd.get('name')) + '&body=' + encodeURIComponent(body);
      say('Your email app is opening with your message ready. Press send and we reply within two working days.');
    } else {
      say('Thank you. Our contact details are being set up, please reach us on LinkedIn below for now.', true);
    }
  });
})();
