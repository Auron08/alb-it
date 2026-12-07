// „Jelly“-Navigation in Glas-Optik, angepasst aus der React-Komponente „JellyRadio“
// (dort mit motion/react – hier mit einer kleinen eigenen Feder-Physik, ohne Zusatz-Bibliothek).
// Der aktive Punkt schwillt an und schiebt die Nachbarn weich zur Seite.

const SIZES = { sm: [28, 12, 12], md: [36, 13, 16], lg: [44, 14, 20] };

// Feder wie im Original: Steifigkeit k, Masse m, bounce 0..1
const springCfg = (k, m, bounce) => ({ k, m, c: 2 * Math.sqrt(k * m) * (1 - bounce) });

class SpringValue {
  constructor(v) { this.v = v; this.vel = 0; this.target = v; this.cfg = null; this.startAt = 0; }
  jump(v) { this.v = v; this.vel = 0; this.target = v; this.cfg = null; }
  to(target, cfg, delay = 0) { this.target = target; this.cfg = cfg; this.startAt = performance.now() + delay * 1000; }
  get animating() { return !!this.cfg; }
  step(dt, now) {
    if (!this.cfg || now < this.startAt) return !!this.cfg;
    const { k, m, c } = this.cfg;
    const steps = Math.ceil(dt / (1 / 240));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const acc = (-k * (this.v - this.target) - c * this.vel) / m;
      this.vel += acc * h;
      this.v += this.vel * h;
    }
    if (Math.abs(this.v - this.target) < 0.0005 && Math.abs(this.vel) < 0.001) { this.jump(this.target); return false; }
    return true;
  }
}

export function initJellyNav(group, o = {}) {
  o = { size: 'md', gap: 7, radius: 18, swell: 0.2, barge: 6, shrink: 0.05, jelly: 1, bounce: 0.25, stagger: 20, stiffness: 480, ...o };
  const chips = [...group.querySelectorAll('.jelly-radio__chip')];
  if (!chips.length) return null;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [h, font, px] = SIZES[o.size] ?? SIZES.md;
  group.classList.add('jelly-radio');
  group.style.setProperty('--jr-gap', `${o.gap}px`);
  group.style.setProperty('--jr-radius', `${o.radius}px`);
  group.style.setProperty('--jr-h', `${h}px`);
  group.style.setProperty('--jr-font', `${font}px`);
  group.style.setProperty('--jr-px', `${px}px`);

  const mvs = chips.map(() => ({ x: new SpringValue(0), sx: new SpringValue(1), sy: new SpringValue(1) }));
  let widths = [];
  let sel = -1; // -1 = nichts aktiv (oben auf der Seite)
  let raf = 0;
  let last = 0;

  const paint = () => chips.forEach((el, i) => {
    const m = mvs[i];
    el.style.transform = `translateX(${m.x.v}px) scale(${m.sx.v}, ${m.sy.v})`;
  });
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    let busy = false;
    mvs.forEach((m) => { busy = m.x.step(dt, now) | busy; busy = m.sx.step(dt, now) | busy; busy = m.sy.step(dt, now) | busy; });
    paint();
    raf = busy ? requestAnimationFrame(tick) : 0;
  };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  const apply = (i, instant) => {
    const push = i < 0 ? 0 : ((widths[i] ?? 0) * o.swell) / 2 + o.barge;
    chips.forEach((el, j) => {
      const m = mvs[j];
      const on = j === i;
      el.dataset.on = on ? 'true' : 'false';
      if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
      const far = i < 0 ? 0 : Math.abs(j - i);
      const x = i < 0 ? 0 : Math.sign(j - i) * push;
      const s = i < 0 ? 1 : on ? 1 + o.swell : 1 - o.shrink;
      if (instant || reduce) { m.x.jump(x); m.sx.jump(s); m.sy.jump(s); return; }
      const k = o.stiffness * (1 - 0.12 * Math.min(far, 3));
      const inFlight = m.x.animating || m.sx.animating || m.sy.animating;
      const delay = inFlight ? 0 : (far * o.stagger) / 1000;
      const j2 = o.jelly;
      m.x.to(x, springCfg(k, 0.9, o.bounce), delay);
      m.sx.to(s, springCfg(k * (1 + 0.24 * j2), 0.9 - 0.1 * j2, Math.min(0.85, o.bounce + 0.3 * j2)), delay);
      m.sy.to(s, springCfg(k * (1 - 0.14 * j2), 0.9 + 0.05 * j2, o.bounce), delay + 0.05 * j2);
    });
    if (instant || reduce) paint(); else run();
  };

  const measure = () => {
    widths = chips.map((el) => el.offsetWidth);
    const maxW = Math.max(0, ...widths);
    const chipH = chips[0].offsetHeight;
    group.style.setProperty('--jr-pad-x', `${Math.ceil((maxW * o.swell * 1.3) / 2 + o.barge) + 2}px`);
    group.style.setProperty('--jr-pad-y', `${Math.ceil((chipH * o.swell) / 2) + 2}px`);
    apply(sel, true);
  };
  measure();
  new ResizeObserver(measure).observe(group);
  document.fonts?.ready.then(measure);

  return {
    select(i) { if (i === sel) return; sel = i; apply(i, false); },
    get index() { return sel; },
    chips,
  };
}
