import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initAnfrage } from './anfrage.js';
import { initShinyText } from './shiny.js';

gsap.registerPlugin(ScrollTrigger);
const root = document.documentElement;
root.classList.add('js');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) root.classList.add('reduced');
const mm = gsap.matchMedia();

document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// Weiches Scrollen
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.querySelectorAll('a[href^="#"]:not([data-anfrage])').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(el, { offset: -20, duration: 1.4 }) : el.scrollIntoView({ behavior: 'smooth' });
  });
});

initAnfrage({ lenis });

// Navigation: beim Runterscrollen ausblenden, beim Hochscrollen zeigen
const nav = document.querySelector('.nav');
let lastY = 0;
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    nav.classList.toggle('is-hidden', y > 300 && y > lastY && !document.querySelector('.wizard[open]'));
    lastY = y;
  },
});
const links = [...document.querySelectorAll('.nav__pill a')];
links.forEach((a) => {
  const sec = document.querySelector(a.getAttribute('href'));
  if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => a.classList.toggle('is-active', s.isActive) });
});

// ───── Hero: Glanz über der Überschrift ─────
document.querySelectorAll('.hero__title .shine').forEach((el) => initShinyText(el, {
  color: '#ffffff', shineColor: '#8f1838', speed: 3.4, shineWidth: 18, softness: 0, trigger: 'loop',
  delay: 0.4, angle: 116, bands: 1, glow: 0, direction: 'right', easing: 'smooth', yoyo: false,
  followPointer: true, pauseOnHover: false, disabled: false,
}));

// ───── Hero: flüssiger Hintergrund in den Markenfarben ─────
const liquidBox = document.querySelector('.hero__liquid');
if (liquidBox) {
  import('./liquid.js').then(({ initLiquidEther }) => {
    initLiquidEther(liquidBox, {
      colors: ['#8F1838', '#D8D8D8'], // Bordeaux, bei schneller Bewegung Silber
      mouseForce: 20, cursorSize: 100, persistence: 0.75, autoDemo: true, autoSpeed: 0.5,
      autoIntensity: 2.2, intensity: 1.6, viscosity: 0, resolution: window.innerWidth < 760 ? 0.35 : 0.5,
      clickBurst: true, bounceEdges: false, intro: true, lightMode: false,
    });
    liquidBox.classList.add('is-ready');
  }).catch(() => {});
}

// ───── Hero: 3D-Logo nachladen (Text steht sofort) ─────
const heroCanvas = document.querySelector('.hero__canvas');
let scene = null;
const startScene = () => import('./scene.js').then((m) => m.initScene(heroCanvas, { reduced })).then((s) => { scene = s; }).catch(() => {});
('requestIdleCallback' in window) ? requestIdleCallback(startScene, { timeout: 900 }) : setTimeout(startScene, 300);

