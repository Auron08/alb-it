// StaggeredMenu – Vanilla-Port der React-Bits-Komponente (gsap).
// Markup: Toggle-Button in der Navigation (.sm-toggle), Panel aus build.mjs (<!--@menue-->), Einträge in src/content.js.
import { gsap } from 'gsap';

export function initStaggeredMenu({
  position = 'right', menuButtonColor = '#ffffff', openMenuButtonColor = '#ffffff', changeMenuColorOnOpen = true,
  closeOnClickAway = true, labels = ['Menü', 'Schließen'], lenis = null, onMenuOpen, onMenuClose,
} = {}) {
  const wrap = document.querySelector('.staggered-menu-wrapper');
  const btn = document.querySelector('.sm-toggle');
  if (!wrap || !btn) return null;
  const panel = wrap.querySelector('.staggered-menu-panel');
  const layers = [...wrap.querySelectorAll('.sm-prelayer')];
  const pre = wrap.querySelector('.sm-prelayers');
  const icon = btn.querySelector('.sm-icon');
  const [plusH, plusV] = btn.querySelectorAll('.sm-icon-line');
  const inner = btn.querySelector('.sm-toggle-textInner');
  const textWrap = btn.querySelector('.sm-toggle-textWrap');
  const [MENU, CLOSE] = labels;

  // feste Breite für den Text, damit der Button beim Wechsel nicht springt
  const probe = document.createElement('span'); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
  btn.appendChild(probe);
  const width = Math.max(...labels.map((l) => { probe.textContent = l; return probe.getBoundingClientRect().width; }));
  probe.remove();
  textWrap.style.setProperty('--sm-toggle-width', `${Math.ceil(width)}px`);

  const off = position === 'left' ? -100 : 100;
  gsap.set([panel, ...layers], { xPercent: off, opacity: 1 });
  gsap.set(pre, { xPercent: 0, opacity: 1 });
  gsap.set(plusH, { transformOrigin: '50% 50%', rotate: 0 });
  gsap.set(plusV, { transformOrigin: '50% 50%', rotate: 90 });
  gsap.set(icon, { rotate: 0, transformOrigin: '50% 50%' });
  gsap.set(btn, { color: menuButtonColor });

  let open = false, busy = false, openTl = null, closeTw = null, spinTw = null, textTw = null, colorTw = null;

  const itemEls = () => [...panel.querySelectorAll('.sm-panel-itemLabel')];
  const numEls = () => [...panel.querySelectorAll('.sm-panel-list[data-numbering] .sm-panel-item')];
  const extras = () => [...panel.querySelectorAll('.sm-socials-title, .sm-socials-link, .sm-cta')];

  function playOpen() {
    if (busy) return; busy = true;
    openTl?.kill(); closeTw?.kill();
    gsap.set(itemEls(), { yPercent: 140, rotate: 10 });
    gsap.set(numEls(), { '--sm-num-opacity': 0 });
    gsap.set(extras(), { y: 25, opacity: 0 });
    const tl = gsap.timeline({ onComplete: () => { busy = false; } });
    layers.forEach((el, i) => tl.fromTo(el, { xPercent: off }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, i * 0.07));
    const at = layers.length ? (layers.length - 1) * 0.07 + 0.08 : 0;
    tl.fromTo(panel, { xPercent: off }, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, at);
    const itemsAt = at + 0.65 * 0.15;
    tl.to(itemEls(), { yPercent: 0, rotate: 0, duration: 1, ease: 'power4.out', stagger: { each: 0.1, from: 'start' } }, itemsAt);
    tl.to(numEls(), { duration: 0.6, ease: 'power2.out', '--sm-num-opacity': 1, stagger: { each: 0.08, from: 'start' } }, itemsAt + 0.1);
    tl.to(extras(), { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: { each: 0.08, from: 'start' } }, at + 0.65 * 0.4);
    openTl = tl;
  }

  function playClose() {
    openTl?.kill(); openTl = null; closeTw?.kill();
    closeTw = gsap.to([...layers, panel], {
      xPercent: off, duration: 0.32, ease: 'power3.in', overwrite: 'auto',
      onComplete: () => {
        gsap.set(itemEls(), { yPercent: 140, rotate: 10 });
        gsap.set(numEls(), { '--sm-num-opacity': 0 });
        gsap.set(extras(), { y: 25, opacity: 0 });
        busy = false;
      },
    });
  }

  function animateText(opening) {
    textTw?.kill();
    const target = opening ? CLOSE : MENU;
    let last = opening ? MENU : CLOSE;
    const seq = [last];
    for (let i = 0; i < 3; i++) { last = last === MENU ? CLOSE : MENU; seq.push(last); }
    if (last !== target) seq.push(target);
    seq.push(target);
    inner.innerHTML = seq.map((l) => `<span class="sm-toggle-line">${l}</span>`).join('');
    gsap.set(inner, { yPercent: 0 });
    textTw = gsap.to(inner, { yPercent: -((seq.length - 1) / seq.length) * 100, duration: 0.5 + seq.length * 0.07, ease: 'power4.out' });
  }

  function setOpen(target) {
    if (target === open) return;
    open = target;
    wrap.toggleAttribute('data-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    panel.setAttribute('aria-hidden', String(!open));
    panel.toggleAttribute('inert', !open);
    if (open) { lenis?.stop(); onMenuOpen?.(); playOpen(); } else { lenis?.start(); onMenuClose?.(); playClose(); }
    spinTw?.kill();
    spinTw = open
      ? gsap.to(icon, { rotate: 225, duration: 0.8, ease: 'power4.out', overwrite: 'auto' })
      : gsap.to(icon, { rotate: 0, duration: 0.35, ease: 'power3.inOut', overwrite: 'auto' });
    colorTw?.kill();
    if (changeMenuColorOnOpen) colorTw = gsap.to(btn, { color: open ? openMenuButtonColor : menuButtonColor, delay: 0.18, duration: 0.3, ease: 'power2.out' });
    animateText(open);
    if (open) setTimeout(() => panel.querySelector('.sm-panel-item')?.focus({ preventScroll: true }), 350);
  }

  btn.addEventListener('click', () => setOpen(!open));
  // Klick auf einen Menüpunkt: Menü schließen, dann wie gewohnt springen
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { if (open) setOpen(false); }, { capture: true }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { setOpen(false); btn.focus(); } });
  if (closeOnClickAway) {
    document.addEventListener('pointerdown', (e) => {
      if (open && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
  }
  return { open: () => setOpen(true), close: () => setOpen(false) };
}
