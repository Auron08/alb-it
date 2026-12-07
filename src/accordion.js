// Akkordeon-Galerie (GSAP), angepasst aus der React-Komponente „AccordionGallery“.
// (Abdunklung liegt auf dem Panel, damit die Überlagerung sie wirklich erhält.)
// Jedes Element ist ein Bild ODER ein Video: Endet `src` auf .mp4/.webm/.mov (oder type: 'video'),
// wird ein stummes Video in Schleife gezeigt. Optional `poster` als Standbild.
import { gsap } from 'gsap';

const isVideo = (it) => it.type === 'video' || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(it.src || '');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function initAccordionGallery(root, items, o = {}) {
  o = {
    defaultIndex: 2, accentColor: '#ffffff', overlayColor: '#060010', textColor: '#ffffff', height: 460, gap: 10,
    radius: 16, expandRatio: 0.52, orientation: 'horizontal', duration: 0.6, ease: 'power3.out', parallax: 0.5,
    tilt: 8, stagger: 0.06, trigger: 'hover', showLabels: true, grayscale: true, ...o,
  };
  const vertical = o.orientation === 'vertical';
  const count = items.length;
  if (!count) return;
  let active = Math.min(Math.max(o.defaultIndex, 0), count - 1);
  let tl = null;
  let first = true;
  let mediaSize = 320;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('accordion-gallery');
  if (vertical) root.classList.add('accordion-gallery--vertical');
  root.style.setProperty('--ag-accent', o.accentColor);
  root.style.setProperty('--ag-overlay', o.overlayColor);
  root.style.setProperty('--ag-text', o.textColor);
  root.style.setProperty('--ag-gap', `${o.gap}px`);
  root.style.setProperty('--ag-radius', `${o.radius}px`);
  root.style.height = vertical ? `${Math.round(o.height * 1.6)}px` : `${o.height}px`;
  root.setAttribute('role', 'list');

  root.innerHTML = items.map((it, i) => {
    const tag = it.link ? 'a' : 'div';
    const media = isVideo(it)
      ? `<video src="${esc(it.src)}" ${it.poster ? `poster="${esc(it.poster)}"` : ''} muted loop playsinline autoplay preload="metadata"></video>`
      : `<img src="${esc(it.src)}" alt="${esc(it.alt || it.label || '')}" draggable="false" loading="lazy">`;
    return `<${tag} class="ag-panel" style="border-radius:${o.radius}px" ${it.link ? `href="${esc(it.link)}"` : ''} role="listitem" tabindex="0" aria-label="${esc(it.label)}">
      <span class="ag-panel__frame"><span class="ag-panel__media">${media}</span><span class="ag-panel__overlay" aria-hidden="true"></span></span>
      ${o.showLabels ? `<span class="ag-panel__label" aria-hidden="true"><span class="ag-panel__bar"></span><span class="ag-panel__text">${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span></span>` : ''}
    </${tag}>`;
  }).join('');

  const panels = [...root.querySelectorAll('.ag-panel')];
  const medias = panels.map((p) => p.querySelector('.ag-panel__media'));
  const bars = panels.map((p) => p.querySelector('.ag-panel__bar'));
  const texts = panels.map((p) => p.querySelector('.ag-panel__text'));
  const videos = panels.map((p) => p.querySelector('video'));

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

  panels.forEach((panel, i) => {
    panel.addEventListener('mouseenter', () => { if (o.trigger === 'hover') setActive(i); });
    panel.addEventListener('click', (e) => { if (i !== active) { e.preventDefault(); setActive(i); } });
    panel.addEventListener('focus', () => setActive(i));
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); panels[(i + 1) % count].focus(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); panels[(i - 1 + count) % count].focus(); }
    });
  });

  // Videos nur abspielen, wenn die Galerie sichtbar ist
  if (videos.some(Boolean)) {
    new IntersectionObserver(([e]) => {
      videos.forEach((v) => { if (!v) return; if (e.isIntersecting && !reduced) v.play().catch(() => {}); else v.pause(); });
    }).observe(root);
  }
}
