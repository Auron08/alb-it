// Akkordeon-Galerie (GSAP), angepasst aus der React-Komponente „AccordionGallery“.
// - Titel steht UNTER der geöffneten Karte.
// - Hat ein Eintrag ein Video, startet es (stumm) beim Drüberfahren auf der Karte.
// - Klick auf die geöffnete Karte öffnet das Video (oder Bild) groß, mit Ton und Steuerung.
import { gsap } from 'gsap';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ───── Großansicht (einmal pro Seite) ─────
let lightbox = null;
function getLightbox() {
  if (lightbox) return lightbox;
  const dlg = document.createElement('dialog');
  dlg.className = 'ag-lightbox';
  dlg.setAttribute('aria-label', 'Großansicht');
  dlg.innerHTML = `
    <button type="button" class="ag-lightbox__close" aria-label="Schließen">×</button>
    <div class="ag-lightbox__stage"></div>
    <div class="ag-lightbox__info"><div><b></b><small></small></div><a class="btn btn--ghost ag-lightbox__link" target="_blank" rel="noopener" hidden>Website ansehen ↗</a></div>`;
  document.body.appendChild(dlg);
  const stage = dlg.querySelector('.ag-lightbox__stage');
  const close = () => dlg.close();
  dlg.querySelector('.ag-lightbox__close').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => {
    stage.querySelector('video')?.pause();
    stage.innerHTML = '';
    window.__lenis?.start();
    lightbox.opener?.focus?.();
  });
  lightbox = {
    open(item, opener) {
      lightbox.opener = opener;
      const big = item.videoBig || item.video;
      stage.innerHTML = big
        ? `<video src="${esc(big)}" ${item.src ? `poster="${esc(item.src)}"` : ''} controls autoplay playsinline></video>`
        : `<img src="${esc(item.src)}" alt="${esc(item.alt || item.label || '')}">`;
      dlg.querySelector('.ag-lightbox__info b').textContent = item.label || '';
      dlg.querySelector('.ag-lightbox__info small').textContent = item.sub || '';
      const link = dlg.querySelector('.ag-lightbox__link');
      link.hidden = !item.link;
      if (item.link) link.href = item.link;
      window.__lenis?.stop();
      dlg.showModal();
      const v = stage.querySelector('video');
      if (v) v.play().catch(() => { /* Browser blockiert Ton-Autoplay: Nutzer drückt Play */ });
    },
  };
  return lightbox;
}

