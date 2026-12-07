// ════════════════════════════════════════════════════════════════
//  ALLE INHALTE DER WEBSITE STEHEN HIER.
//  Texte, Preise, Pakete, Fragen und Kontaktdaten nur in dieser Datei ändern,
//  danach `npm run build` ausführen. Das Design muss dafür nicht angefasst werden.
//  Leere Angaben ('') erscheinen auf der Seite automatisch als gelber Platzhalter.
// ════════════════════════════════════════════════════════════════

// ───────── Hosting (für die Datenschutzerklärung) ─────────
// anbieter: 'github' (GitHub Pages) oder 'cloudflare' (Cloudflare Pages)
// eigeneDomain: true, sobald die Strato-Domain verbunden ist
export const hosting = { anbieter: 'github', eigeneDomain: false };

export const kontakt = {
  firma: 'alb-it',
  inhaber: '',            // z. B. 'Max Mustermann'
  strasse: '',            // z. B. 'Musterstraße 1'
  plz: '',                // z. B. '40210'
  ort: 'Düsseldorf',
  email: '',              // z. B. 'info@alb-it.de'
  telefon: '',            // z. B. '+49 211 1234567'
  whatsapp: '',           // Handynummer, leer lassen = wird nicht angezeigt
  ustId: '',              // USt-IdNr. oder Satz zur Kleinunternehmerregelung
};

// ───────── Anfrage-Formular ─────────
// Kostenlosen Zugangsschlüssel auf https://web3forms.com mit Ihrer E-Mail-Adresse holen und hier eintragen.
// Die Anfragen kommen dann an diese E-Mail-Adresse. Leer = Formular sendet noch nicht.
export const formular = {
  web3formsKey: '',
};

// ───────── Fakten-Kacheln unter dem großen Scroll-Text ─────────
// WICHTIG: Zahlen in der Werbung müssen stimmen und belegbar sein (sonst Abmahnrisiko).
// Ladezeit/Punkte nach dem Launch mit pagespeed.web.dev messen und hier anpassen.
export const fakten = {
  speed: {
    label: 'Geschwindigkeit',
    titel: 'Unter 1,2\u00A0Sek. Ladezeit',
    text: 'Wenn eine Seite länger als 3 Sekunden lädt, springt über die Hälfte der Besucher ab, noch bevor sie Ihr Angebot sehen.',
    quelle: 'Quelle: Google-Studie „The Need for Mobile Speed“ (53 %)',
    punkte: 99, // PageSpeed-Wert für die Anzeige
    status: 'Sofort startklar',
  },
  mobil: {
    label: 'Mobile-First',
    titel: 'Über 60\u00A0% surfen mobil',
    text: 'Die meisten Kunden suchen unterwegs per Smartphone nach Ihrem Betrieb. Jedes Element ist für den Daumen optimiert.',
    quelle: 'Quelle: StatCounter via Statista, mobile Seitenaufrufe weltweit 2025',
  },
  struktur: {
    label: 'Klare Struktur',
    titel: 'Besucher werden zu Kunden',
    text: 'Keine verwirrenden Menüs. Eine klare Nutzerführung leitet Interessenten direkt zum Anruf, zur Terminbuchung oder Anfrage.',
    vorher: 'Unklare Baukasten-Seite',
    nachher: 'Direkte Kontakt-Führung',
    badge: 'Mehr Anfragen', // nur Zahlen eintragen, die Sie belegen können, z. B. aus echten Kundenprojekten
  },
};

