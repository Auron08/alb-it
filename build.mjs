// Baut die fertige Seite nach dist/.
// Inhalte kommen aus src/content.js, Konzepte aus /konzepte, das Gerüst aus src/index.template.html.
import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'fs';
import { createHash } from 'crypto';
import * as C from './src/content.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const todo = (label) => `<mark class="todo">[${label}]</mark>`;
const val = (v, label) => (v ? esc(v) : todo(label));
const k = C.kontakt;

// ───── kleine Bilder für die Leistungs-Kacheln ─────
const bilder = {
  web: '<div class="tile__visual vis-web" aria-hidden="true"><span></span><span></span><span></span><span></span></div>',
  seo: '<div class="tile__visual vis-seo" aria-hidden="true"><div class="q">Restaurant Altstadt Düsseldorf</div><div class="r r1"></div><div class="r r2"></div><div class="r r3"></div></div>',
  aeo: '<div class="tile__visual vis-aeo" aria-hidden="true"><div class="bubble you">Wo bekomme ich gute Pasta in der Altstadt?</div><div class="bubble ai"><span class="spark">✦</span> Eine Empfehlung ist die <b>Trattoria Fiume</b> …</div></div>',
  host: '<div class="tile__visual vis-host" aria-hidden="true"><div class="url"><span class="lock"></span>ihre-firma.de</div><div class="ok"><span class="pulse"></span>online · aktuell</div></div>',
  care: '<div class="tile__visual vis-care" aria-hidden="true"><div><i>✓</i>Sicherheits-Update</div><div><i>✓</i>Öffnungszeiten geändert</div><div><i>✓</i>Neue Preise eingetragen</div></div>',
  brand: '<div class="tile__visual vis-brand" aria-hidden="true"><span style="--c:#8F1838"></span><span style="--c:#D8D8D8"></span><span style="--c:#1c1c1e"></span><b>Aa</b></div>',
  form: '<div class="tile__visual vis-form" aria-hidden="true"><div class="q">Welches Paket interessiert Sie?</div><div class="opts"><span>Onepager</span><span class="on">Unternehmenswebsite</span><span>Weiß ich noch nicht</span></div><div class="bar"><i></i></div></div>',
  tv: '<div class="tile__visual vis-tv" aria-hidden="true"><div class="tv"><div class="tv__screen"><i class="t"></i><i></i><i class="s"></i><span class="tv__play"></span></div></div><div class="tv__stand"></div></div>',
  tour: '<div class="tile__visual vis-tour" aria-hidden="true"><div class="room r1"></div><div class="room r2"></div><div class="room r3"></div><span class="path"></span><span class="cam"></span></div>',
  map: '<div class="tile__visual vis-map" aria-hidden="true"><div class="map"><i class="road r1"></i><i class="road r2"></i><i class="road r3"></i><i class="river"></i><span class="pin"></span></div><div class="addr">Ihr Betrieb · Route planen</div></div>',
};

