// Projektanfrage: Klick-Fragen aus src/content.js (fragen), danach Kontaktdaten.
// Versand über Web3Forms (kostenlos). Zugangsschlüssel in src/content.js unter formular.web3formsKey.
// Fragen ändern: in src/content.js unter `fragen`.

import { fragen, formular } from './content.js';

const QUESTIONS = fragen.map((f) => ({ id: f.id, title: f.titel, hint: f.hinweis, multi: !!f.mehrfach, options: f.antworten }));
const WAYS = ['Anruf', 'WhatsApp', 'E-Mail'];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function initAnfrage({ lenis } = {}) {
  const dialog = document.getElementById('anfrage');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const body = dialog.querySelector('.wizard__body');
  const bar = dialog.querySelector('.wizard__progress span');
  const counter = dialog.querySelector('.wizard__count');
  const backBtn = dialog.querySelector('.wizard__back');

  let answers = {};
  let step = 0;
  let opener = null;
  let aktion = null;   // z. B. 'Weihnachts-Empfehlung 10 %', wenn über das Geschenk geöffnet
  const steps = () => [...QUESTIONS, { id: 'kontakt' }];

  function open(paket, promo) {
    answers = {};
    aktion = promo || null;
    step = 0;
    if (paket) { answers.paket = paket; step = 1; }
    opener = document.activeElement;
    lenis?.stop();
    dialog.showModal();
    render();
  }
  const close = () => dialog.close();

  dialog.addEventListener('close', () => { lenis?.start(); opener?.focus?.(); });
  dialog.querySelector('.wizard__close').addEventListener('click', close);
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  backBtn.addEventListener('click', () => { if (step > 0) { step--; render(); } });

  document.querySelectorAll('[data-anfrage]').forEach((el) => {
    el.addEventListener('click', (e) => { e.preventDefault(); document.getElementById('aktion')?.close?.(); open(el.dataset.anfrage || null, el.dataset.aktion || null); });
  });

  function render() {
    const all = steps();
    const current = all[step];
    bar.style.width = `${((step + 1) / all.length) * 100}%`;
    counter.textContent = current.id === 'kontakt' ? 'Fast geschafft' : `Frage ${step + 1} von ${QUESTIONS.length}`;
    backBtn.hidden = step === 0;
    current.id === 'kontakt' ? renderContact() : renderQuestion(current);
    body.querySelector('h2')?.focus();
  }

  function renderQuestion(q) {
    body.innerHTML = `<h2 id="wizard-title" tabindex="-1">${q.title}</h2>${q.hint ? `<p class="wizard__hint">${q.hint}</p>` : ''}${q.multi ? '<p class="wizard__hint">Mehrere Antworten möglich.</p>' : ''}<div class="choices" role="group" aria-label="${esc(q.title)}"></div>${q.multi ? '<button type="button" class="btn btn--accent wizard__next">Weiter <span class="btn__dot" aria-hidden="true">→</span></button>' : ''}`;
    const wrap = body.querySelector('.choices');
    const next = body.querySelector('.wizard__next');
    const sync = () => { if (next) next.disabled = !(answers[q.id] || []).length; };
    q.options.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice' + (q.multi ? ' choice--multi' : '');
      b.textContent = label;
      const on = q.multi ? (answers[q.id] || []).includes(label) : answers[q.id] === label;
      b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => {
        if (q.multi) {
          const set = new Set(answers[q.id] || []);
          set.has(label) ? set.delete(label) : set.add(label);
          answers[q.id] = [...set];
          b.setAttribute('aria-pressed', String(set.has(label)));
          sync();
        } else {
          answers[q.id] = label;
          wrap.querySelectorAll('.choice').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
          setTimeout(() => { step++; render(); }, 220);
        }
      });
      wrap.appendChild(b);
    });
    if (next) { sync(); next.addEventListener('click', () => { step++; render(); }); }
  }

  function renderContact() {
    const way = answers.kontaktweg || 'E-Mail';
    answers.kontaktweg = way;
    const phone = way === 'Anruf' || way === 'WhatsApp';
    const wayText = way === 'E-Mail' ? 'per E-Mail' : way === 'WhatsApp' ? 'per WhatsApp' : 'telefonisch';
    const keep = {};
    body.querySelectorAll('.wizard-form input:not([type=checkbox])').forEach((i) => { keep[i.name] = i.value; });
    body.innerHTML = `
      <h2 id="wizard-title" tabindex="-1">Wie darf ich Sie erreichen?</h2>
      ${aktion ? `<p class="wizard__promo"><span aria-hidden="true">🎁</span> ${esc(aktion)} wird mitgeschickt</p>` : ''}
      <div class="ways" role="group" aria-label="Kontaktweg">${WAYS.map((w) => `<button type="button" class="way" aria-pressed="${w === way}">${w}</button>`).join('')}</div>
      <p class="wizard__hint">Ich melde mich ${wayText} mit einer ersten Einschätzung.</p>
      <form class="wizard-form" novalidate>
        <p class="hp"><label>Bitte leer lassen <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
        <label><span>Ihr Name</span><input name="name" autocomplete="name" required></label>
        <label><span>Betrieb (optional)</span><input name="firma" autocomplete="organization"></label>
        ${aktion ? '<label><span>Wen empfehlen Sie? (Name)</span><input name="empfehlung" autocomplete="off"></label>' : ''}
        ${phone
          ? `<label><span>${way === 'WhatsApp' ? 'Handynummer für WhatsApp' : 'Telefonnummer'}</span><input name="telefon" type="tel" autocomplete="tel" inputmode="tel" required></label>`
          : '<label><span>E-Mail-Adresse</span><input name="email" type="email" autocomplete="email" required></label>'}
        <label class="consent"><input type="checkbox" name="einwilligung" required>
          <span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung dieser Anfrage gespeichert und verwendet werden. Mehr dazu in der <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutzerklärung</a>.</span></label>
        <p class="err" role="alert" hidden></p>
        <button type="submit" class="btn btn--accent">Anfrage senden <span class="btn__dot" aria-hidden="true">→</span></button>
      </form>`;
    body.querySelectorAll('.wizard-form input:not([type=checkbox])').forEach((i) => { if (keep[i.name]) i.value = keep[i.name]; });
    body.querySelectorAll('.way').forEach((b) => b.addEventListener('click', () => { answers.kontaktweg = b.textContent; renderContact(); }));

    const form = body.querySelector('form');
    const error = body.querySelector('.err');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const missing = [...form.querySelectorAll('[required]')].find((el) => (el.type === 'checkbox' ? !el.checked : !el.value.trim()) || !el.checkValidity());
      if (missing) {
        const label = missing.closest('label')?.querySelector('span')?.textContent ?? '';
        error.textContent = missing.type === 'checkbox'
          ? 'Bitte bestätigen Sie die Einwilligung, damit ich Ihre Anfrage bearbeiten darf.'
          : missing.type === 'email' && missing.value ? 'Die E-Mail-Adresse sieht nicht vollständig aus.' : `Bitte füllen Sie das Feld „${label}“ aus.`;
        error.hidden = false;
        missing.focus();
        return;
      }
      error.hidden = true;
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      button.firstChild.textContent = 'Wird gesendet … ';

      const fd = new FormData(form);
      if (fd.get('bot-field')) { renderThanks(wayText); return; } // Spam-Bot: still „erfolgreich“
      const data = {
        access_key: formular.web3formsKey,
        subject: `${aktion ? `[${aktion}] ` : ''}Neue Projektanfrage: ${answers.paket || 'alb-it'}`,
        from_name: 'alb-it Website',
        Name: fd.get('name') || '',
        Betrieb: fd.get('firma') || '',
        Kontaktweg: answers.kontaktweg || '',
        Telefon: fd.get('telefon') || '',
        Email: fd.get('email') || '',
        Einwilligung: 'ja',
      };
      if (aktion) { data.Aktion = aktion; data['Empfohlene Person'] = fd.get('empfehlung') || ''; }
      if (fd.get('email')) data.replyto = fd.get('email');
      fragen.forEach((f) => { const v = answers[f.id]; data[f.titel] = Array.isArray(v) ? v.join(', ') : (v || ''); });

      try {
        if (!formular.web3formsKey) throw new Error('kein Schlüssel');
        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === false) throw new Error(String(res.status));
        renderThanks(wayText);
      } catch {
        error.textContent = 'Die Anfrage konnte gerade nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal oder schreiben Sie mir direkt.';
        error.hidden = false;
        button.disabled = false;
        button.firstChild.textContent = 'Anfrage senden ';
      }
    });
  }

  function renderThanks(wayText) {
    bar.style.width = '100%';
    counter.textContent = 'Gesendet';
    backBtn.hidden = true;
    body.innerHTML = `<div class="wizard-done"><div class="tick">✓</div><h2 tabindex="-1">Danke, Ihre Anfrage ist angekommen.</h2><p class="wizard__hint">Ich melde mich ${wayText} bei Ihnen.</p><button type="button" class="btn btn--ghost">Schließen</button></div>`;
    body.querySelector('button').addEventListener('click', close);
  }
}
