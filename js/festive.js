/* Festive (New Year) layer — active only when <html> has .is-festive (Dec 1 – Jan 15, or ?festive=1).
   - greeting year (Dec → next year, Jan → this year)
   - New Year deal: price list shows the deal price (regular one struck through); clicking an ornament
     fills the contact form ("Novogodišnja akcija" + the treatment) and scrolls to it
   - falling snow on a canvas inside the sticky film stage (only over the film, never over the panels):
     real six-armed crystal snowflakes (each one different, slowly turning), soft distant snow,
     out-of-focus foreground flakes and a few champagne-gold glints. The layer drifts with the scroll,
     fades where the film is darkened, pauses off screen / in a hidden tab; reduced motion → no motion. */
(function () {
  'use strict';
  const d = document, html = d.documentElement, W = window;
  if (!html.classList.contains('is-festive')) return;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];

  // ---------- greeting year ----------
  const now = new Date();
  const year = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
  $$('[data-festive-year]').forEach((el) => { el.textContent = String(year); });

  // ---------- price list: deal prices ----------
  $$('.pr[data-deal-price]').forEach((li) => {
    const v = $('.pr__v', li); if (!v || li.dataset.dealDone) return;
    li.dataset.dealDone = '1';
    const was = v.textContent.trim(), only = li.hasAttribute('data-deal-only'); // deal-only = a package with no regular price
    v.innerHTML = '';
    const b = d.createElement('b'); b.className = 'pr__deal'; b.textContent = li.dataset.dealPrice;
    if (!only) { const s = d.createElement('s'); s.className = 'pr__was'; s.textContent = was; v.append(s, ' '); }
    v.append(b);
    const tag = d.createElement('span'); tag.className = 'pr__b pr__b--deal'; tag.textContent = only ? 'Paket' : 'Akcija';
    $('.pr__n', li).after(tag);
  });

  // ---------- ornaments → contact form ----------
  const form = $('#form'), select = $('#trt'), msg = $('#msg');
  const DEAL = 'Novogodišnja akcija';
  if (select && ![...select.options].some((o) => o.text === DEAL)) {
    const opt = d.createElement('option'); opt.text = DEAL;
    select.insertBefore(opt, select.options[1] || null);
  }
  $$('.orn').forEach((orn) => {
    $('.orn__ball', orn).addEventListener('click', () => {
      if (select) select.value = DEAL;
      if (msg) { msg.value = `${DEAL}: ${orn.dataset.deal}` + (orn.dataset.price ? ` — ${orn.dataset.price} RSD` : ''); msg.dispatchEvent(new Event('input')); }
      const target = $('#kontakt [data-panel]') || $('#kontakt');
      if (W.__lenis) W.__lenis.scrollTo(target, { offset: -84, duration: 1.6 });
      else if (target) target.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => { const f = form && form.elements.ime; if (f && !f.value) f.focus({ preventScroll: true }); }, 1700);
    });
  });

  // ---------- snow ----------
  const canvas = $('#festiveSnow');
  if (!canvas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  const dimEl = $('#filmDim');
  const small = matchMedia('(max-width: 760px)').matches;
  const DPR = Math.min(W.devicePixelRatio || 1, small ? 1.5 : 2);

  const sprite = (size, draw) => { const c = d.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; };
  const softDot = (core, edge) => sprite(64, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, core); r.addColorStop(.4, core.replace(/[\d.]+\)$/, '.75)')); r.addColorStop(1, edge);
    g.fillStyle = r; g.fillRect(0, 0, s, s);
  });
  const SOFT = softDot('rgba(255,251,246,1)', 'rgba(255,250,244,0)');
  const GLINT = softDot('rgba(255,240,205,1)', 'rgba(232,192,120,0)');

  // six-armed crystal: main arm + mirrored side branches + tip fork; every variant is different
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const crystal = () => sprite(128, (g, s) => {
    const R = s * .43, branches = [], nb = 2 + Math.floor(rnd() * 2);
    for (let i = 0; i < nb; i++) branches.push({ at: .28 + i * (.5 / nb) + rnd() * .08, len: .16 + rnd() * .2 * (1 - i * .18) });
    const fork = .1 + rnd() * .08, heavy = rnd() < .4;
    g.translate(s / 2, s / 2);
    g.strokeStyle = 'rgba(255,255,255,.96)'; g.lineCap = 'round'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(255,255,255,.85)'; g.shadowBlur = s * .045;
    for (let k = 0; k < 6; k++) {
      g.save(); g.rotate(k * Math.PI / 3);
      g.lineWidth = s * (heavy ? .042 : .032);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.stroke();
      g.lineWidth = s * (heavy ? .03 : .022);
      for (const b of branches) {
        const y = -b.at * R, L = b.len * R;
        g.beginPath(); g.moveTo(0, y); g.lineTo(-L * .866, y - L * .5); g.moveTo(0, y); g.lineTo(L * .866, y - L * .5); g.stroke();
      }
      const ty = -R * (1 - fork);
      g.beginPath(); g.moveTo(0, ty); g.lineTo(-R * fork * .75, -R * .99); g.moveTo(0, ty); g.lineTo(R * fork * .75, -R * .99); g.stroke();
      g.restore();
    }
    g.lineWidth = s * .03; g.beginPath();
    for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, r = s * .07; k ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.stroke();
  });
  const CRYSTALS = Array.from({ length: 6 }, crystal);
  const LIGHTS = ['rgba(255,206,140,1)', 'rgba(255,170,100,1)', 'rgba(220,70,80,1)', 'rgba(255,236,210,1)'].map((col) => sprite(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, col); r.addColorStop(.62, col.replace(/1\)$/, '.75)')); r.addColorStop(.82, col.replace(/1\)$/, '.35)')); r.addColorStop(1, col.replace(/1\)$/, '0)'));
    g.fillStyle = r; g.fillRect(0, 0, s, s);
  }));
  let lights = [];

  let w = 0, h = 0, parts = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  const spawn = (p, top) => {
    const z = Math.pow(Math.random(), 1.2); // depth 0 (far) … 1 (near)
    const roll = Math.random();
    p.kind = roll < (small ? .3 : .34) ? 'crystal' : roll < .42 ? 'glint' : 'soft';
    p.z = z;
    if (p.kind === 'crystal') { p.size = (small ? rand(9, 22) : rand(11, 30)) * (.6 + z * .7) * DPR; p.img = CRYSTALS[(Math.random() * CRYSTALS.length) | 0]; p.a = .55 + z * .4; }
    else if (p.kind === 'glint') { p.size = rand(3.5, 7) * DPR; p.a = rand(.6, 1); }
    else { p.bokeh = z > .9; p.size = (p.bokeh ? rand(16, 30) : 2.4 + z * 6) * DPR; p.a = p.bokeh ? rand(.12, .24) : .3 + z * .45; }
    p.x = rand(0, w); p.y = top ? rand(-h * .12, -p.size) : rand(0, h);
    p.vy = (p.kind === 'crystal' ? .28 + z * .55 : .2 + z * .7) * DPR;
    p.sway = rand(.2, .7) * (.4 + z) * DPR; p.freq = rand(.0005, .0013); p.ph = rand(0, 6.28);
    p.rot = rand(0, 6.28); p.spin = rand(-.006, .006); p.tw = rand(.0015, .004);
    return p;
  };
  const size = () => {
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return;
    w = Math.round(cw * DPR); h = Math.round(ch * DPR);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const n = Math.round(Math.max(80, Math.min(small ? 160 : 300, (cw * ch) / (small ? 2500 : 4800))));
    const nl = small ? 7 : 12;
    if (lights.length !== nl) lights = Array.from({ length: nl }, () => ({ x: rand(0, w), y: rand(0, h), r: rand(small ? 30 : 50, small ? 90 : 150) * DPR, img: LIGHTS[(Math.random() * LIGHTS.length) | 0], a: rand(.05, .13), vy: rand(-.04, .04) * DPR, ph: rand(0, 6.28) }));
    while (parts.length < n) parts.push(spawn({}, false));
    parts.length = n;
  };
  size(); addEventListener('resize', size);

  let lastY = W.scrollY, visible = true, raf = 0, t0 = performance.now();
  if ('IntersectionObserver' in W) new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick(); }).observe(canvas);
  d.addEventListener('visibilitychange', () => kick());

  function frame(t) {
    raf = 0;
    if (!visible || d.hidden) return;
    const dt = Math.min(t - t0, 50) / 16.7; t0 = t;
    let dy = (W.scrollY - lastY) * DPR; lastY = W.scrollY;
    if (Math.abs(dy) > 260 * DPR) dy = 0; // anchor jumps: no teleporting flakes
    const dim = dimEl ? +dimEl.style.opacity || 0 : 0;
    canvas.style.opacity = String(Math.max(.6, Math.min(1, 1.12 - dim * .9)));

    ctx.clearRect(0, 0, w, h);
    for (const L of lights) { // drift very slowly, barely move with the scroll (far away)
      L.y += L.vy * dt - dy * .04;
      if (L.y < -L.r) L.y = h + L.r; else if (L.y > h + L.r) L.y = -L.r;
      ctx.globalAlpha = L.a * (.8 + .2 * Math.sin(t * .0005 + L.ph));
      ctx.drawImage(L.img, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2);
    }
    for (const p of parts) {
      p.y += p.vy * dt - dy * (.12 + p.z * .55);
      p.x += Math.sin(t * p.freq + p.ph) * p.sway * .35 * dt;
      p.rot += p.spin * dt;
      if (p.y > h + p.size) spawn(p, true);
      else if (p.y < -h * .2) { spawn(p, false); p.y = h + rand(2, h * .1); }
      if (p.x < -40) p.x = w + 20; else if (p.x > w + 40) p.x = -20;

      let a = p.a;
      if (p.kind === 'glint') a *= .45 + .55 * Math.sin(t * p.tw + p.ph);
      if (a <= .02) continue;
      ctx.globalAlpha = a;
      const s = p.size;
      if (p.kind === 'crystal') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.drawImage(p.img, -s / 2, -s / 2, s, s); ctx.restore();
      } else ctx.drawImage(p.kind === 'glint' ? GLINT : SOFT, p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    kick();
  }
  function kick() { if (!raf && visible && !d.hidden) { t0 = performance.now(); raf = requestAnimationFrame(frame); } }
  kick();
})();
