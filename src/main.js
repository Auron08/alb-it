import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initAnfrage } from './anfrage.js';
import { initShinyText } from './shiny.js';
import { initAccordionGallery } from './accordion.js';
import { initJellyNav } from './jelly.js';
import { initGift } from './gift.js';
import { initPixelCard } from './pixelcard.js';
import { initFoldText } from './foldtext.js';
import { initStaggeredMenu } from './menu.js';
import { konzepte } from './content.js';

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
  window.__lenis = lenis;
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

// Logo = Home-Button: auf der Startseite weich nach oben, Adresse ohne #anker
document.querySelectorAll('[data-home]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    lenis ? lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
});

initAnfrage({ lenis });

// Menü oben rechts
initStaggeredMenu({ position: 'right', menuButtonColor: '#ffffff', openMenuButtonColor: '#ffffff', changeMenuColorOnOpen: true, lenis });

// „Eine Website. Jeder Bildschirm.“: Buchstaben klappen beim Scrollen auf
const devTitle = document.getElementById('devices-title');
if (devTitle) initFoldText(devTitle, {
  text: 'Eine Website.\nJeder Bildschirm.', foldStyle: 'paper', splitBy: 'char', hinge: 'top', trigger: 'scroll',
  foldAngle: 92, duration: 0.65, stagger: 0.045, staggerFrom: 'start', ease: 'power3.out', loopDelay: 1.4,
  hoverRefold: true, refoldRadius: 140, refoldAngle: 45, perspective: 700, creaseShading: 0.55,
  fontSize: 'clamp(3rem, 10vw, 7rem)', fontWeight: 800,
});

// Leistungen: Pixel-Effekt beim Überfahren
document.querySelectorAll('.tile, .extra').forEach((el) => initPixelCard(el, {
  colors: ['#8f1838', '#8f1838', '#8f1838'], glowColor: '#cbd5e1', shape: 'square', origin: 'center',
  gap: 5, pixelSize: 1.6, speed: 35, revealDuration: 600, spotlight: 0.5, glow: 0.5, opacity: 0.35,
  fade: 0.7, trigger: 'hover', radius: 24, clickPulse: true, intro: true, theme: 'dark', reduced,
}));
initGift({ lenis, reduced });

// Navigation: beim Runterscrollen ausblenden, beim Hochscrollen zeigen
const nav = document.querySelector('.nav');
let lastY = 0;
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => {
    const y = self.scroll();
    nav.classList.toggle('is-hidden', y > 300 && y > lastY && !document.querySelector('.wizard[open]') && !document.documentElement.classList.contains('menu-open'));
    lastY = y;
  },
});
// Jelly-Navigation in Glas-Optik: aktiver Punkt folgt dem Abschnitt, in dem man gerade ist
const jelly = initJellyNav(document.querySelector('.nav__pill'), {
  size: 'md', gap: 7, radius: 18, swell: 0.2, barge: 6, shrink: 0.05, jelly: 1, bounce: 0.25, stagger: 20, stiffness: 480,
});
if (jelly) {
  const sections = jelly.chips.map((a) => document.querySelector(a.getAttribute('href')));
  const pick = () => {
    const mid = window.innerHeight * 0.45;
    let idx = -1;
    sections.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top <= mid) idx = i; }); // letzter erreichter Abschnitt
    jelly.select(idx);
  };
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: pick });
  jelly.chips.forEach((a, i) => a.addEventListener('click', () => jelly.select(i)));
  pick();
}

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
      clickBurst: false, bounceEdges: false, intro: true, lightMode: false,
    });
    liquidBox.classList.add('is-ready');
  }).catch(() => {});
}

// ───── Hero: 3-Sekunden-Aufmerksamkeits-Radar ─────
const radarBox = document.querySelector('[data-radar]');
if (radarBox) {
  const steps = [...document.querySelectorAll('.radar-step')];
  const mark = (i) => steps.forEach((b, n) => { b.classList.toggle('is-active', n === i); b.setAttribute('aria-pressed', String(n === i)); });
  import('./radar.js').then(({ initRadar }) => {
    const radar = initRadar(radarBox, {
      color: '#8f1838', mode: 'sweep', speed: 1, trail: 0.35, scale: 0.9, ringCount: 6, spokeCount: 9,
      targets: 6, clutter: 0.35, mouseInteraction: true, lineWidth: 1.75, fade: 0.2, reduced,
      stations: [{ angle: 40, label: '01' }, { angle: 160, label: '02' }, { angle: 280, label: '03' }],
      onStation: mark,
    });
    steps.forEach((b, i) => {
      b.addEventListener('click', () => radar?.focus(i));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') radar?.focus(i); });
    });
    if (reduced) radar?.focus(0);
  }).catch(() => {});
}

// ───── Statement: weiches Polarlicht im Hintergrund ─────
const auroraBox = document.querySelector('.statement__aurora');
if (auroraBox) {
  import('./aurora.js').then(({ initSoftAurora }) => initSoftAurora(auroraBox, {
    speed: 0.4, scale: 1.6, brightness: 1.2, color1: '#f7f7f7', color2: '#8f1838',
    bandHeight: 0.5, bandSpread: 1, enableMouseInteraction: false, mouseInfluence: 0.25,
    spectrum: 1, colorSpeed: 0.6, noiseFrequency: 2, noiseAmplitude: 1, tilt: 0,
    octaveDecay: 0.1, layerOffset: 0, clickPulse: true, intro: true, lightMode: false,
  })).catch(() => {});
}