export function initAccordionGallery(root, items, o = {}) {
  o = {
    defaultIndex: 2, accentColor: '#ffffff', overlayColor: '#060010', textColor: '#ffffff', height: 460, gap: 10,
    radius: 16, expandRatio: 0.52, orientation: 'horizontal', duration: 0.6, ease: 'power3.out', parallax: 0.5,
    tilt: 8, stagger: 0.06, trigger: 'hover', showLabels: true, grayscale: true, labelHeight: 64, ...o,
  };
  const vertical = o.orientation === 'vertical';
  const count = items.length;
  if (!count) return;
  let active = Math.min(Math.max(o.defaultIndex, 0), count - 1);
  let tl = null;
  let first = true;
  let mediaSize = 320;
  let inView = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;

  root.classList.add('accordion-gallery');
  if (vertical) root.classList.add('accordion-gallery--vertical');
  root.style.setProperty('--ag-accent', o.accentColor);
  root.style.setProperty('--ag-overlay', o.overlayColor);
  root.style.setProperty('--ag-text', o.textColor);
  root.style.setProperty('--ag-gap', `${o.gap}px`);
  root.style.setProperty('--ag-radius', `${o.radius}px`);
  root.style.setProperty('--ag-label-h', `${o.showLabels ? o.labelHeight : 0}px`);
  root.style.height = `${(vertical ? Math.round(o.height * 1.6) : o.height) + (o.showLabels ? o.labelHeight : 0)}px`;
  root.setAttribute('role', 'list');

  root.innerHTML = items.map((it, i) => `
    <div class="ag-panel${it.video ? ' ag-panel--video' : ''}" role="listitem" tabindex="0"
      aria-label="${esc(it.label)}${it.video ? ', Video öffnen' : ', groß ansehen'}">
      <span class="ag-panel__frame">
        <span class="ag-panel__media">
          <img src="${esc(it.src)}" alt="${esc(it.alt || it.label || '')}" draggable="false" loading="lazy">
          ${it.video ? `<video src="${esc(it.video)}" muted loop playsinline preload="none" aria-hidden="true"></video>` : ''}
        </span>
        <span class="ag-panel__overlay" aria-hidden="true"></span>
        <span class="ag-panel__hint" aria-hidden="true">${it.video ? '▶ Video ansehen' : 'Groß ansehen'}</span>
      </span>
      ${o.showLabels ? `<span class="ag-panel__label" aria-hidden="true"><span class="ag-panel__bar"></span><span class="ag-panel__text">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span></span>` : ''}
    </div>`).join('');

  const panels = [...root.querySelectorAll('.ag-panel')];
  const medias = panels.map((p) => p.querySelector('.ag-panel__media'));
  const bars = panels.map((p) => p.querySelector('.ag-panel__bar'));
  const texts = panels.map((p) => p.querySelector('.ag-panel__text'));
  const videos = panels.map((p) => p.querySelector('.ag-panel__media video'));

  // Nur das Video der geöffneten Karte läuft – von vorn, sobald man draufzielt
  const syncVideos = () => {
    videos.forEach((v, i) => {
      if (!v) return;
      const shouldPlay = i === active && inView && !reduced;
      if (shouldPlay) {
        if (v.preload === 'none') v.preload = 'auto';
        if (v.paused) { try { v.currentTime = 0; } catch { /* noch nicht geladen */ } v.play().catch(() => {}); }
      } else if (!v.paused) v.pause();
    });
  };
  videos.forEach((v) => v?.addEventListener('playing', () => v.classList.add('is-playing')));
  videos.forEach((v) => v?.addEventListener('pause', () => v.classList.remove('is-playing')));

  const apply = (animate) => {
    const r = Math.min(Math.max(o.expandRatio, 0.2), 0.9);
    const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;
    tl?.kill();
    const dur = animate && !reduced ? o.duration : 0;
    tl = gsap.timeline();
    panels.forEach((panel, i) => {
      const isActive = i === active;
      panel.classList.toggle('ag-panel--active', isActive);
      if (isActive) panel.setAttribute('aria-current', 'true'); else panel.removeAttribute('aria-current');
      const rot = isActive ? 0 : i < active ? o.tilt : -o.tilt;
      tl.to(panel, { flexGrow: isActive ? grow : 1, '--ag-dim': isActive ? 0 : 0.35, ...(vertical ? { rotateX: -rot } : { rotateY: rot }), duration: dur, ease: o.ease }, 0);
      const drift = Math.max(-1.5, Math.min(1.5, active - i));
      const shift = drift * o.parallax * mediaSize * 0.06;
      tl.to(medias[i], {
        xPercent: -50, yPercent: -50,
        x: vertical ? 0 : isActive ? 0 : shift, y: vertical ? (isActive ? 0 : shift) : 0,
        '--ag-gray': o.grayscale ? (isActive ? 0 : 1) : 0,
        duration: dur, ease: o.ease,
      }, 0);
      if (o.showLabels && bars[i] && texts[i]) {
        if (isActive) tl.to([bars[i], texts[i]], { opacity: 1, x: 0, duration: dur, ease: o.ease, stagger: reduced ? 0 : o.stagger }, 0);
        else tl.to([bars[i], texts[i]], { opacity: 0, x: -14, duration: dur * 0.6, ease: o.ease }, 0);
      }
    });
    syncVideos();
  };

  const setActive = (i) => { if (i === active) return; active = i; apply(true); };

  const measure = () => {
    const rect = root.getBoundingClientRect();
    const total = vertical ? rect.height : rect.width;
    const usable = Math.max(total - o.gap * (count - 1), 120);
    mediaSize = Math.max(140, usable * Math.min(Math.max(o.expandRatio, 0.2), 0.9) * 1.22);
    root.style.setProperty('--ag-media-size', `${mediaSize}px`);
    apply(!first);
    first = false;
  };
  measure();
  new ResizeObserver(measure).observe(root);

  const openBig = (i) => getLightbox().open(items[i], panels[i]);

  panels.forEach((panel, i) => {
    panel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && o.trigger === 'hover') setActive(i); });
    // Erster Klick/Tipp öffnet die Karte, auf der geöffneten Karte öffnet er die Großansicht
    let touch = false;
    panel.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
    panel.addEventListener('click', () => {
      // Touch (oder kein Hover): erster Tipp öffnet die Karte, zweiter Tipp die Großansicht
      if (i !== active && (touch || !(canHover && o.trigger === 'hover'))) { setActive(i); return; }
      setActive(i);
      openBig(i);
    });
    panel.addEventListener('focus', () => { if (panel.matches(':focus-visible')) setActive(i); }); // nur Tastatur
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBig(i); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); panels[(i + 1) % count].focus(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); panels[(i - 1 + count) % count].focus(); }
    });
  });

  // Videos nur abspielen, wenn die Galerie sichtbar ist
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; syncVideos(); }, { threshold: 0.35 }).observe(root);
}
