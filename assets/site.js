// Spot a Paw site — small, dependency-free.
(function () {
  // Reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Phone "tours": any .phone with several <img> in .screen cycles them.
  // A .tour container with .tour-steps li[data-img] drives one phone with captions.
  function makeTour(root) {
    const phone = root.matches('.phone') ? root : root.querySelector('.phone');
    if (!phone) return;
    const imgs = Array.from(phone.querySelectorAll('.screen img'));
    if (imgs.length < 2 && !root.querySelector('.tour-steps')) return;
    const steps = Array.from(root.querySelectorAll('.tour-steps li'));
    const bar = root.querySelector('.bar i');
    const btn = root.querySelector('.tour-ctl button');
    const interval = +(root.dataset.interval || phone.dataset.interval || 4200);
    let i = 0, timer = null, start = 0, raf = null, playing = true;

    function show(n) {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      steps.forEach((s, k) => s.classList.toggle('on', k === i));
      start = performance.now();
    }
    function tick(t) {
      if (bar) bar.style.width = Math.min(100, ((t - start) / interval) * 100) + '%';
      raf = requestAnimationFrame(tick);
    }
    function play() { playing = true; if (btn) btn.textContent = '❚❚'; clearInterval(timer); timer = setInterval(() => show(i + 1), interval); start = performance.now(); }
    function pause() { playing = false; if (btn) btn.textContent = '▶'; clearInterval(timer); }
    steps.forEach((s, k) => s.addEventListener('click', () => { show(k); if (playing) play(); }));
    if (btn) btn.addEventListener('click', () => playing ? pause() : play());
    show(0); play(); if (bar) raf = requestAnimationFrame(tick);
    // Pause when off-screen to save CPU.
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? (playing || play()) : pause()), { threshold: 0.2 }).observe(root);
  }
  document.querySelectorAll('.tour, .phone[data-tour]').forEach(makeTour);

  // Help centre: search + active section
  const q = document.getElementById('help-q');
  if (q) {
    const topics = Array.from(document.querySelectorAll('.topic'));
    const side = Array.from(document.querySelectorAll('.help-side a[href^="#"]'));
    q.addEventListener('input', () => {
      const t = q.value.trim().toLowerCase();
      topics.forEach(tp => tp.classList.toggle('hidden', t && !tp.textContent.toLowerCase().includes(t)));
      side.forEach(a => { const tp = document.querySelector(a.getAttribute('href')); a.classList.toggle('hidden', tp && tp.classList.contains('hidden')); });
    });
    const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) side.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    topics.forEach(tp => spy.observe(tp));
  }
})();

// The skins rotator. Pauses on hover so a reader can actually look at one,
// and stops entirely for prefers-reduced-motion rather than merely dropping
// the fade -- the movement is the thing that would bother someone, not the
// transition on it.
(function () {
  var root = document.querySelector('.skin-rotator');
  if (!root) return;
  var slides = [].slice.call(root.querySelectorAll('.skin-slide'));
  var dots = [].slice.call(root.querySelectorAll('.skin-dot'));
  var cap = root.querySelector('.skin-cap');
  if (slides.length < 2) return;
  var i = 0, timer = null;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (el, k) { el.classList.toggle('on', k === i); });
    dots.forEach(function (el, k) { el.classList.toggle('on', k === i); });
    if (cap) {
      cap.querySelector('b').textContent = slides[i].dataset.name || '';
      cap.querySelector('span').textContent = slides[i].dataset.blurb || '';
    }
  }
  function play() { if (!still && !timer) timer = setInterval(function () { show(i + 1); }, 2600); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  dots.forEach(function (d) {
    d.addEventListener('click', function () { stop(); show(+d.dataset.i); play(); });
  });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : play();
  });
  show(0); play();
})();