// ───────── Pakete (Erstellung der Website) ─────────
export const pakete = [
  {
    name: 'Onepager',
    preis: 'ab 700 €',
    text: 'Alles Wichtige auf einer Seite. Ideal für Cafés, Bars und kleine Betriebe.',
    punkte: ['Eine Seite mit allen Abschnitten', 'Kontakt und Öffnungszeiten', 'Standortkarte (Google oder Apple Maps)', 'Optimiert für alle Geräte'],
  },
  {
    name: 'Kleine Unternehmenswebsite',
    preis: 'ab 1.200 €',
    text: 'Mehrere Unterseiten für Betriebe, die mehr zeigen möchten.',
    punkte: ['Mehrere Unterseiten', 'Individuelles Design', 'Standortkarte (Google oder Apple Maps)', 'Optimiert für alle Geräte'],
  },
  {
    name: 'Professionelle Unternehmenswebsite',
    preis: 'ab 1.800 €',
    text: 'Der volle Auftritt für Makler, Restaurants und Betriebe mit Anspruch.',
    punkte: ['Umfangreiche Seitenstruktur', 'Hochwertiges Design mit Animationen', 'Anfrage- oder Reservierungsformulare', 'Standortkarte (Google oder Apple Maps)'],
    empfehlung: true,
  },
  {
    name: 'Individuelles Projekt',
    preis: 'Preis auf Anfrage',
    text: 'Besondere Funktionen, größere Projekte oder etwas ganz Eigenes.',
    punkte: ['Umfang nach Absprache', 'Sonderfunktionen & Schnittstellen', 'Branding & Logo', 'Persönliche Beratung'],
  },
];

// ───────── Hosting & Betreuung (monatlich, bei jeder Website dabei) ─────────
export const betreuung = {
  titel: 'Hosting & Betreuung',
  preis: 'Monatlich, Preis auf Anfrage',
  text: 'Gehört zu jeder Website dazu. So bleibt Ihre Seite schnell, sicher und aktuell, und Sie müssen sich um nichts Technisches kümmern.',
  enthalten: ['Hosting & SSL-Zertifikat', 'Technische Updates & Sicherheit', 'Kleine Änderungen wie Preise, Öffnungszeiten oder Texte', 'Ein fester Ansprechpartner'],
  nichtEnthalten: 'Neue Seiten, neue Funktionen oder ein komplett neues Design gehören nicht dazu. Das biete ich gern separat an.',
};

// ───────── Zusatzleistung: Sichtbarkeit ─────────
export const zusatz = {
  titel: 'SEO, AEO & GEO',
  preis: '',              // z. B. 'ab 300 €' – leer = gelber Platzhalter
  text: 'Damit Kunden Sie bei Google finden und KI-Suchen wie ChatGPT Ihren Betrieb nennen können. Als eigene Leistung, zu jeder Website buchbar.',
  punkte: ['Google-Unternehmensprofil', 'Lokale Suchbegriffe & Texte', 'Strukturierte Daten für KI-Suchen'],
};

// ───────── Leistungen (Kacheln) ─────────
// bild: web | seo | aeo | host | care | brand | map
export const leistungen = [
  { bild: 'web', breit: true, titel: 'Webdesign & Webentwicklung', text: 'Individuell gestaltet und sauber programmiert. Keine Baukasten-Vorlage, sondern eine Seite, die zu Ihrem Betrieb passt.' },
  { bild: 'map', titel: 'Standortkarte inklusive', text: 'Jede Website zeigt, wo Sie zu finden sind, mit Google Maps oder Apple Maps.' },
  { bild: 'host', titel: 'Hosting & Betreuung', text: 'Server, SSL, Updates und kleine Änderungen wie Preise oder Öffnungszeiten. Monatlich, ohne dass Sie sich kümmern müssen.' },
  { bild: 'aeo', breit: true, titel: 'SEO, AEO & GEO', text: 'Als eigene Leistung: Ich bereite Ihre Seite so auf, dass Google und KI-Suchen wie ChatGPT Ihren Betrieb verstehen und nennen können.' },
  { bild: 'care', halb: true, titel: 'Wartung & technische Betreuung', text: 'Sicherheits-Updates und kleine Anpassungen. Sie schreiben mir kurz, ich kümmere mich darum.' },
  { bild: 'brand', halb: true, titel: 'Branding & digitales Design', text: 'Logo, Farben und Schrift, damit Ihr Auftritt überall einheitlich aussieht, online und auf Papier.' },
];

