/* Through.You — the guide: a small chat assistant that answers from the site's own content
   and hands real questions to Khaled and Rasha (form, WhatsApp or email). No server needed. */
(function () {
  'use strict';
  var C = window.TY || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var wa = C.whatsapp ? 'https://wa.me/' + C.whatsapp.replace(/\D/g, '') + '?text=' : '';

  /* ---------- what the guide knows (all taken from the site) ---------- */
  var A = {
    hello: {
      t: 'Hi, welcome to Through.You. I can show you around while Khaled and Rasha are busy coaching. What brings you here?',
      c: ['team', 'hr', 'founder', 'browse']
    },
    team: {
      t: 'You lead a team. Most leaders who come to us want healthy teams where every voice is heard, and a little space to think for themselves. That usually starts with 1-on-1 executive coaching, sometimes with a team workshop alongside.',
      go: ['menu', 'See the Executive Menu'], c: ['offer', 'start', 'coaches', 'human'], door: 'team'
    },
    hr: {
      t: 'You develop leaders. What HR and L&D leaders tell us they value most: a written plan, a mid-journey review, an end review, a follow-up call and a complimentary session. We stay after the contract.',
      go: ['rhythm', 'See how the partnership continues'], c: ['offer', 'clients', 'start', 'human'], door: 'leaders'
    },
    founder: {
      t: 'You\'re building something. For founders we add business intelligence and strategy, commercial and sales coaching, building the first team, and founder wellbeing, on top of the menu.',
      go: ['menu', 'See the menu'], c: ['offer', 'start', 'coaches', 'human'], door: 'founder'
    },
    browse: { t: 'Happy to. Pick anything below, or type your own question.', c: ['offer', 'coaches', 'clients', 'languages', 'price', 'start'] },
    offer: {
      t: 'Five things: 1-on-1 executive coaching, group coaching workshops, executive wellbeing, mentoring programmes and business intelligence for leaders. The menu has named programmes such as "Change Is the Joker", "Executive Presence Unmasked" and "The Three-Hour Tune-Up".',
      go: ['menu', 'Open the menu'], c: ['format', 'price', 'start', 'human']
    },
    coaches: {
      t: 'Two executives turned coaches. Khaled Helmy spent over two decades leading teams in chemicals multinationals such as Bayer and Rhodia, and also coaches athletes on mental toughness. Rasha Shaker spent 25 years in international corporate life, including Lufthansa Group, and mentors in business intelligence. Both are ICF ACC-certified.',
      go: ['who', 'Meet them'], c: ['languages', 'start', 'human']
    },
    clients: {
      t: 'Corporates such as Siemens, Vodafone, Honeywell and Arab Bank, public institutions such as Advantage Austria and USAID, start-ups and SMEs, and universities including AUC and Cairo University.',
      go: ['trusted', 'See all of them'], c: ['offer', 'start', 'human']
    },
    languages: { t: 'English, German and Arabic. Some conversations go deeper in the language you think in.', c: ['format', 'start', 'human'] },
    format: { t: '1-on-1, workshop or bootcamp, in person or virtual. Each journey is designed around your goals, KPIs, people and culture.', c: ['price', 'start', 'human'] },
    price: {
      t: 'There\'s no price list on purpose: nothing is off the shelf, so every journey is quoted after a first conversation about what you need. Khaled and Rasha will give you a clear proposal.',
      c: ['start', 'human']
    },
    start: {
      t: 'Three steps: a first conversation where you tell us what\'s on your desk, then we explore your goals, KPIs, people and culture, then we design your journey together.',
      go: ['chat', 'Go to the form'], c: ['human', 'questions']
    },
    confidential: { t: 'Coaching conversations stay confidential. Both coaches are ICF-certified and follow the ICF Code of Ethics. If you want details for your organisation, ask them directly.', c: ['human'] },
    results: { t: 'We won\'t promise miracles. What we do promise: a written plan, reviews along the way, and an honest look at what has shifted. Our clients\' own words are in folder 2.', go: ['looking', 'Read them'], c: ['start', 'human'] },
    questions: { t: 'Before hiring any coach, us included, our free one-page guide lists 12 hard questions to ask.', go: ['hard-questions', 'Get "Ask Us the Hard Questions"'], c: ['human'] },
    wellbeing: { t: 'The Wellbeing Menu: Fueling the Engine, The Three-Hour Tune-Up, Digital Wellbeing for Today\'s Executive, Emotions & Multiple Intelligence, and Financial Wellbeing Essentials (coaching on mindset and habits, not financial advice).', go: ['menu', 'See it'], c: ['start', 'human'] },
    sport: { t: 'Yes: "Train Your Mind Like an Athlete". Khaled is certified in sports mental toughness and coaches executives and athletes on staying steady under pressure.', c: ['start', 'human'] },
    students: { t: 'Yes. Entrepreneurology runs at universities and schools, and we coach university business students and academic talents.', c: ['human'] },
    human: {
      t: 'Of course. Khaled and Rasha reply within two working days. Pick what suits you:',
      c: (wa ? ['whatsapp'] : []).concat(C.email ? ['email'] : []).concat(['form'])
    },
    thanks: { t: 'You\'re welcome. I\'m here if anything else comes up.', c: ['human'] },
    unknown: {
      t: 'That\'s a good one for Khaled and Rasha themselves. Shall I pass it on? I\'ll put your question in the form so you only add your name and contact.',
      c: ['pass', 'browse']
    }
  };
  var CHIP = {
    team: 'I lead a team', hr: 'I develop leaders', founder: 'I\'m an entrepreneur', browse: 'Just looking',
    offer: 'What do you offer?', coaches: 'Who are the coaches?', clients: 'Who have you worked with?', languages: 'Languages?',
    format: 'Online or in person?', price: 'How much does it cost?', start: 'How do we start?', human: 'Talk to Khaled & Rasha',
    questions: 'What should I ask a coach?', whatsapp: 'WhatsApp', email: 'Email', form: 'Use the form', pass: 'Yes, pass it on'
  };
  var KEYS = [
    ['price', /price|cost|fee|how much|budget|rate|expensive|سعر|تكلف|بكام/],
    ['human', /human|person|talk|call|phone|whats ?app|contact|reach|meet|book|appointment|كلم|تواصل|رقم/],
    ['coaches', /khaled|rasha|who (are|is)|coach(es)? (are|is)|founder|experience|background|certif|icf|acc/],
    ['languages', /language|arabic|german|english|deutsch|عربي|لغة/],
    ['format', /online|virtual|zoom|in person|on ?site|location|where|bootcamp|format/],
    ['wellbeing', /wellbeing|well-being|stress|burn ?out|energy|health|balance/],
    ['sport', /sport|athlete|mental tough|football|pressure/],
    ['students', /student|universit|school|graduate/],
    ['clients', /client|compan|worked with|reference|siemens|vodafone|trust/],
    ['confidential', /confiden|private|secret|privacy|trust me/],
    ['results', /result|roi|kpi|measure|outcome|work\?|guarantee/],
    ['start', /start|begin|first step|process|how does|next step|sign ?up/],
    ['offer', /offer|service|program|workshop|team|coaching|mentor|menu|training/],
    ['founder', /founder|start-?up|entrepreneur|sme|small business|my business/],
    ['hr', /\bhr\b|l&d|learning|talent|people team|develop leaders/],
    ['questions', /question|hire a coach|choose a coach|compare/],
    ['thanks', /thank|thx|great|perfect|شكرا/],
    ['hello', /^(hi|hello|hey|salam|مرحبا|اهلا|hallo|guten)/]
  ];

  /* ---------- build the widget ---------- */
  var face = 'assets/img/khaled-rasha.jpg';
  var launch = document.createElement('button');
  launch.className = 'tg-launch'; launch.type = 'button'; launch.setAttribute('aria-label', 'Open the chat');
  launch.innerHTML = '<img src="' + face + '" alt=""><span class="dot"></span><span class="tg-lbl">Ask us</span>';
  var box = document.createElement('section');
  box.className = 'tg'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chat with Through.You');
  box.innerHTML = '<header class="tg-top"><img src="' + face + '" alt=""><div><b>Through.You guide</b><small>Khaled &amp; Rasha reply in person within 2 working days</small></div><button class="tg-x" type="button" aria-label="Close the chat">×</button></header>' +
    '<div class="tg-log" aria-live="polite"></div><div class="tg-chips"></div>' +
    '<form class="tg-in"><input type="text" placeholder="Type your question…" aria-label="Your message" autocomplete="off"><button type="submit" aria-label="Send">➤</button></form>' +
    '<p class="tg-foot">Automatic guide. Nothing you type here is stored or sent until you choose to contact us.</p>';
  document.body.appendChild(launch); document.body.appendChild(box);
  var log = $('.tg-log', box), chips = $('.tg-chips', box), input = $('.tg-in input', box);
  var started = false, lastQ = '';

  function bubble(text, who) { var d = document.createElement('div'); d.className = 'tg-m ' + who; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function goTo(id) {
    var el = document.getElementById(id); if (!el) return;
    if (matchMedia('(max-width:760px)').matches) close();
    el.scrollIntoView({ behavior: 'smooth', block: id === 'rhythm' || id === 'hard-questions' ? 'center' : 'start' });
  }
  function say(key) {
    var a = A[key] || A.unknown; chips.innerHTML = '';
    var typing = document.createElement('div'); typing.className = 'tg-m bot tg-typing'; typing.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
    var wait = Math.min(1400, 450 + a.t.length * 4);
    setTimeout(function () {
      typing.remove();
      var d = bubble(a.t, 'bot');
      if (a.go) { var g = document.createElement('button'); g.type = 'button'; g.className = 'go'; g.textContent = a.go[1] + ' →'; g.onclick = function () { goTo(a.go[0]); }; d.appendChild(document.createElement('br')); d.appendChild(g); }
      if (a.door) { var b = document.querySelector('.door[data-door="' + a.door + '"]'); if (b && store.get('ty-door') !== a.door) b.dispatchEvent(new MouseEvent('click')); }
      (a.c || []).forEach(function (k) {
        var b = document.createElement('button'); b.type = 'button'; b.textContent = CHIP[k]; if (k === 'whatsapp') b.className = 'wa';
        b.onclick = function () { pick(k); }; chips.appendChild(b);
      });
      log.scrollTop = log.scrollHeight;
    }, wait);
  }
  function pick(k) {
    if (k === 'whatsapp') { var l = document.createElement('a'); l.href = wa + encodeURIComponent('Hello Khaled and Rasha, I found you on your website.' + (lastQ ? ' My question: ' + lastQ : '')); l.target = '_blank'; l.rel = 'noopener'; document.body.appendChild(l); l.click(); l.remove(); return; }
    if (k === 'email') { location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('Question from the website') + (lastQ ? '&body=' + encodeURIComponent(lastQ) : ''); return; }
    if (k === 'form' || k === 'pass') {
      var ta = document.querySelector('textarea[name=desk]'); if (ta && lastQ && ta.value.indexOf(lastQ) < 0) ta.value = (ta.value ? ta.value + '\n\n' : '') + lastQ;
      bubble(k === 'pass' ? 'Yes, pass it on' : CHIP.form, 'me');
      bubble('Done. Your question is in the form below. Add your name and how to reach you, and they\'ll take it from there.', 'bot');
      chips.innerHTML = ''; goTo('chat-form'); setTimeout(function () { var n = document.querySelector('input[name=name]'); if (n) n.focus({ preventScroll: true }); }, 900); return;
    }
    bubble(CHIP[k], 'me'); say(k);
  }
  function understand(q) {
    var s = q.toLowerCase();
    for (var i = 0; i < KEYS.length; i++) if (KEYS[i][1].test(s)) return KEYS[i][0];
    return 'unknown';
  }
  function open() {
    box.hidden = false; launch.classList.add('hide'); var h = $('.tg-hint'); if (h) h.remove(); store.set('ty-hint', '1');
    if (!started) {
      started = true;
      var door = store.get('ty-door');
      if (door) { bubble('Welcome back. I see you picked "' + { team: 'I lead a team', leaders: 'I develop leaders', founder: 'I\'m an entrepreneur' }[door] + '". What would you like to know?', 'bot'); chips.innerHTML = ''; ['offer', 'price', 'start', 'human'].forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = CHIP[k]; b.onclick = function () { pick(k); }; chips.appendChild(b); }); }
      else say('hello');
    }
    setTimeout(function () { input.focus(); }, 300);
  }
  function close() { box.hidden = true; launch.classList.remove('hide'); launch.focus(); }
  launch.addEventListener('click', open);
  $('.tg-x', box).addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  $('.tg-in', box).addEventListener('submit', function (e) {
    e.preventDefault(); var q = input.value.trim(); if (!q) return; input.value = '';
    bubble(q, 'me'); var k = understand(q); if (k === 'unknown' || k === 'human') lastQ = q; say(k);
  });

  /* a gentle nudge, once, after the visitor has read a little */
  if (!store.get('ty-hint')) {
    var shown = false;
    addEventListener('scroll', function onS() {
      if (shown || scrollY < innerHeight * 1.2) return; shown = true; removeEventListener('scroll', onS);
      setTimeout(function () {
        if (!box.hidden) return;
        var h = document.createElement('div'); h.className = 'tg-hint'; h.innerHTML = 'Not sure where to start? Ask me, I\'ll point you to the right folder.<button type="button" aria-label="Dismiss">×</button>';
        h.onclick = function (e) { if (e.target.tagName === 'BUTTON') { h.remove(); store.set('ty-hint', '1'); } else open(); };
        document.body.appendChild(h); store.set('ty-hint', '1'); setTimeout(function () { if (h.isConnected) h.remove(); }, innerWidth < 761 ? 6000 : 9000);
      }, 1200);
    }, { passive: true });
  }
})();