if (!reduced) {
  // Einstieg
  gsap.from('.hero__title .line', { yPercent: 110, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, delay: 0.1 });
  gsap.from('.hero .label, .hero__lead, .hero__actions', { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.45 });
  gsap.from('.floater', { opacity: 0, scale: 0.85, y: 40, duration: 1.6, ease: 'expo.out', stagger: 0.08, delay: 0.6 });

  // Scroll durch den Hero
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => scene?.setProgress(s.progress) } })
    .to('.hero__copy', { yPercent: -30, opacity: 0, ease: 'none' }, 0)
    .to('.hero__liquid', { opacity: 0.35, ease: 'none' }, 0);

  // schwebende Karten: Tiefe beim Scrollen + Maus
  document.querySelectorAll('.floater').forEach((f) => {
    const d = parseFloat(f.dataset.depth || 1);
    gsap.to(f, { y: -260 * d, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to(f.firstElementChild, { y: -14, duration: 2.5 + d, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  const qx = [...document.querySelectorAll('.floater .mini')].map((el) => ({ el, d: parseFloat(el.parentElement.dataset.depth || 1), x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }) }));
  window.addEventListener('pointermove', (e) => {
    const nx = e.clientX / window.innerWidth - 0.5;
    qx.forEach((q) => q.x(nx * -30 * q.d));
  }, { passive: true });

  // ───── Statement: Wort für Wort ─────
  const st = document.querySelector('[data-reveal-words]');
  st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  gsap.to(st.querySelectorAll('.w'), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true } });

  // ───── Geräte fahren zusammen ─────
  gsap.timeline({ scrollTrigger: { trigger: '.devices__stage', start: 'top 95%', end: 'center 55%', scrub: 1 } })
    .from('.dev--laptop', { scale: 0.86, y: 80, rotateX: 18, transformPerspective: 1400, ease: 'none' }, 0)
    .from('.dev--tablet', { xPercent: 60, y: 120, rotate: 6, opacity: 0, ease: 'none' }, 0)
    .from('.dev--phone', { xPercent: -80, y: 160, rotate: -8, opacity: 0, ease: 'none' }, 0.05);

  // ───── Ablauf ─────
  document.querySelectorAll('.step').forEach((s) => {
    ScrollTrigger.create({ trigger: s, start: 'top 70%', onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') });
  });
  gsap.to('.process__bar span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.process__list', start: 'top 60%', end: 'bottom 60%', scrub: true } });

  // ───── Sanftes Einblenden (sparsam) ─────
  gsap.utils.toArray('.section-head, .devices__head, .work__head, .about__copy, .about__photo, .contact__inner').forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  ScrollTrigger.batch('.tile, .plan, .faq details', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }),
  });

  // Footer-Wort taucht auf
  gsap.from('.footer__word', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

}

// ───── Konzepte: frei scrollbar (Wischen, Trackpad, Pfeile, Ziehen mit der Maus) ─────
{
  const track = document.querySelector('.work__track');
  const bar = document.querySelector('.work__progress span');
  const cases = () => [...track.querySelectorAll('.case')];
  const go = (dir) => {
    const x = track.scrollLeft;
    const pad = parseFloat(getComputedStyle(track).paddingLeft);
    const pos = cases().map((c) => c.offsetLeft - pad);
    const target = dir > 0 ? pos.find((p) => p > x + 8) : [...pos].reverse().find((p) => p < x - 8);
    track.scrollTo({ left: target ?? (dir > 0 ? track.scrollWidth : 0), behavior: reduced ? 'auto' : 'smooth' });
  };
  document.querySelectorAll('.work__nav .arrow').forEach((b) => b.addEventListener('click', () => go(+b.dataset.dir)));
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? track.scrollLeft / max : 0;
    bar.style.transform = `scaleX(${0.12 + p * 0.88})`;
    const [prev, next] = document.querySelectorAll('.work__nav .arrow');
    prev.disabled = track.scrollLeft < 8; next.disabled = track.scrollLeft > max - 8;
  };
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  // Mit der Maus ziehen (Desktop)
  let down = null;
  track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('a,button')) return; down = { x: e.clientX, left: track.scrollLeft, moved: false }; track.classList.add('is-drag'); });
  window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 3) down.moved = true; track.scrollLeft = down.left - dx; });
  window.addEventListener('pointerup', () => { if (!down) return; down = null; track.classList.remove('is-drag'); });
  // Mausrad nicht abfangen: senkrecht scrollt die Seite, seitlich (Trackpad/Shift) die Konzepte
}

// Licht folgt der Maus auf den Leistungs-Kacheln
document.querySelectorAll('.tile').forEach((t) => {
  t.addEventListener('pointermove', (e) => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', `${e.clientX - r.left}px`);
    t.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// FAQ: immer nur eine Antwort offen
document.querySelectorAll('.faq details').forEach((d) => {
  d.addEventListener('toggle', () => {
    if (d.open) document.querySelectorAll('.faq details[open]').forEach((o) => { if (o !== d) o.open = false; });
    ScrollTrigger.refresh();
  });
});

window.addEventListener('load', () => ScrollTrigger.refresh());
