// Aktions-Geschenk unten rechts + Pop-up. Inhalte in src/content.js unter `aktion`.
export function initGift({ lenis, reduced = false } = {}) {
  const gift = document.querySelector('.gift');
  const dialog = document.getElementById('aktion');
  if (!gift || !dialog) return;
  // Aktion abgelaufen? Dann Geschenk und Pop-up gar nicht erst zeigen.
  if (gift.dataset.bis && new Date() > new Date(`${gift.dataset.bis}T23:59:59`)) { gift.remove(); dialog.remove(); return; }

  // erscheint kurz nach dem Laden
  setTimeout(() => gift.classList.add('is-in'), reduced ? 0 : 1400);

  // Beim Scrollen leicht größer, danach sanft zurück
  let idle = 0;
  const onScroll = () => {
    if (!gift.classList.contains('is-scrolling')) gift.classList.add('is-scrolling');
    clearTimeout(idle);
    idle = setTimeout(() => gift.classList.remove('is-scrolling'), 260);
  };
  if (!reduced) window.addEventListener('scroll', onScroll, { passive: true });

  // Pop-up
  const open = () => {
    if (typeof dialog.showModal !== 'function') { location.hash = '#kontakt'; return; }
    lenis?.stop();
    dialog.showModal();
    gift.setAttribute('aria-expanded', 'true');
  };
  gift.addEventListener('click', open);
  dialog.addEventListener('close', () => {
    gift.setAttribute('aria-expanded', 'false');
    if (!document.getElementById('anfrage')?.open) { lenis?.start(); gift.focus({ preventScroll: true }); }
  });
  dialog.querySelector('.promo__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // Klick auf den Hintergrund
  // ESC schließt <dialog> von selbst

  // Hinweis kopieren
  const copy = dialog.querySelector('[data-copy]');
  copy?.addEventListener('click', async () => {
    const text = copy.dataset.copy;
    try { await navigator.clipboard.writeText(text); } catch {
      const t = Object.assign(document.createElement('textarea'), { value: text });
      document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    const old = copy.innerHTML;
    copy.textContent = 'Kopiert ✓';
    setTimeout(() => { copy.innerHTML = old; }, 1600);
  });
}
