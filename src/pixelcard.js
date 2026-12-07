// PixelCard – Pixel-Effekt beim Überfahren einer Karte (ohne React).
// Props wie bei der React-Komponente: colors, glowColor, shape ('square' | 'circle'), origin ('center' | 'pointer'),
// gap, pixelSize, speed, revealDuration, spotlight, glow, opacity, fade, trigger ('hover' | 'always'),
// radius, clickPulse, intro, theme

const parseHex = (hex) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.replace(/./g, (c) => c + c) : h;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
};

export function initPixelCard(el, o = {}) {
  const p = {
    colors: ['#8f1838'], glowColor: '#cbd5e1', shape: 'square', origin: 'center', gap: 5, pixelSize: 1.6,
    speed: 35, revealDuration: 600, spotlight: 0.5, glow: 0.5, opacity: 0.35, fade: 0.7, trigger: 'hover',
    radius: 24, clickPulse: true, intro: true, theme: 'dark', reduced: false, ...o,
  };
  if (p.reduced) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-card__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  el.classList.add('pixel-card');
  el.style.setProperty('--pc-radius', `${p.radius}px`);
  el.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const glowRgb = parseHex(p.glowColor);
  let w = 0, h = 0, dpr = 1, pixels = [], maxDist = 1;
  let reveal = 0, target = 0, raf = 0, last = 0;
  const mouse = { x: -1e4, y: -1e4, k: 0, in: false };
  const pulses = [];

  function build() {
    const r = el.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ox = w / 2, oy = h / 2;
    pixels = [];
    maxDist = Math.hypot(ox, oy) || 1;
    for (let x = p.gap / 2; x < w; x += p.gap) {
      for (let y = p.gap / 2; y < h; y += p.gap) {
        const d = Math.hypot(x - ox, y - oy);
        pixels.push({
          x, y, d,
          c: p.colors[(Math.random() * p.colors.length) | 0],
          max: p.pixelSize * (0.55 + Math.random() * 0.45),
          ph: Math.random() * Math.PI * 2,
          sp: (0.4 + Math.random()) * p.speed * 0.004,
        });
      }
    }
  }

  function draw(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (reveal <= 0.001) return;
    // Front der Enthüllung: wandert vom Mittelpunkt nach außen
    const front = reveal * maxDist * 1.15;
    const soft = maxDist * 0.18;
    const spotR = Math.max(w, h) * 0.45;

    // dezenter Lichtschein am Mauszeiger
    if (p.glow > 0 && mouse.k > 0.01) {
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, spotR);
      g.addColorStop(0, `rgba(${glowRgb},${0.10 * p.glow * mouse.k * reveal})`);
      g.addColorStop(1, `rgba(${glowRgb},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }

    let fill = '';
    for (const px of pixels) {
      const local = Math.min(1, Math.max(0, (front - px.d) / soft));
      if (local <= 0) continue;
      let s = px.max * (0.55 + 0.45 * Math.sin(t * px.sp + px.ph));
      let a = p.opacity * local;
      if (mouse.k > 0.01 && p.spotlight > 0) {
        const near = Math.max(0, 1 - Math.hypot(px.x - mouse.x, px.y - mouse.y) / spotR);
        s *= 1 + p.spotlight * near * 1.2 * mouse.k;
        a *= 1 + p.spotlight * near * 1.6 * mouse.k;
      }
      for (const pu of pulses) {
        const ring = Math.abs(Math.hypot(px.x - pu.x, px.y - pu.y) - pu.r);
        if (ring < 18) { const k = (1 - ring / 18) * pu.k; s *= 1 + k * 1.4; a *= 1 + k * 2; }
      }
      s *= local;
      if (s < 0.15) continue;
      if (fill !== px.c) { fill = px.c; ctx.fillStyle = fill; }
      ctx.globalAlpha = Math.min(1, a);
      if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(px.x, px.y, s / 2, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(px.x - s / 2, px.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    const inRate = 1000 / p.revealDuration;              // ganze Fläche in revealDuration ms
    const outRate = inRate * (0.4 + p.fade);              // fade: wie schnell es wieder verschwindet
    reveal += (target > reveal ? 1 : -1) * dt * (target > reveal ? inRate : outRate);
    reveal = Math.min(1, Math.max(0, reveal));
    mouse.k += ((mouse.in ? 1 : 0) - mouse.k) * (1 - Math.exp(-dt * 8));
    for (let i = pulses.length - 1; i >= 0; i--) {
      const pu = pulses[i]; pu.r += dt * 420; pu.k = Math.max(0, 1 - pu.r / (maxDist * 1.6));
      if (pu.k <= 0) pulses.splice(i, 1);
    }
    draw(now);
    if (reveal > 0 || target > 0 || pulses.length) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  const local = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  if (p.trigger === 'always') target = 1;
  el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; mouse.in = true; [mouse.x, mouse.y] = local(e); target = 1; wake(); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; [mouse.x, mouse.y] = local(e); });
  el.addEventListener('pointerleave', () => { mouse.in = false; if (p.trigger === 'hover') target = 0; wake(); });
  el.addEventListener('focusin', () => { target = 1; wake(); });
  el.addEventListener('focusout', () => { if (p.trigger === 'hover') target = 0; wake(); });
  if (p.clickPulse) {
    el.addEventListener('pointerdown', (e) => {
      const [x, y] = local(e);
      pulses.push({ x, y, r: 0, k: 1 });
      if (e.pointerType !== 'mouse') { target = 1; setTimeout(() => { if (!mouse.in && p.trigger === 'hover') { target = 0; wake(); } }, 900); }
      wake();
    });
  }

  new ResizeObserver(() => { build(); draw(performance.now()); }).observe(el);
  build();

  // Intro: einmal kurz aufleuchten, wenn die Karte ins Bild kommt
  if (p.intro) {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      target = 1; wake();
      setTimeout(() => { if (!mouse.in && p.trigger === 'hover') { target = 0; wake(); } }, p.revealDuration + 250);
    }, { threshold: 0.45 });
    io.observe(el);
  }
  return { show: () => { target = 1; wake(); }, hide: () => { target = 0; wake(); } };
}