const html = {
  konzepte: C.konzepte.map((c) => `    <img src="${esc(c.bild)}" alt="${esc(c.alt || c.titel)}" loading="lazy">`).join('\n'),

  leistungen: C.leistungen.map((l) => `    <article class="tile${l.breit ? ' tile--wide' : ''}${l.halb ? ' tile--half' : ''}${l.voll ? ' tile--full' : ''}">
      ${bilder[l.bild] || ''}
      <h3>${esc(l.titel)}</h3>
      <p>${esc(l.text)}</p>
    </article>`).join('\n'),

  ablauf: C.ablauf.map((a, i) => `    <li class="step"><span class="step__no">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(a.titel)}</h3><p>${esc(a.text)}</p></div></li>`).join('\n'),

  pakete: C.pakete.map((p) => {
    const m = p.preis.match(/^ab\s+(.*)$/);
    const preis = m ? `<p class="plan__price"><small>ab</small> ${esc(m[1])}</p>` : `<p class="plan__price plan__price--text">${esc(p.preis)}</p>`;
    return `    <article class="plan${p.empfehlung ? ' plan--hi' : ''}">
      ${p.empfehlung ? '<span class="plan__badge">Empfehlung</span>' : ''}
      <h3>${esc(p.name).replace('Unternehmens', 'Unternehmens&shy;')}</h3>
      ${preis}
      <p class="plan__desc">${esc(p.text)}</p>
      <ul>${p.punkte.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <a class="btn ${p.empfehlung ? 'btn--accent' : 'btn--ghost'}" href="#kontakt" data-anfrage="${esc(p.name)}">Anfragen${p.empfehlung ? ' <span class="btn__dot" aria-hidden="true">→</span>' : ''}</a>
    </article>`;
  }).join('\n'),

  fakten: (() => {
    const f = C.fakten;
    return `  <div class="facts">
    <article class="fact">
      <div class="fact__copy"><p class="fact__label">${esc(f.speed.label)}</p><h3>${esc(f.speed.titel)}</h3><p class="fact__text">${esc(f.speed.text)}</p></div>
      <div class="fact__ui speed" data-score="${Number(f.speed.punkte) || 0}">
        <div class="speed__top"><span class="speed__name">PageSpeed<small>Performance</small></span><span class="speed__val"><b class="speed__num">0</b> / 100</span></div>
        <div class="speed__track"><span class="speed__bar"></span></div>
        <div class="speed__status"><span class="dot"></span>${esc(f.speed.status)}</div>
      </div>
      <p class="fact__src">${esc(f.speed.quelle)}</p>
    </article>
    <article class="fact">
      <div class="fact__copy"><p class="fact__label">${esc(f.mobil.label)}</p><h3>${esc(f.mobil.titel)}</h3><p class="fact__text">${esc(f.mobil.text)}</p></div>
      <div class="fact__ui mob" data-view="phone">
        <div class="mob__toggle" role="radiogroup" aria-label="Vorschau wählen">
          <button type="button" role="radio" aria-checked="true" data-v="phone">Handy</button>
          <button type="button" role="radio" aria-checked="false" data-v="desktop">Desktop</button>
          <span class="mob__thumb" aria-hidden="true"></span>
        </div>
        <div class="mob__stage" aria-hidden="true">
          <div class="mob__phone"><i class="mp__bar"></i><i class="mp__title"></i><i class="mp__line"></i><i class="mp__line s"></i><span class="mp__call">Jetzt anrufen</span></div>
          <div class="mob__desk"><div class="md__nav"><i></i><i></i><i></i><span></span></div><div class="md__hero"><div><i class="md__t"></i><i class="md__l"></i><i class="md__l s"></i><span class="md__btn">Termin buchen</span></div><div class="md__img"></div></div></div>
        </div>
      </div>
      <p class="fact__src">${esc(f.mobil.quelle)}</p>
    </article>
    <article class="fact">
      <div class="fact__copy"><p class="fact__label">${esc(f.struktur.label)}</p><h3>${esc(f.struktur.titel)}</h3><p class="fact__text">${esc(f.struktur.text)}</p></div>
      <div class="fact__ui flow">
        <div class="flow__row"><span class="flow__name">${esc(f.struktur.vorher)}</span><span class="flow__track"><span class="flow__bar flow__bar--old"></span></span></div>
        <div class="flow__arrow" aria-hidden="true">↓</div>
        <div class="flow__row"><span class="flow__head"><span class="flow__name flow__name--on">${esc(f.struktur.nachher)}</span><span class="flow__badge">${esc(f.struktur.badge)}</span></span><span class="flow__track"><span class="flow__bar flow__bar--new"></span></span></div>
      </div>
      <p class="fact__src">&nbsp;</p>
    </article>
  </div>`;
  })(),

  extras: `  <div class="extras">
    <article class="extra extra--care">
      <div class="extra__head"><span class="extra__tag">Bei jeder Website dabei</span><h3>${esc(C.betreuung.titel)}</h3><p class="extra__price">${esc(C.betreuung.preis)}</p></div>
      <p class="extra__text">${esc(C.betreuung.text)}</p>
      <ul>${C.betreuung.enthalten.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="extra__note">${esc(C.betreuung.nichtEnthalten)}</p>
    </article>
${C.zusaetze.map((z) => `    <article class="extra">
      <div class="extra__head"><span class="extra__tag extra__tag--muted">Zusatzleistung</span><h3>${esc(z.titel)}</h3><p class="extra__price">${val(z.preis, 'Preis folgt')}</p>${z.zusatzPreis ? `<p class="extra__sub">${esc(z.zusatzPreis)}</p>` : ''}</div>
      <p class="extra__text">${esc(z.text)}</p>
      <ul>${z.punkte.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <a class="btn btn--ghost" href="#kontakt" data-anfrage${z.formular ? ` data-formular="${z.formular}"` : ''}>Anfragen</a>
    </article>`).join('\n')}
  </div>
  <p class="pricing__note">Die Preise oben sind Startpreise für die Erstellung der Website. Das Paket für Hosting &amp; Betreuung kommt bei jeder Website monatlich hinzu.${C.preisHinweis ? `<br>${esc(C.preisHinweis)}` : ''}</p>`,

  faq: C.faq.map((f) => `    <details><summary>${esc(f.frage)}</summary><p>${esc(f.antwort)}</p></details>`).join('\n'),

  kihinweis: C.kiHinweis ? `<p class="work__ai">${esc(C.kiHinweis)}</p>` : '',
  menue: `<div class="staggered-menu-wrapper fixed-wrapper" data-position="right" style="--sm-accent:#8f1838">
  <div class="sm-prelayers" aria-hidden="true"><div class="sm-prelayer" style="background:#2a0b15"></div><div class="sm-prelayer" style="background:#8f1838"></div></div>
  <aside id="staggered-menu-panel" class="staggered-menu-panel" aria-label="Menü" aria-hidden="true" inert>
    <div class="sm-panel-inner">
      <ul class="sm-panel-list" role="list" data-numbering>
${C.menue.map((m, i) => `        <li class="sm-panel-itemWrap"><a class="sm-panel-item" href="${esc(m.link)}"${m.link === './' ? ' data-home' : ''} aria-label="${esc(m.aria || m.label)}" data-index="${i + 1}"><span class="sm-panel-itemLabel">${esc(m.label)}</span></a></li>`).join('\n')}
      </ul>
      ${C.social.length ? `<div class="sm-socials"><h3 class="sm-socials-title">Social Media</h3><ul class="sm-socials-list" role="list">${C.social.map((x) => `<li class="sm-socials-item"><a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer" class="sm-socials-link">${esc(x.label)}</a></li>`).join('')}</ul></div>` : `<div class="sm-socials"><a class="btn btn--accent sm-cta" href="#kontakt" data-anfrage>Projekt anfragen <span class="btn__dot" aria-hidden="true">→</span></a></div>`}
    </div>
  </aside>
</div>`,

  kontakt: [
    `      <a href="${k.email ? `mailto:${esc(k.email)}` : '#kontakt'}"><span>E-Mail</span>${val(k.email, 'E-Mail-Adresse')}</a>`,
    `      <a href="${k.telefon ? `tel:${esc(k.telefon.replace(/[^+\d]/g, ''))}` : '#kontakt'}"><span>Telefon</span>${val(k.telefon, 'Telefonnummer')}</a>`,
    k.whatsapp ? `      <a href="https://wa.me/${esc(k.whatsapp.replace(/\D/g, '').replace(/^0/, '49'))}"><span>WhatsApp</span>${esc(k.whatsapp)}</a>` : '',
  ].filter(Boolean).join('\n'),

  aktion: (() => {
    const a = C.aktion;
    if (!a || !a.aktiv) return '';
    return `<button class="gift" type="button"${a.bis ? ` data-bis="${esc(a.bis)}"` : ''} aria-haspopup="dialog" aria-controls="aktion" aria-label="${esc(a.badge)}: ${esc(a.titel)} – Details öffnen">
  <span class="gift__tag" aria-hidden="true">${esc(a.badge)}</span>
  <span class="gift__body" aria-hidden="true">
    <svg class="gift__svg" viewBox="0 0 120 120" width="120" height="120">
      <defs>
        <linearGradient id="giftF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4e4e8"/></linearGradient>
        <linearGradient id="giftS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6d6db"/><stop offset="1" stop-color="#b9b9c0"/></linearGradient>
        <linearGradient id="giftT" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f4f4f6"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
        <linearGradient id="giftR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c2345e"/><stop offset=".55" stop-color="#8F1838"/><stop offset="1" stop-color="#5e0f25"/></linearGradient>
        <radialGradient id="giftSh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="62" cy="106" rx="44" ry="7" fill="url(#giftSh)"/>
      <path d="M22 58h64v46H22z" fill="url(#giftF)"/>
      <path d="M86 58l14-8v46l-14 8z" fill="url(#giftS)"/>
      <path d="M48 58h12v46H48z" fill="url(#giftR)"/>
      <path d="M90 55.7l6-3.4v46l-6 3.4z" fill="#741330"/>
      <path d="M18 44h72v14H18z" fill="url(#giftF)"/>
      <path d="M90 44l14-8v14l-14 8z" fill="url(#giftS)"/>
      <path d="M18 44l14-8h72l-14 8z" fill="url(#giftT)"/>
      <path d="M46 44h16v14H46z" fill="url(#giftR)"/>
      <path d="M94 41.7l6-3.4v14l-6 3.4z" fill="#741330"/>
      <path d="M46 44l14-8h16l-14 8z" fill="#a52047"/>
      <path d="M21.5 42h72l7-4h-72z" fill="#a52047"/>
      <path d="M18 58h72" stroke="#000" stroke-opacity=".08"/>
      <path d="M61 40c-9-15-27-12-19-1 4 4 12 3 19 1z" fill="url(#giftR)"/>
      <path d="M61 40c8-16 27-14 20-3-4 5-12 5-20 3z" fill="url(#giftR)"/>
      <path d="M61 40l-11 10 4 1 7-9zM61 40l9 11 3-2-10-9z" fill="#741330"/>
      <ellipse cx="61" cy="40" rx="5.5" ry="4.2" fill="#b02a52"/>
      <path d="M45 33c3-3 8-3 11 1" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    </svg>
    <span class="gift__badge">10&nbsp;%</span>
  </span>
</button>
<dialog class="promo" id="aktion" aria-labelledby="promo-title" aria-describedby="promo-text">
  <button class="promo__close" type="button" aria-label="Schließen">×</button>
  <span class="promo__glow" aria-hidden="true"></span>
  <p class="promo__badge"><span aria-hidden="true">🎁</span> ${esc(a.badge)}</p>
  <h2 id="promo-title" class="promo__title">${esc(a.titel)}</h2>
  <p id="promo-text" class="promo__text">${esc(a.text)}</p>
  ${a.gueltig ? `<p class="promo__meta">${esc(a.gueltig)}</p>` : ''}
  <div class="promo__actions">
    <a class="btn btn--accent" href="#kontakt" data-anfrage data-aktion="${esc(a.kennwort)}">${esc(a.button)} <span class="btn__dot" aria-hidden="true">→</span></a>
    <button class="promo__copy" type="button" data-copy="${esc(a.kennwort)}">Hinweis kopieren: <b>${esc(a.kennwort)}</b></button>
  </div>
  ${a.bedingungen ? `<p class="promo__small">${esc(a.bedingungen)}</p>` : ''}
</dialog>`;
  })(),

};

let index = readFileSync('src/index.template.html', 'utf8');
for (const [key, value] of Object.entries(html)) index = index.replace(`<!--@${key}-->`, value);
index = index.replace('{{inhaber}}', val(k.inhaber, 'Ihr Vorname Nachname'));

// ───── Impressum & Datenschutz ─────
const page = (title, body) => `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} – alb-it</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#090909">
<link rel="icon" href="logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="nav"><a class="nav__logo" href="./" aria-label="alb-it – zur Startseite"><img src="logo.svg" alt="alb-it" width="64" height="50"></a><span></span><a class="btn btn--ghost nav__cta" href="./">Zur Startseite</a></header>
<main class="legal">
${body}
</main>
<footer class="footer"><div class="footer__bottom"><span>© ${new Date().getFullYear()} alb-it</span><nav aria-label="Rechtliches"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></nav></div><div class="footer__word" aria-hidden="true">alb-it</div></footer>
</body>
</html>
`;
const anschrift = `${val(k.strasse, 'Straße Hausnummer')}<br>${val(k.plz, 'PLZ')} ${esc(k.ort)}`;
const fehlt = !k.inhaber || !k.strasse || !k.plz || !k.email || !k.telefon;
const impressum = page('Impressum', `<h1>Impressum</h1>
${fehlt ? '<p class="note">Vorlage: Gelb markierte Angaben in src/content.js ergänzen und das Impressum vor der Veröffentlichung rechtlich prüfen lassen.</p>' : ''}
<h2>Angaben gemäß § 5 DDG</h2>
<p>${esc(k.firma)}<br>Inhaber: ${val(k.inhaber, 'Vorname Nachname')}<br>${anschrift}</p>
<h2>Kontakt</h2>
<p>Telefon: ${k.telefon ? `<a href="tel:${esc(k.telefon.replace(/[^+\d]/g, ''))}">${esc(k.telefon)}</a>` : todo('Telefonnummer')}<br>E-Mail: ${k.email ? `<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>` : todo('E-Mail-Adresse')}</p>
${k.ustId ? `<h2>Umsatzsteuer-ID</h2>\n<p>Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz:<br>${esc(k.ustId)}</p>` : ''}
<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>${val(k.inhaber, 'Vorname Nachname')}, Anschrift wie oben</p>
<h2>Verbraucherstreitbeilegung</h2>
<p>Ich bin nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
${C.kiHinweis ? `<h2>Hinweis zu KI-generierten Inhalten</h2>\n<p>${esc(C.kiHinweis)}</p>` : ''}
<h2>Konzeptdesigns</h2>
<p>Die auf der Startseite gezeigten Marken sind frei erfunden. Ähnlichkeiten mit tatsächlich existierenden Betrieben sind nicht beabsichtigt.</p>`);
const datenschutz = page('Datenschutz', `<h1>Datenschutz&shy;erklärung</h1>
${fehlt ? '<p class="note">Vorlage: Gelb markierte Angaben in src/content.js ergänzen und die Erklärung vor der Veröffentlichung rechtlich prüfen lassen.</p>' : ''}
<h2>1. Verantwortlicher</h2>
<p>${esc(k.firma)}, ${val(k.inhaber, 'Vorname Nachname')}<br>${anschrift}<br>E-Mail: ${val(k.email, 'E-Mail-Adresse')}</p>
<h2>2. Hosting</h2>
${C.hosting?.anbieter === 'cloudflare'
  ? `<p>Diese Website wird über Cloudflare Pages bereitgestellt (Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA). Beim Aufruf der Seite verarbeitet Cloudflare technisch notwendige Daten (z. B. IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browser), um die Website auszuliefern und vor Angriffen zu schützen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Die Übermittlung in die USA erfolgt auf Grundlage ${todo('EU-U.S. Data Privacy Framework bzw. Standardvertragsklauseln, aktuellen Stand bei Cloudflare prüfen; ggf. Auftragsverarbeitungsvertrag abschließen')}.</p>`
  : `<p>Diese Website wird über GitHub Pages bereitgestellt (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA). Beim Aufruf der Seite verarbeitet GitHub technisch notwendige Daten (z. B. IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, Browser), um die Website auszuliefern und die Sicherheit des Dienstes zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. GitHub ist nach dem EU-U.S. Data Privacy Framework zertifiziert. Die Übermittlung in die USA erfolgt auf dieser Grundlage sowie ergänzend auf Grundlage der EU-Standardvertragsklauseln.</p>`}
${C.hosting?.eigeneDomain ? '<p>Die Domain ist bei der STRATO GmbH, Otto-Ostrowski-Straße 7, 10249 Berlin registriert.</p>' : ''}
<h2>3. Projektanfrage</h2>
<p>Wenn Sie über den Anfrage-Assistenten Kontakt aufnehmen, werden Ihre Antworten sowie Name, optional Betrieb und Telefonnummer oder E-Mail-Adresse über den Dienst Web3Forms (betrieben von Web3Creative, Indien) an mich per E-Mail übermittelt, damit ich Ihre Anfrage bearbeiten kann. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) sowie die Anbahnung eines Vertrags (Art. 6 Abs. 1 lit. b DSGVO). Web3Creative verarbeitet die Daten als Auftragsverarbeiter, auch über Dienstleister in der EU und in Drittländern. Die Übermittlung in Drittländer erfolgt auf Grundlage der EU-Standardvertragsklauseln (Durchführungsbeschluss (EU) 2021/914). Die Daten werden gelöscht, sobald sie nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten bestehen. Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.</p>
<h2>4. Kontakt per E-Mail${k.whatsapp ? ', Telefon oder WhatsApp' : k.telefon ? ' oder Telefon' : ''}</h2>
<p>Wenn Sie mich direkt kontaktieren, verarbeite ich Ihre Angaben zur Bearbeitung der Anfrage. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die Anfrage auf einen Vertrag zielt, sonst mein berechtigtes Interesse an der Beantwortung von Anfragen (Art. 6 Abs. 1 lit. f DSGVO). Die Daten werden gelöscht, sobald die Anfrage erledigt ist und keine gesetzlichen Aufbewahrungspflichten (z. B. für Geschäftsbriefe und Rechnungen nach Handels- und Steuerrecht) entgegenstehen.${k.whatsapp ? ' ' + todo('Hinweis zu WhatsApp (WhatsApp Ireland Ltd.) ergänzen') : ''}</p>
<h2>5. Keine Cookies, kein Tracking</h2>
<p>Diese Website setzt keine Cookies und verwendet keine Analyse- oder Tracking-Dienste. Schriftarten werden direkt von diesem Server geladen, es besteht keine Verbindung zu Google Fonts oder anderen Drittanbietern.</p>
<h2>6. SSL- bzw. TLS-Verschlüsselung</h2>
<p>Diese Website nutzt aus Sicherheitsgründen eine verschlüsselte Verbindung (HTTPS). Sie erkennen sie am Schloss-Symbol in der Adresszeile Ihres Browsers.</p>
<h2>7. Ihre Rechte</h2>
<p>Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20). Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen (Art. 7 Abs. 3 DSGVO). Für Ihre Anliegen genügt eine E-Mail an ${k.email ? esc(k.email) : todo('E-Mail-Adresse')}.</p>
<p><strong>Widerspruchsrecht (Art. 21 DSGVO):</strong> Soweit ich Daten auf Grundlage berechtigter Interessen (Art. 6 Abs. 1 lit. f DSGVO) verarbeite, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen.</p>
<p>Sie haben außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Zuständig für mich ist die Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen (LDI NRW), Kavalleriestraße 2–4, 40213 Düsseldorf.</p>
<p>Stand: ${new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</p>`);

// ───── Ausgabe ─────
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, splitting: true, format: 'esm', outdir: 'dist', target: 'es2020', entryNames: '[name]', chunkNames: 'chunks/[name]-[hash]' });
await build({ entryPoints: ['src/style.css'], bundle: true, minify: true, outfile: 'dist/style.css', external: ['fonts/*'] });
cpSync('public', 'dist', { recursive: true });
// Cache-Busting: neue Version = neuer Dateiname-Zusatz, damit Browser nie alte CSS/JS mit neuem HTML mischen
const v = (f) => createHash('md5').update(readFileSync(f)).digest('hex').slice(0, 8);
const bust = (html) => html
  .replace('href="style.css"', `href="style.css?v=${v('dist/style.css')}"`)
  .replace('src="main.js"', `src="main.js?v=${v('dist/main.js')}"`);
writeFileSync('dist/index.html', bust(index));
writeFileSync('dist/impressum.html', bust(impressum));
writeFileSync('dist/datenschutz.html', bust(datenschutz));
const left = (index.match(/<!--@/g) || []).length;
console.log(left ? `Achtung: ${left} Platzhalter nicht ersetzt` : 'fertig: dist/');
