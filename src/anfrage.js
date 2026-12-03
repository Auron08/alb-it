// Projektanfrage: ein paar Fragen zum Anklicken, am Ende die Kontaktdaten.
// Versand über Netlify Forms (Formular "projektanfrage" in index.html).
// Fragen ändern: einfach im Array QUESTIONS unten anpassen.

const QUESTIONS = [
  {
    id: 'paket',
    title: 'Welches Paket interessiert Sie?',
    options: ['Onepager', 'Kleine Unternehmenswebsite', 'Professionelle Unternehmenswebsite', 'Individuelles Projekt', 'Weiß ich noch nicht'],
  },
  {
    id: 'branche',
    title: 'In welchem Bereich ist Ihr Betrieb?',
    options: ['Handwerk', 'Gastronomie', 'Gesundheit & Praxis', 'Dienstleistung & Büro', 'Handel & Laden', 'Etwas anderes'],
  },
  {
    id: 'bestand',
    title: 'Haben Sie schon eine Website?',
    options: ['Ja, sie soll erneuert werden', 'Nein, es wird die erste'],
  },
  {
    id: 'zeitraum',
    title: 'Wann soll die Website online sein?',
    options: ['So bald wie möglich', 'In den nächsten 1–2 Monaten', 'Später, ich informiere mich erst'],
  },
  {
    id: 'kontaktweg',
    title: 'Wie erreiche ich Sie am besten?',
    options: ['Anruf', 'WhatsApp', 'E-Mail'],
  },
];
// Höchstens 5 Fragen, damit niemand vorher abspringt. Weitere Details klärt das erste Gespräch.

