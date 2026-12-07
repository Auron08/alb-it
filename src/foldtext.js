// FoldText – Vanilla-Port der React-Bits-Komponente (gsap + ScrollTrigger).
// Aufruf: initFoldText(element, { text, foldStyle, splitBy, hinge, trigger, ... })
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HINGES = {
  top: { origin: '50% 0%', axis: 'rotateX', sign: -1 },
  bottom: { origin: '50% 100%', axis: 'rotateX', sign: 1 },
  left: { origin: '0% 50%', axis: 'rotateY', sign: 1 },
  right: { origin: '100% 50%', axis: 'rotateY', sign: -1 },
};
const SLATS = {
  rotateX: { origins: ['50% 25%', '50% 75%'], clips: ['inset(-40% -20% 50% -20%)', 'inset(50% -20% -40% -20%)'] },
  rotateY: { origins: ['25% 50%', '75% 50%'], clips: ['inset(-40% 50% -40% -20%)', 'inset(-40% -20% -40% 50%)'] },
};
const FOLD_STYLES = ['paper', 'blinds', 'flip'];
const SLAT_DELAY = 0.24;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function initFoldText(host, o = {}) {
  const p = {
    text: 'Design unfolds', splitBy: 'char', hinge: 'top', foldStyle: 'paper', duration: 0.65, stagger: 0.045,
    staggerFrom: 'start', foldAngle: 92, ease: 'power3.out', perspective: 700, creaseShading: 0.55,
    trigger: 'mount', loopDelay: 1.4, hoverRefold: false, refoldRadius: 140, refoldAngle: 45,
    fontSize: 80, fontWeight: 800, color: 'currentColor', ...o,
  };
  const hinge = HINGES[p.hinge] ? p.hinge : 'top';
  const hc = HINGES[hinge];
  const style = FOLD_STYLES.includes(p.foldStyle) ? p.foldStyle : 'paper';
  const startsFolded = p.trigger !== 'hover';

  // ── Aufbau ──
  const root = document.createElement('span');
  root.className = 'fold-text';
  root.style.setProperty('--fold-text-font-size', typeof p.fontSize === 'number' ? `${p.fontSize}px` : p.fontSize);
  root.style.setProperty('--fold-text-font-weight', p.fontWeight);
  root.style.setProperty('--fold-text-color', p.color);
  root.style.setProperty('--fold-perspective', `${Math.max(120, p.perspective)}px`);
  const sr = document.createElement('span'); sr.className = 'fold-text-sr-only'; sr.textContent = p.text;
  const visual = document.createElement('span'); visual.className = 'fold-text-visual'; visual.setAttribute('aria-hidden', 'true');

  const piece = (content, isLine = false) => {
    const seg = document.createElement('span'); seg.className = 'fold-text-segment';
    if (isLine) seg.dataset.foldSplit = 'line';
    const el = document.createElement('span'); el.className = 'fold-text-piece';
    el.dataset.foldHinge = hinge; el.dataset.foldStyle = style;
    if (startsFolded) el.style.opacity = '0';
    if (style === 'blinds') {
      for (const b of [false, true]) {
        const s = document.createElement('span'); s.className = 'fold-text-slat'; s.dataset.foldText = content; s.textContent = content;
        if (b) s.dataset.foldSlat = 'b';
        el.appendChild(s);
      }
    } else { el.dataset.foldText = content; el.textContent = content; }
    seg.appendChild(el);
    return seg;
  };

  if (p.splitBy === 'line') p.text.split('\n').forEach((l) => visual.appendChild(piece(l || ' ', true)));
  else {
    p.text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        part.split('\n').forEach((sp, i) => { if (i > 0) visual.appendChild(document.createElement('br')); if (sp) visual.appendChild(document.createTextNode(sp)); });
        return;
      }
      if (p.splitBy === 'word') { visual.appendChild(piece(part)); return; }
      const word = document.createElement('span'); word.className = 'fold-text-word';
      Array.from(part).forEach((ch) => word.appendChild(piece(ch)));
      visual.appendChild(word);
    });
  }
  root.append(sr, visual);
  host.replaceChildren(root);

  // ── Animation ──
  const elements = [...root.querySelectorAll('.fold-text-piece')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { axis, sign, origin } = hc;
  const slats = SLATS[axis];
  const unfoldEase = gsap.parseEase(reduce ? 'power1.out' : p.ease) || gsap.parseEase('power3.out');
  const foldEase = gsap.parseEase(reduce ? 'power1.in' : 'power2.in');
  const angle = reduce ? 0 : style === 'flip' ? 180 : clamp(p.foldAngle, 0, 180);
  const crease = reduce ? 0 : clamp(p.creaseShading, 0, 1);
  const refold = p.hoverRefold && !reduce ? clamp(p.refoldAngle, 0, 180) : 0;
  const lift = style === 'flip' && !reduce ? 0.45 : 0;
  const dur = reduce ? Math.min(p.duration, 0.22) : p.duration;
  const staggerVars = { each: reduce ? Math.min(p.stagger, 0.02) : Math.max(0, p.stagger), from: p.staggerFrom };
  const radius = Math.max(1, p.refoldRadius);

  const pieces = elements.map((el) => {
    const parts = style === 'blinds' ? [...el.children] : [el];
    if (style === 'blinds') {
      el.style.opacity = '1';
      parts.forEach((part, i) => { part.style.transformOrigin = slats.origins[i]; if (i > 0) part.style.clipPath = slats.clips[i]; });
    } else {
      el.style.transformOrigin = style === 'flip' ? '50% 50%' : origin;
      el.style.backfaceVisibility = style === 'flip' ? 'visible' : '';
    }
    return { el, parts, t: startsFolded ? 0 : 1, f: 0, r: 0, aim: 0 };
  });
  const shade = (pr, tilt) => String(crease * clamp(1 - pr + tilt / 90, 0, 1));

  const render = () => pieces.forEach((pc) => {
    const tilt = pc.r * refold;
    if (style === 'blinds') {
      let resting = tilt < 0.05;
      pc.parts.forEach((part, i) => {
        const off = i * SLAT_DELAY;
        const open = unfoldEase(clamp((pc.t - off) / (1 - SLAT_DELAY), 0, 1));
        const close = foldEase(clamp((pc.f - off) / (1 - SLAT_DELAY), 0, 1));
        const pr = open * (1 - close);
        if (Math.abs(1 - pr) > 0.002) resting = false;
        part.style.transform = `${axis}(${sign * ((1 - pr) * angle + tilt)}deg)`;
        part.style.opacity = String(clamp(pr, 0, 1));
        part.style.setProperty('--fold-crease', shade(pr, tilt));
      });
      pc.parts[0].style.clipPath = resting ? 'none' : slats.clips[0];
      pc.parts[1].style.visibility = resting ? 'hidden' : 'visible';
      return;
    }
    const pr = unfoldEase(pc.t) * (1 - foldEase(pc.f));
    const rise = lift * Math.sin(Math.PI * clamp(pr, 0, 1));
    const turn = `${axis}(${sign * ((1 - pr) * angle + tilt)}deg)`;
    pc.el.style.transform = rise > 0.001 ? `translateZ(${rise}em) ${turn}` : turn;
    pc.el.style.opacity = String(clamp(pr, 0, 1));
    pc.el.style.setProperty('--fold-crease', shade(pr, tilt));
  });

  let tl = null;
  const play = (loop) => {
    tl?.kill();
    tl = gsap.timeline({ onUpdate: render, ...(loop ? { repeat: -1, repeatDelay: 0.35 } : {}) });
    tl.fromTo(pieces, { t: 0, f: 0 }, { t: 1, duration: dur, ease: 'none', stagger: staggerVars });
    if (loop) tl.to(pieces, { f: 1, duration: dur * 0.75, ease: 'none', stagger: staggerVars }, `+=${Math.max(0, p.loopDelay)}`);
    render();
  };
  if (p.trigger === 'hover') { render(); root.addEventListener('mouseenter', () => play(false)); }
  else if (p.trigger === 'scroll') { render(); ScrollTrigger.create({ trigger: root, start: 'top 82%', once: true, onEnter: () => play(false) }); }
  else play(p.trigger === 'loop');

  // ── Hover-Refold: Buchstaben in Mausnähe klappen leicht weg ──
  if (refold) {
    let pointer = null, centers = null, measured = null, relaxing = false;
    const measure = (box) => {
      centers = pieces.map((pc) => { const r = pc.el.parentElement.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }; });
      measured = { w: box.width, h: box.height };
    };
    const relax = (time, dt) => {
      const step = Math.min(dt, 64) / 1000; let moving = false;
      pieces.forEach((pc) => {
        const rate = pc.aim > pc.r ? 14 : 6;
        pc.r += (pc.aim - pc.r) * (1 - Math.exp(-rate * step));
        if (Math.abs(pc.aim - pc.r) > 0.001) moving = true; else pc.r = pc.aim;
      });
      render();
      if (!moving) { gsap.ticker.remove(relax); relaxing = false; }
    };
    const aim = () => {
      const box = root.getBoundingClientRect();
      const near = pointer && pointer.x > box.left - radius && pointer.x < box.right + radius && pointer.y > box.top - radius && pointer.y < box.bottom + radius;
      if (near && (!centers || Math.abs(box.width - measured.w) + Math.abs(box.height - measured.h) > 1)) measure(box);
      let changed = false;
      pieces.forEach((pc, i) => {
        let v = 0;
        if (near) { const c = centers[i]; const d = Math.hypot(box.left + c.x - pointer.x, box.top + c.y - pointer.y) / radius; if (d < 1) v = 1 - d * d * (3 - 2 * d); }
        if (v !== pc.aim) changed = true; pc.aim = v;
      });
      if (changed && !relaxing) { relaxing = true; gsap.ticker.add(relax); }
    };
    window.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; pointer = { x: e.clientX, y: e.clientY }; aim(); }, { passive: true });
    window.addEventListener('scroll', () => { if (pointer) { centers = null; aim(); } }, { passive: true, capture: true });
    document.documentElement.addEventListener('pointerleave', () => { pointer = null; aim(); });
  }
}