// ───────── Referenzen / Konzeptdesigns (Akkordeon-Galerie) ─────────
// bild:  Standbild der Karte (Pflicht), z. B. 'konzepte/restaurant.webp'
// video: optional, z. B. 'konzepte/restaurant.mp4' – läuft stumm, sobald man auf die Karte zielt,
//        und öffnet sich beim Klick groß mit Ton und Steuerung (bis zum Ende ansehbar).
//        Ohne video öffnet der Klick das Bild groß.
// videoGross: optional, eine größere/schärfere Fassung nur für die Großansicht (sonst wird `video` genommen).
// link:  optional, z. B. 'https://kunde.de' – zeigt in der Großansicht „Website ansehen“.
// Dateien in den Ordner public/konzepte/ legen. Reihenfolge = Reihenfolge in der Galerie.
export const konzepte = [
  { bild: 'konzepte/lumen.webp', video: 'konzepte/lumen-vorschau.mp4', videoGross: 'konzepte/lumen.mp4', titel: 'Immobilienmakler', untertitel: 'Konzeptdesign · Objektseite „Haus am Waldrand“', alt: 'Konzeptdesign einer Makler-Website: Objektseite Haus am Waldrand' },
  { bild: 'konzepte/restaurant.webp', titel: 'Restaurant', untertitel: 'Konzeptdesign · Speisekarte, Reservierung, Öffnungszeiten', alt: 'Konzeptdesign einer Restaurant-Website' },
  { bild: 'konzepte/bar.webp', titel: 'Bar', untertitel: 'Konzeptdesign · Events, Getränkekarte, Tischreservierung', alt: 'Konzeptdesign einer Bar-Website' },
  { bild: 'konzepte/blaupause.webp', video: 'konzepte/blaupause-vorschau.mp4', videoGross: 'konzepte/blaupause.mp4', titel: 'Café', untertitel: 'Konzeptdesign · Café „Blaupause“', alt: 'Konzeptdesign einer Café-Website: Café Blaupause' },
];

// ───────── Ablauf ─────────
export const ablauf = [
  { titel: 'Kennenlernen', text: 'Wir sprechen über Ihren Betrieb, Ihre Kunden und Ihre Ziele, persönlich oder online. Danach bekommen Sie ein klares Angebot.' },
  { titel: 'Konzept & Design', text: 'Ich lege die Struktur fest und gestalte das Design. Sie sehen den Entwurf, bevor programmiert wird, und können Änderungen wünschen.' },
  { titel: 'Entwicklung', text: 'Ich setze die Seite um, optimiere sie für alle Geräte und teste sie gründlich.' },
  { titel: 'Launch & Betreuung', text: 'Ihre Website geht online. Hosting, Updates und kleine Änderungen übernehme ich auch danach.' },
];

// ───────── Häufige Fragen ─────────
export const faq = [
  { frage: 'Was kostet eine Website bei Ihnen?', antwort: 'Ein Onepager beginnt bei 700 €, eine kleine Unternehmenswebsite bei 1.200 € und eine professionelle Unternehmenswebsite bei 1.800 €. Dazu kommt das monatliche Paket für Hosting & Betreuung. Den genauen Preis bekommen Sie nach unserem ersten Gespräch als klares Angebot.' },
  { frage: 'Warum gehört Hosting & Betreuung immer dazu?', antwort: 'Weil eine Website nicht fertig ist, wenn sie online geht. Ich halte sie technisch aktuell und sicher und ändere Kleinigkeiten wie Preise oder Öffnungszeiten für Sie. So haben Sie nie eine veraltete Seite und immer einen Ansprechpartner. Den monatlichen Preis stimmen wir passend zu Ihrem Projekt ab.' },
  { frage: 'Was ist in der Betreuung enthalten und was nicht?', antwort: 'Enthalten sind Hosting, SSL-Zertifikat, technische Updates und kleine Änderungen wie Preise, Öffnungszeiten oder Texte. Neue Seiten, neue Funktionen oder ein komplett neues Design sind nicht enthalten. Die biete ich gern separat an.' },
  { frage: 'Was bedeutet SEO, AEO & GEO?', antwort: 'SEO sorgt dafür, dass Sie bei Google gefunden werden. AEO und GEO bereiten Ihre Seite so auf, dass KI-Suchen wie ChatGPT oder die KI-Übersicht bei Google Ihren Betrieb verstehen und nennen können. Das ist eine eigene Leistung, die Sie zu jeder Website dazubuchen können. Eine Garantie für Platz 1 kann niemand seriös geben.' },
  { frage: 'Funktioniert meine Website auch auf dem Handy?', antwort: 'Ja, immer. Jede Website wird für Handy, Tablet, Laptop und PC optimiert und auf allen Geräten getestet, bevor sie online geht.' },
  { frage: 'Wie lange dauert es, bis meine Website online ist?', antwort: 'Das hängt vom Umfang ab und davon, wie schnell Texte und Bilder vorliegen. Einen realistischen Zeitplan bekommen Sie zusammen mit dem Angebot.' },
  { frage: 'Arbeiten Sie nur in Düsseldorf?', antwort: 'Ich sitze in Düsseldorf und treffe Kunden aus der Umgebung gern persönlich. Nach Absprache arbeite ich auch komplett online mit Betrieben aus ganz Deutschland.' },
];