// Nav: highlight the item for the page or section you are on (orange).
(function () {
  const links = [...document.querySelectorAll('.nav-links > a:not(.btn):not(.lang-pill)')];
  if (!links.length) return;
  // Phone: app-style bar at the bottom (How it works, Videos, Rescue, Menu). Menu opens the rest.
  const nav = document.querySelector('.nav');
  const ar = document.documentElement.lang === 'ar' || /[?&]lang=ar/.test(location.search);
  const ICON = {
    how: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    vid: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    res: '<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  const svg = (k) => '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>';
  const short = ar ? ['إزاي بيشتغل', 'الفيديوهات', 'استغاثة'] : ['How it works', 'Videos', 'SOS'];
  const mlinks = links.slice(0, 3).map((a, i) => { const c = document.createElement('a'); c.href = a.getAttribute('href'); c.innerHTML = svg(['how', 'vid', 'res'][i]) + '<span>' + short[i] + '</span>'; a.classList.add('in-tab'); return c; });
  const panel = document.querySelector('.nav-links');
  if (nav && panel) {
    const tab = document.createElement('nav'); tab.className = 'tabbar'; tab.setAttribute('aria-label', ar ? 'القائمة' : 'Menu');
    mlinks.forEach(c => tab.appendChild(c));
    const mb = document.createElement('button'); mb.type = 'button'; mb.className = 'tab-menu'; mb.setAttribute('aria-expanded', 'false');
    mb.innerHTML = svg('menu') + '<span>' + (ar ? 'القائمة' : 'Menu') + '</span>';
    mb.addEventListener('click', () => { const o = panel.classList.toggle('open'); mb.classList.toggle('active', o); mb.setAttribute('aria-expanded', o); });
    tab.appendChild(mb); document.body.appendChild(tab); document.body.classList.add('has-tabbar');
    // Open the app sits in the top bar on phones
    const app = panel.querySelector('a.btn-orange');
    if (app) { const c = app.cloneNode(true); c.classList.add('nav-app'); nav.querySelector('.wrap').appendChild(c); }
    // Menu extras: the page's sections, the store buttons
    const sub = document.querySelector('.subnav');
    if (sub) { const box = document.createElement('div'); box.className = 'menu-secs'; box.innerHTML = '<small>' + (ar ? 'في الصفحة دي' : 'On this page') + '</small>'; sub.querySelectorAll('a').forEach(a => box.appendChild(a.cloneNode(true))); panel.appendChild(box); }
    const st = document.querySelector('.stores');
    if (st) { const c = st.cloneNode(true); c.className = 'stores menu-stores'; panel.appendChild(c); }
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) { panel.classList.remove('open'); mb.classList.remove('active'); mb.setAttribute('aria-expanded', 'false'); } });
  }
  const here = location.pathname.replace(/index(-ar)?\.html$/, '').replace(/-ar(\.html)$/, '$1');
  const norm = (a) => { const u = new URL(a.href, location.href); return { path: u.pathname.replace(/index(-ar)?\.html$/, '').replace(/-ar(\.html)$/, '$1'), hash: u.hash, same: u.origin === location.origin }; };
  const set = (a) => links.forEach((l, i) => { l.classList.toggle('active', l === a); if (mlinks[i]) mlinks[i].classList.toggle('active', l === a); });
  const pageLink = links.find(a => { const n = norm(a); return n.same && !n.hash && n.path === here; });
  const secLinks = links.filter(a => { const n = norm(a); return n.same && n.hash && n.path === here && document.querySelector(n.hash); });
  if (pageLink) set(pageLink);
  links.forEach((a, i) => { a.addEventListener('click', () => set(a)); if (mlinks[i]) mlinks[i].addEventListener('click', () => set(a)); });
  if (!secLinks.length) return;
  const onScroll = () => {
    let cur = null;
    secLinks.forEach(a => { const el = document.querySelector(norm(a).hash); if (el.getBoundingClientRect().top <= 150) cur = a; });
    set(cur || secLinks[0]);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

// Section bar (home page): orange marks the section you are reading.
(function () {
  const bar = document.querySelector('.subnav'); if (!bar) return;
  const links = [...bar.querySelectorAll('a[href^="#"]')].filter(a => document.querySelector(a.getAttribute('href')));
  let last = null;
  const onScroll = () => {
    let cur = null;
    links.forEach(a => { if (document.querySelector(a.getAttribute('href')).getBoundingClientRect().top <= 150) cur = a; });
    if (cur === last) return; last = cur;
    links.forEach(l => l.classList.toggle('active', l === cur));
    if (cur) bar.querySelector('.wrap').scrollTo({ left: cur.offsetLeft - 40, behavior: 'smooth' });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();

// Jump links (#section): scroll only this page, so the menu and section bar stay in view.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]'); if (!a) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname !== location.pathname || u.hash.length < 2) return;
  const id = u.hash;
  const el = document.querySelector(id); if (!el) return;
  e.preventDefault();
  const off = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' });
  history.replaceState(null, '', id);
  document.querySelector('.nav-links.open')?.classList.remove('open');
});

// One Tail One Meal strip: the truck drives along the top of every page; tap to visit, X to hide.
(function () {
  let hidden = false; try { hidden = localStorage.getItem('otomStrip') === 'off'; } catch (e) {}
  const nav = document.querySelector('.nav'); if (hidden || !nav) return;
  const ar = document.documentElement.lang === 'ar' || /[?&]lang=ar/.test(location.search);
  const base = document.querySelector('link[href*="site.css"]').getAttribute('href').replace(/site\.css.*$/, '');
  const s = document.createElement('div'); s.className = 'otom-strip';
  s.innerHTML = '<a href="https://onetailonemeal.com" target="_blank" rel="noopener"><img class="otom-truck" src="' + base + 'otom/truck-icon.png" alt="" width="46" height="20"><span>One Tail One Meal' + (ar ? ': <bdi>شوف الخطة</bdi>' : ': see the plan') + '</span></a><button type="button" aria-label="' + (ar ? 'اقفل' : 'Close') + '">✕</button>';
  s.querySelector('button').addEventListener('click', () => { s.remove(); try { localStorage.setItem('otomStrip', 'off'); } catch (e) {} });
  nav.before(s);
})();

// Follow us bar (same links as onetailonemeal.com). Desktop: on the right edge. Phones: above the bottom bar, and in the Menu.
(function () {
  const ar = document.documentElement.lang === 'ar' || /[?&]lang=ar/.test(location.search);
  const L = [
    ['Facebook', 'https://www.facebook.com/onetailonemealfoundation', '<path fill="currentColor" d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22z"/>'],
    ['Instagram', 'https://www.instagram.com/onetailonemeal/', '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.3" fill="currentColor"/>'],
    ['TikTok', 'https://www.tiktok.com/@onetailonemeal', '<path fill="currentColor" d="M16.6 3c.4 2.3 1.9 3.8 4.1 4v3.1c-1.5 0-2.9-.4-4.1-1.2v6.4a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.2a2.6 2.6 0 1 0 1.8 2.5V3z"/>'],
    ['YouTube', 'https://www.youtube.com/@onetailonemeal?sub_confirmation=1', '<path fill="currentColor" fill-rule="evenodd" d="M6.5 5h11A4.5 4.5 0 0 1 22 9.5v5a4.5 4.5 0 0 1-4.5 4.5h-11A4.5 4.5 0 0 1 2 14.5v-5A4.5 4.5 0 0 1 6.5 5ZM10 9.2v5.6l4.8-2.8Z"/>'],
    ['X', 'https://www.x.com/OneTailOneMeal', '<path fill="currentColor" transform="translate(2.6 2.6) scale(.78)" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>'],
    [ar ? 'واتساب' : 'WhatsApp', 'https://wa.me/61413618245', '<path fill="currentColor" d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.1Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.3-.2-.6-.3Z"/>']
  ];
  const T = ar ? { follow: 'تابعنا', min: 'تصغير', open: 'افتح روابط التواصل' } : { follow: 'Follow us', min: 'Collapse', open: 'Open follow links' };
  const icons = L.map(([n, u, p]) => '<a href="' + u + '" target="_blank" rel="noopener" aria-label="' + n + '" title="' + n + '"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' + p + '</svg></a>').join('');
  const b = document.createElement('aside'); b.className = 'sbar'; b.hidden = true; b.setAttribute('aria-label', T.follow);
  b.innerHTML = '<span class="sbar-label">' + T.follow + '</span>' + icons +
    '<button type="button" class="sbar-ctl" aria-label="' + T.min + '" title="' + T.min + '"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  const t = document.createElement('button'); t.type = 'button'; t.className = 'sbar-tab'; t.hidden = true; t.setAttribute('aria-label', T.open); t.title = T.open;
  t.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><g fill="currentColor"><ellipse cx="6" cy="9.5" rx="2.1" ry="2.6"/><ellipse cx="10" cy="5.8" rx="2.1" ry="2.7"/><ellipse cx="14.4" cy="5.8" rx="2.1" ry="2.7"/><ellipse cx="18.3" cy="9.5" rx="2.1" ry="2.6"/><path d="M12.2 11.3c-2.9 0-6.1 4.3-6.1 6.6 0 1.6 1.2 2.4 2.7 2.4 1.4 0 2.2-.8 3.4-.8s2 .8 3.4.8c1.5 0 2.7-.8 2.7-2.4 0-2.3-3.2-6.6-6.1-6.6z"/></g></svg>';
  document.body.append(b, t);
  // The same links inside the phone Menu, so they are always one tap away
  const panel = document.querySelector('.nav-links');
  if (panel) { const m = document.createElement('div'); m.className = 'menu-follow'; m.innerHTML = '<small>' + T.follow + '</small><div>' + icons + '</div>'; panel.appendChild(m); }
  const K = 'spotFollowCollapsed';
  const today = () => new Date().toISOString().slice(0, 10);
  const get = () => { try { return localStorage.getItem(K); } catch (e) { return null; } };
  const put = (v) => { try { v ? localStorage.setItem(K, v) : localStorage.removeItem(K); } catch (e) {} };
  const open = () => { t.hidden = true; b.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('show'))); };
  const tab = () => { b.classList.remove('show'); b.hidden = true; t.hidden = false; };
  b.querySelector('.sbar-ctl').addEventListener('click', () => { put(today()); tab(); t.focus(); });
  t.addEventListener('click', () => { put(null); open(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !b.hidden) { put(today()); tab(); } });
  if (get() === today()) { tab(); return; }
  put(null);
  setTimeout(open, 1500);
})();