// ───── 3D-Studio unter dem Hero: erst laden, wenn es in die Nähe kommt ─────
const studio = document.querySelector('[data-studio]');
if (studio) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    import('./studio.js').then((m) => m.initStudio(studio, { reduced })).catch(() => studio.classList.add('is-fallback'));
  }, { rootMargin: '600px 0px' });
  io.observe(studio);
}

if (!reduced) {
  // 3D-Studio fährt beim Scrollen leicht herein
  gsap.from('.st', { y: 80, scale: 0.97, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.studio-sec', start: 'top 90%', end: 'top 35%', scrub: 1 } });

  // Einstieg
  gsap.from('.hero__title .line', { yPercent: 110, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, delay: 0.1 });
  gsap.from('.hero .label, .hero__lead, .hero__actions', { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.45 });
  gsap.from('.radar-mod', { opacity: 0, y: 40, duration: 1.6, ease: 'expo.out', delay: 0.55 });

  // Scroll durch den Hero
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__copy', { yPercent: -30, opacity: 0, ease: 'none' }, 0)
    .to('.radar-mod', { yPercent: -12, opacity: 0.2, ease: 'none' }, 0)
    .to('.hero__liquid', { opacity: 0.35, ease: 'none' }, 0);

  // ───── Statement: Wort für Wort ─────
  const st = document.querySelector('[data-reveal-words]');
  st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  gsap.to(st.querySelectorAll('.w'), { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true } });

  // ───── Geräte fahren zusammen ─────
  gsap.timeline({ scrollTrigger: { trigger: '.showcase', start: 'top 92%', end: 'center 60%', scrub: 1 } })
    .from('.device--laptop', { y: 70, scale: 0.94, ease: 'none' }, 0)
    .from('.device--tablet', { y: 110, opacity: 0, ease: 'none' }, 0.04)
    .from('.device--phone', { y: 130, opacity: 0, ease: 'none' }, 0.08);

  // ───── Ablauf ─────
  document.querySelectorAll('.step').forEach((s) => {
    ScrollTrigger.create({ trigger: s, start: 'top 70%', onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') });
  });
  gsap.to('.process__bar span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.process__list', start: 'top 60%', end: 'bottom 60%', scrub: true } });

  // ───── Sanftes Einblenden (sparsam) ─────
  gsap.utils.toArray('.section-head, .devices__head, .work__head, .about__copy, .about__quote, .contact__inner').forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  ScrollTrigger.batch('.tile, .plan, .faq details', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 }),
  });

  // Footer-Wort taucht auf
  gsap.from('.footer__word', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

}

// ───── Konzepte: Akkordeon-Galerie (Bilder oder Videos aus src/content.js) ─────
// Farben: Akzent Bordeaux #8F1838, Abdunklung Schwarz #090909, Schrift Silber #D8D8D8
{
  const box = document.querySelector('.work__gallery');
  if (box) {
    initAccordionGallery(box, konzepte.map((k) => ({ src: k.bild, video: k.video, videoBig: k.videoGross, alt: k.alt || k.titel, label: k.titel, sub: k.untertitel, link: k.link })), {
      defaultIndex: Math.min(2, konzepte.length - 1), expandRatio: 0.52, trigger: 'hover', accentColor: '#8F1838',
      overlayColor: '#090909', textColor: '#D8D8D8', grayscale: true, showLabels: true, duration: 0.6, ease: 'power3.out',
      parallax: 0.5, tilt: 8, stagger: 0.06, height: 460, gap: 10, radius: 16, orientation: 'horizontal',
    });
  }
}

// Geräte-Vorschau: Website in Originalgröße laden und proportional auf den Bildschirm skalieren
document.querySelectorAll('.device__screen').forEach((scr) => {
  const frame = scr.querySelector('iframe');
  const w = +scr.dataset.w, h = +scr.dataset.h;
  frame.width = w; frame.height = h;
  const fit = () => {
    const s = scr.clientWidth / w;
    frame.style.transform = `scale(${s})`;
    frame.style.height = `${scr.clientHeight / s}px`; // füllt den Bildschirm exakt, ohne Stauchen
  };
  new ResizeObserver(fit).observe(scr);
  fit();
});

// ───── Fakten-Kacheln: Balken füllen sich beim Hineinscrollen, Handy/Desktop-Umschalter ─────
{
  const speed = document.querySelector('.speed');
  const flow = document.querySelector('.flow');
  if (speed) speed.style.setProperty('--score', `${speed.dataset.score}%`);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.classList.add('is-in');
    if (e.target === speed) {
      const num = speed.querySelector('.speed__num'), to = +speed.dataset.score;
      if (reduced) { num.textContent = to; return; }
      const t0 = performance.now();
      const run = (now) => { const p = Math.min(1, (now - t0) / 1600); num.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }
  }), { threshold: 0.5 });
  [speed, flow].forEach((el) => el && io.observe(el));

  const mob = document.querySelector('.mob');
  mob?.querySelectorAll('.mob__toggle button').forEach((b, i, all) => {
    b.addEventListener('click', () => {
      mob.dataset.view = b.dataset.v;
      all.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    });
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); const n = all[(i + 1) % 2]; n.click(); n.focus();
    });
  });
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