// ───────── Projektanfrage (6 Klick-Seiten, danach Kontaktdaten) ─────────
// mehrfach: true = mehrere Antworten möglich
export const fragen = [
  { id: 'paket', titel: 'Welches Paket interessiert Sie?', antworten: ['Onepager', 'Kleine Unternehmenswebsite', 'Professionelle Unternehmenswebsite', 'Individuelles Projekt', 'Weiß ich noch nicht'] },
  { id: 'branche', titel: 'In welchem Bereich ist Ihr Betrieb?', antworten: ['Immobilien', 'Restaurant', 'Bar oder Café', 'Handwerk', 'Dienstleistung & Praxis', 'Etwas anderes'] },
  { id: 'neukunden', titel: 'Möchten Sie mit der Website neue Kunden gewinnen?', hinweis: 'Dann plane ich die Seite so, dass aus Besuchern Anfragen werden.', antworten: ['Ja, das ist das wichtigste Ziel', 'Ja, aber vor allem soll sie professionell aussehen', 'Nein, sie soll vor allem informieren'] },
  { id: 'kunden_heute', titel: 'Wie finden neue Kunden heute zu Ihnen?', mehrfach: true, antworten: ['Empfehlungen', 'Google', 'Instagram oder Facebook', 'Laufkundschaft', 'Portale (z. B. Immobilienportale, Lieferdienste)', 'Bisher kaum neue Kunden'] },
  { id: 'funktionen', titel: 'Was soll Ihre Website können?', mehrfach: true, antworten: ['Anfragen über ein Formular', 'Reservierung oder Termine', 'Speisekarte oder Angebote zeigen', 'Immobilien oder Projekte zeigen', 'Bei Google gefunden werden (SEO)', 'Weiß ich noch nicht'] },
  { id: 'zeitraum', titel: 'Wann soll die Website online sein?', antworten: ['So bald wie möglich', 'In den nächsten 1–2 Monaten', 'Später, ich informiere mich erst'] },
];

// ───────── Aktion: Geschenk unten rechts + Pop-up ─────────
// aktiv: false blendet Geschenk und Pop-up komplett aus.
// gueltig / bedingungen: leer lassen = wird nicht angezeigt.
export const aktion = {
  aktiv: true,
  badge: 'Weihnachts-Special',
  titel: '10 % Rabatt für Sie & Ihren Freund',
  text: 'Bringen Sie einen Freund, Bekannten oder Geschäftspartner für eine neue Website zu mir und sichern Sie sich 10 % Rabatt auf Ihr eigenes Projekt. Einfach bei der Anfrage kurz den Namen nennen.',
  button: 'Anfrage mit 10 %-Bonus starten',
  kennwort: 'Weihnachts-Empfehlung 10 %',
  gueltig: '',      // z. B. 'Gültig für Anfragen bis 31.01.2027'
  bedingungen: '',  // z. B. 'Gilt auf den Preis der Website-Erstellung, nicht auf Hosting & Betreuung.'
};
