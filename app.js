const $ = id => document.getElementById(id);
const body = document.body, film = $('film'), music = $('music'), sound = $('sound'), cover = $('cover');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const names = `${INVITE.groom} و${INVITE.bride}`;

document.title = `دعوة زفاف ${names}`;
document.querySelector('meta[name=description]').content = `دعوة زفاف ${names}، ${INVITE.dateText}، ${INVITE.venue}، ${INVITE.hall}`;
document.querySelectorAll('[data-k]').forEach(e => { e.textContent = INVITE[e.dataset.k]; });
document.querySelectorAll('[data-alt=names]').forEach(e => { e.alt = names; });
$('map').href = INVITE.mapUrl;

/* همزة واضحة: حرف «أ» بأول الكلمة بالعناوين بينكتب بخط همزته صريحة */
document.querySelectorAll('h2, .pair span, .venue, .bless').forEach(e => [...e.childNodes].forEach(n => {
  if (n.nodeType !== 3 || !n.data.includes('أ')) return;
  n.replaceWith(...n.data.split(/((?<![\u0620-\u064a])أ)/).filter(Boolean).map(t => t === 'أ' ? Object.assign(document.createElement('span'), { className: 'hz', textContent: t }) : t));
}));

/* ── فتح الدعوة ── */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
let started = false, ended = false;
function finish() {
  if (ended) return;
  ended = true;
  body.classList.add('open'); body.classList.remove('sealed');
  cover.classList.add('gone');
  setTimeout(() => cover.remove(), calm ? 0 : 1600);
}
function setSound(on) {
  sound.setAttribute('aria-pressed', on);
  sound.setAttribute('aria-label', on ? 'إيقاف الموسيقا' : 'تشغيل الموسيقا');
}
$('open').addEventListener('click', () => {
  if (started) return;
  started = true;
  music.volume = .75;
  music.play().then(() => setSound(true), () => setSound(false));
  sound.hidden = false;
  if (calm) { finish(); return; }
  film.play().then(() => body.classList.add('playing'), finish);
  setTimeout(finish, 9000);               // إذا النت بطيء، الدعوة بتفتح بكل الأحوال
});
film.addEventListener('ended', finish);
film.addEventListener('error', () => { if (started) finish(); });
addEventListener('load', () => { music.preload = 'auto'; });

sound.addEventListener('click', () => {
  if (music.paused) music.play().then(() => setSound(true), () => {}); else { music.pause(); setSound(false); }
});
let resume = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resume = !music.paused; music.pause(); }
  else if (resume) music.play().catch(() => setSound(false));
});

/* ── العد التنازلي: كل رقم بيدور لحاله ── */
const target = new Date(INVITE.dateISO).getTime(), num = n => String(n).padStart(2, '0').replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]);
function roll(box, text) {
  while (box.children.length > text.length) box.lastChild.remove();
  while (box.children.length < text.length) box.append(document.createElement('i'));
  [...text].forEach((c, i) => {
    const e = box.children[i];
    if (e.textContent === c) return;
    const first = !e.textContent; e.textContent = c;
    if (!first && !calm) e.animate([{ transform: 'translateY(70%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,.8,.24,1)' });
  });
}
function tick() {
  const t = Math.floor((target - Date.now()) / 1000);
  if (t <= 0) {
    const p = document.createElement('p'); p.className = 'dua'; p.textContent = 'الحمد لله الذي بنعمته تتم الصالحات';
    $('clock').replaceChildren(p); clearInterval(timer); return;
  }
  roll($('d'), num(Math.floor(t / 86400))); roll($('h'), num(Math.floor(t / 3600) % 24));
  roll($('m'), num(Math.floor(t / 60) % 60)); roll($('s'), num(t % 60));
}
const timer = setInterval(tick, 1000); tick();

/* ── ظهور الأقسام ── */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .18 });
document.querySelectorAll('.reveal').forEach(e => seen.observe(e));

/* ── بتلات وغبار دهب، بيشتغلوا بس وقت القسم ظاهر ── */
const sprite = Object.assign(new Image(), { src: 'assets/v2/petals.webp' });
function petals(cv) {
  const g = cv.getContext('2d'), nP = +cv.dataset.petals, nD = +cv.dataset.dust, R = Math.random; let w, h, k, on = false, last = 0;
  const size = () => { k = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * k; cv.height = h * k; };
  const P = Array.from({ length: nP }, (_, i) => ({ x: R(), y: R() * 1.2 - .2, s: .045 + R() * .035, v: .045 + R() * .04, a: R() * 6.3, w: (R() - .5) * 1.1, f: R() * 6.3, c: i % 8 }));
  const D = Array.from({ length: nD }, () => ({ x: R(), y: R(), r: .5 + R() * 1.3, v: .006 + R() * .014, f: R() * 6.3 }));
  function draw(now) {
    if (!on) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0), t = now / 1000; last = now;
    if (cv.clientWidth !== w || cv.clientHeight !== h) size();
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
    for (const d of D) {
      d.y -= d.v * dt; if (d.y < 0) { d.y = 1; d.x = R(); }
      g.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * .9 + d.f)); g.fillStyle = '#e9b95c';
      g.beginPath(); g.arc((d.x + .02 * Math.sin(t * .5 + d.f)) * w, d.y * h, d.r, 0, 6.3); g.fill();
    }
    if (sprite.complete && sprite.naturalWidth) for (const p of P) {
      p.y += p.v * dt; p.a += p.w * dt; if (p.y > 1.08) { p.y = -.1; p.x = R(); }
      const s = p.s * w, x = (p.x + .06 * Math.sin(t * .7 + p.f)) * w;
      g.save(); g.globalAlpha = Math.max(0, Math.min(1, (1.05 - p.y) * 6, (p.y + .1) * 8)); g.translate(x, p.y * h); g.rotate(p.a);
      g.scale(1, .45 + .55 * Math.abs(Math.cos(t * .8 + p.f))); g.drawImage(sprite, p.c * 128, 0, 128, 128, -s / 2, -s / 2, s, s); g.restore();
    }
    requestAnimationFrame(draw);
  }
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !on) { on = true; size(); last = performance.now(); requestAnimationFrame(draw); } on = v; }).observe(cv);
}
if (!calm) document.querySelectorAll('canvas.petals').forEach(petals);