export function initAnfrage({ lenis } = {}) {
  const dialog = document.getElementById('anfrage');
  const body = dialog.querySelector('.wizard-body');
  const progress = dialog.querySelector('.wizard-progress span');
  const counter = dialog.querySelector('.wizard-count');
  const backBtn = dialog.querySelector('.wizard-back');

  let answers = {};
  let step = 0;          // Index in visibleSteps()
  let opener = null;

  // Alle Schritte: Fragen + Kontaktdaten + Danke
  const visibleSteps = () => [...QUESTIONS.filter((q) => !q.skipIf?.(answers)), { id: 'kontakt' }];

  function open(paket) {
    answers = {};
    step = 0;
    if (paket) { answers.paket = paket; step = 1; }
    opener = document.activeElement;
    lenis?.stop();
    dialog.showModal();
    render();
  }

  function close() {
    dialog.close();
  }

  dialog.addEventListener('close', () => {
    lenis?.start();
    opener?.focus?.();
  });
  dialog.querySelector('.wizard-close').addEventListener('click', close);
  // Klick auf den abgedunkelten Hintergrund schließt
  dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });
  backBtn.addEventListener('click', () => { if (step > 0) { step--; render(); } });

  // Alle Auslöser: data-anfrage (optional mit Paketname)
  document.querySelectorAll('[data-anfrage]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      open(el.dataset.anfrage || null);
    });
  });

  function setProgress() {
    const steps = visibleSteps();
    const total = steps.length;
    const current = Math.min(step + 1, total);
    progress.style.width = `${(current / total) * 100}%`;
    counter.textContent = steps[step]?.id === 'kontakt' ? 'Fast geschafft' : `Frage ${current} von ${total - 1}`;
    backBtn.hidden = step === 0;
  }

  function render() {
    const current = visibleSteps()[step];
    setProgress();
    if (current.id === 'kontakt') renderContact();
    else renderQuestion(current);
    body.querySelector('h2')?.focus();
  }

  function renderQuestion(q) {
    const selected = answers[q.id];
    body.innerHTML = `
      <h2 tabindex="-1">${q.title}</h2>
      ${q.hint ? `<p class="wizard-hint">${q.hint}</p>` : ''}
      <div class="choices" role="group" aria-label="${q.title}"></div>
      ${q.multi ? '<button type="button" class="btn primary wizard-next">Weiter</button>' : ''}
    `;
    const wrap = body.querySelector('.choices');
    q.options.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice';
      b.textContent = label;
      const isOn = q.multi ? (selected || []).includes(label) : selected === label;
      b.setAttribute('aria-pressed', String(isOn));
      b.addEventListener('click', () => {
        if (q.multi) {
          const list = new Set(answers[q.id] || []);
          list.has(label) ? list.delete(label) : list.add(label);
          answers[q.id] = [...list];
          b.setAttribute('aria-pressed', String(list.has(label)));
          updateNext();
        } else {
          answers[q.id] = label;
          wrap.querySelectorAll('.choice').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
          setTimeout(() => { step++; render(); }, 220); // kurz die Auswahl zeigen, dann weiter
        }
      });
      wrap.appendChild(b);
    });

    const next = body.querySelector('.wizard-next');
    function updateNext() { if (next) next.disabled = !(answers[q.id] || []).length; }
    if (next) {
      updateNext();
      next.addEventListener('click', () => { step++; render(); });
    }
  }

  function renderContact() {
    const way = answers.kontaktweg;
    const needsPhone = way === 'Anruf' || way === 'WhatsApp';
    body.innerHTML = `
      <h2 tabindex="-1">Wie darf ich Sie ansprechen?</h2>
      <p class="wizard-hint">Ich melde mich ${way === 'E-Mail' ? 'per E-Mail' : way === 'WhatsApp' ? 'per WhatsApp' : 'telefonisch'} mit einer ersten Einschätzung.</p>
      <form class="wizard-form" novalidate>
        <label><span>Ihr Name</span><input name="name" autocomplete="name" required></label>
        <label><span>Betrieb <small>(optional)</small></span><input name="firma" autocomplete="organization"></label>
        ${needsPhone
          ? `<label><span>${way === 'WhatsApp' ? 'Handynummer für WhatsApp' : 'Telefonnummer'}</span><input name="telefon" type="tel" autocomplete="tel" inputmode="tel" required></label>`
          : '<label><span>E-Mail-Adresse</span><input name="email" type="email" autocomplete="email" required></label>'}
        <label class="consent"><input type="checkbox" name="einwilligung" required>
          <span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung dieser Anfrage gespeichert und verwendet werden. Mehr dazu in der <a href="#datenschutz" target="_blank">Datenschutzerklärung</a>.</span></label>
        <p class="wizard-error" role="alert" hidden></p>
        <button type="submit" class="btn primary">Anfrage senden</button>
      </form>
      <details class="wizard-summary"><summary>Ihre Antworten ansehen</summary><dl></dl></details>
    `;
    const dl = body.querySelector('.wizard-summary dl');
    QUESTIONS.filter((q) => answers[q.id]).forEach((q) => {
      const v = answers[q.id];
      dl.insertAdjacentHTML('beforeend', `<dt>${q.title}</dt><dd>${Array.isArray(v) ? v.join(', ') : v}</dd>`);
    });

    const form = body.querySelector('form');
    const error = body.querySelector('.wizard-error');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const missing = [...form.querySelectorAll('[required]')].find((el) => (el.type === 'checkbox' ? !el.checked : !el.value.trim()) || !el.checkValidity());
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      if (missing) {
        const label = missing.closest('label')?.querySelector('span')?.textContent ?? '';
        missing.setAttribute('aria-invalid', 'true');
        error.textContent = missing.type === 'checkbox'
          ? 'Bitte bestätigen Sie die Einwilligung, damit ich Ihre Anfrage bearbeiten darf.'
          : missing.type === 'email' && missing.value
            ? 'Die E-Mail-Adresse sieht nicht vollständig aus. Bitte prüfen Sie sie.'
            : `Bitte füllen Sie das Feld „${label}“ aus.`;
        error.hidden = false;
        missing.focus();
        return;
      }
      error.hidden = true;
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      button.textContent = 'Wird gesendet …';

      const data = new URLSearchParams({ 'form-name': 'projektanfrage' });
      QUESTIONS.forEach((q) => {
        const v = answers[q.id];
        data.set(q.id, Array.isArray(v) ? v.join(', ') : (v || ''));
      });
      new FormData(form).forEach((v, k) => data.set(k, k === 'einwilligung' ? 'ja' : v));

      try {
        const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data.toString() });
        if (!res.ok) throw new Error(String(res.status));
        renderThanks();
      } catch {
        error.textContent = 'Die Anfrage konnte gerade nicht gesendet werden. Bitte versuchen Sie es in ein paar Minuten noch einmal.';
        error.hidden = false;
        button.disabled = false;
        button.textContent = 'Anfrage senden';
      }
    });
  }

  function renderThanks() {
    progress.style.width = '100%';
    counter.textContent = 'Gesendet';
    backBtn.hidden = true;
    const way = answers.kontaktweg;
    body.innerHTML = `
      <h2 tabindex="-1">Danke, Ihre Anfrage ist angekommen.</h2>
      <p class="wizard-hint">Ich melde mich ${way === 'E-Mail' ? 'per E-Mail' : way === 'WhatsApp' ? 'per WhatsApp' : 'telefonisch'} bei Ihnen.</p>
      <button type="button" class="btn primary wizard-done">Schließen</button>
    `;
    body.querySelector('.wizard-done').addEventListener('click', close);
    body.querySelector('h2').focus();
  }
}
