import '@fontsource-variable/archivo/wdth.css';
import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initAnfrage } from './anfrage.js';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 820px)').matches;

// Weiches Scrollen (nicht bei "weniger Bewegung" in den Systemeinstellungen)
let lenis = null;
if (!reduceMotion) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

// Interne Links (#...) weich anscrollen
document.querySelectorAll('a[href^="#"]:not([data-anfrage])').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else target.scrollIntoView();
  });
});

// Projektanfrage zum Durchklicken (öffnet sich bei Paketen und "Projekt anfragen")
initAnfrage({ lenis });

// Ablauf-Leiste: zeigt, bei welchem Schritt man gerade ist
const rail = document.querySelector('.rail');
const railItems = [...rail.querySelectorAll('li')];
const stepSections = [...document.querySelectorAll('.beat.step')];

function setCurrentStep(n) {
  railItems.forEach((li) => {
    const step = Number(li.dataset.step);
    li.classList.toggle('current', step === n);
    li.classList.toggle('done', step < n);
  });
}

ScrollTrigger.create({
  trigger: stepSections[0],
  start: 'top center',
  endTrigger: '#story',
  end: 'bottom center',
  toggleClass: { targets: rail, className: 'visible' },
});
stepSections.forEach((section) => {
  const n = Number(section.dataset.step);
  ScrollTrigger.create({
    trigger: section,
    start: 'top center',
    end: 'bottom center',
    onEnter: () => setCurrentStep(n),
    onEnterBack: () => setCurrentStep(n),
  });
});

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

// Die 3D-Szene (Three.js) wird erst nachgeladen, wenn Text und Layout schon stehen.
// So ist die Seite sofort lesbar, auch wenn 3D noch lädt.
if (hasWebGL()) {
  import('./scene/laptop.js')
    .then(({ initLaptopScene }) => initLaptopScene({
      canvas: document.getElementById('scene'),
      logoUrl: '/logo.svg',
      reduceMotion,
      isMobile,
    }))
    .catch(() => document.body.classList.add('no-webgl'));
} else {
  document.body.classList.add('no-webgl');
}
