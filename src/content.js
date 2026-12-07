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

// ───────── Menü oben rechts (StaggeredMenu) ─────────
export const menue = [
  { label: 'Start', link: './', aria: 'Zur Startseite' },
  { label: 'Beispiele', link: '#arbeiten', aria: 'Zu den Beispielen' },
  { label: 'Leistungen', link: '#leistungen', aria: 'Zu den Leistungen' },
  { label: 'Preise', link: '#pakete', aria: 'Zu den Preisen' },
  { label: 'Über uns', link: '#ueber', aria: 'Über uns' },
  { label: 'Kontakt', link: '#kontakt', aria: 'Zum Kontakt' },
];
// Social-Media-Links im Menü. Leer = Bereich wird ausgeblendet.
// Beispiel: { label: 'Instagram', link: 'https://instagram.com/…' }
export const social = [];

// ───────── Hinweis zu KI-Bildern (EU-KI-Verordnung, Art. 50) ─────────
// Erscheint unter den Beispielen und im Impressum. Leer lassen = wird nicht angezeigt.
// ───────── Hinweis unter den Preisen (Preisangabenverordnung) ─────────
// Kleinunternehmer: kein „inkl. MwSt.“, sondern Hinweis auf § 19 UStG.
export const preisHinweis = 'Alle Preise sind Endpreise. Gemäß § 19 UStG (Kleinunternehmerregelung) wird keine Umsatzsteuer berechnet und ausgewiesen.';

export const kiHinweis = 'Einige Bilder und Videos der Konzeptdesigns wurden mit Hilfe künstlicher Intelligenz (KI) erstellt oder bearbeitet.';

export const kontakt = {
  firma: 'alb-it',
  inhaber: 'Auron Muharemi',
  strasse: 'Mindener Straße 113',
  plz: '40227',
  ort: 'Düsseldorf',
  email: 'alb.it@outlook.de',
  telefon: '+49 172 7551959',
  whatsapp: '',           // Handynummer, leer lassen = wird nicht angezeigt
  ustId: '',              // USt-IdNr. eintragen, sobald sie da ist. Leer = Abschnitt wird im Impressum ausgeblendet (Pflicht nur, wenn vorhanden).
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
    label: 'Fürs Handy gebaut',
    titel: 'Über 60\u00A0% surfen mobil',
    text: 'Die meisten Kunden suchen unterwegs nach Ihrem Betrieb. Deshalb plane ich jede Seite zuerst fürs Smartphone: gut lesbar, Anruf mit einem Tipp.',
    quelle: 'Quelle: StatCounter via Statista, mobile Seitenaufrufe weltweit 2025',
  },
  struktur: {
    label: 'Klare Struktur',
    titel: 'Besucher werden zu Kunden',
    text: 'Besucher finden schnell, was sie suchen, und kommen mit einem Klick zu Anruf, Termin oder Anfrage.',
    vorher: 'Unklare Baukasten-Seite',
    nachher: 'Direkte Kontakt-Führung',
    badge: 'Mehr Anfragen', // nur Zahlen eintragen, die Sie belegen können, z. B. aus echten Kundenprojekten
  },
};

// ───────── Pakete (Erstellung der Website) ─────────
export const pakete = [
  {
    name: 'Onepager',
    preis: 'ab 699 €',
    text: 'Alles Wichtige auf einer Seite. Ideal für Cafés, Bars und kleine Betriebe.',
    punkte: ['Eine Seite mit allen Abschnitten', 'Kontakt und Öffnungszeiten', 'Standortkarte (Google oder Apple Maps)', 'Optimiert für alle Geräte'],
  },
  {
    name: 'Kleine Unternehmenswebsite',
    preis: 'ab 1.199 €',
    text: 'Drei bis vier Unterseiten für Betriebe, die mehr zeigen möchten.',
    punkte: ['3 bis 4 Unterseiten', 'Individuelles Design', 'Standortkarte (Google oder Apple Maps)', 'Optimiert für alle Geräte'],
  },
  {
    name: 'Professionelle Unternehmenswebsite',
    preis: 'ab 1.799 €',
    text: 'Der volle Auftritt für Makler, Restaurants und Betriebe mit Anspruch.',
    punkte: ['Ab 4 Unterseiten', 'Hochwertiges Design mit Animationen', 'Anfrage- oder Reservierungsformulare', 'Standortkarte (Google oder Apple Maps)'],
    empfehlung: true,
  },
  {
    name: 'Individuelles Projekt',
    preis: 'Preis auf Anfrage',
    text: 'Für alles, was über eine klassische Website hinausgeht.',
    punkte: ['Seitenanzahl nach Wunsch', '3D-Elemente & bewegte Hintergründe', 'Social Media mit Videos einbinden', 'Schnittstellen nach Wunsch, z.\u00A0B. Immowelt', 'Klick-Kontaktformulare & interaktive Buttons', 'Einrichtung vor Ort nach Vereinbarung'],
  },
];

// ───────── Hosting & Betreuung (monatlich, bei jeder Website dabei) ─────────
export const betreuung = {
  titel: 'Hosting & Betreuung',
  preis: 'ab 149 € monatlich',
  text: 'Gehört zu jeder Website dazu. So bleibt Ihre Seite schnell, sicher und aktuell, und Sie müssen sich um nichts Technisches kümmern.',
  enthalten: ['Hosting & SSL-Zertifikat', 'Technische Updates & Sicherheit', 'Kleine Änderungen wie Preise, Öffnungszeiten oder Texte', 'Ein fester Ansprechpartner'],
  nichtEnthalten: 'Neue Seiten, neue Funktionen oder ein komplett neues Design gehören nicht dazu. Das biete ich gern separat an.',
};

// ───────── Zusatzleistungen (monatlich, frei dazubuchbar) ─────────
export const zusaetze = [
  {
    titel: 'SEO, AEO & GEO',
    formular: 'seo',
    preis: 'ab 99 € monatlich',
    text: 'Damit Kunden Sie bei Google finden und KI-Suchen wie ChatGPT Ihren Betrieb nennen. Der genaue Preis richtet sich nach Ihrer Website.',
    punkte: ['Google-Unternehmensprofil', 'Lokale Suchbegriffe & Texte', 'Strukturierte Daten für KI-Suchen'],
  },
  {
    titel: 'Ihre Website als Video',
    formular: 'video',
    preis: 'ab 25 € monatlich',
    zusatzPreis: 'zzgl. einmaliger Einrichtung nach Umfang',
    text: 'Ihre Website als laufendes Video für den Fernseher im Büro, im Schaufenster oder im Wartebereich.',
    punkte: ['Im Design Ihrer Website', 'Für Fernseher & Bildschirme vor Ort'],
  },
  {
    titel: 'Roomtour-Video',
    formular: 'roomtour',
    preis: 'ab 49 € monatlich',
    text: 'Aus Ihren Fotos wird ein Video wie ein Rundgang durch die Räume. Ideal für Ferienwohnungen, Airbnb-Unterkünfte und Immobilien.',
    punkte: ['Aus Ihren vorhandenen Fotos', 'Wirkt wie ein Durchflug durch die Räume'],
  },
];

// ───────── Leistungen (Kacheln) ─────────
// bild: web | seo | aeo | host | care | brand | map | form | tv | tour
// breit: 2/3 Breite · halb: 1/2 Breite · voll: ganze Breite
export const leistungen = [
  { bild: 'web', breit: true, titel: 'Webdesign & Webentwicklung', text: 'Individuell gestaltet und sauber programmiert, ohne Baukasten. Die Seite passt zu Ihrem Betrieb und lädt schnell.' },
  { bild: 'map', titel: 'Standortkarte inklusive', text: 'Jede Website zeigt Ihren Standort mit Google Maps oder Apple Maps.' },
  { bild: 'host', halb: true, titel: 'Hosting, Wartung & Betreuung', text: 'Server, SSL, Sicherheits-Updates und kleine Änderungen wie Preise oder Öffnungszeiten. Sie schreiben mir kurz, ich kümmere mich.' },
  { bild: 'form', halb: true, titel: 'Kontaktformular zum Durchklicken', text: 'Statt eines langen Formulars beantworten Interessenten ein paar Fragen per Klick. Das geht schnell und macht die Anfrage leicht, ein Vorteil gegenüber Seiten mit langen Formularen.' },
  { bild: 'aeo', titel: 'SEO, AEO & GEO', text: 'Ab 99 € monatlich: Ich bereite Ihre Seite so auf, dass Google und KI-Suchen wie ChatGPT Ihren Betrieb finden und richtig beschreiben.' },
  { bild: 'tv', titel: 'Website als Video', text: 'Ab 25 € monatlich: Ihre Website als Video für den Fernseher im Büro oder im Schaufenster.' },
  { bild: 'tour', titel: 'Roomtour-Video', text: 'Ab 49 € monatlich: Aus Fotos Ihrer Unterkunft oder Immobilie wird ein Video wie ein Rundgang.' },
  { bild: 'brand', voll: true, titel: 'Branding & Design', text: 'Logo, Farben und Schrift, damit Ihr Auftritt online und auf Papier einheitlich aussieht.' },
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
  { bild: 'konzepte/blaupause.webp', video: 'konzepte/blaupause-vorschau.mp4', videoGross: 'konzepte/blaupause.mp4', titel: 'Café', untertitel: 'Konzeptdesign · Café „Blaupause“', alt: 'Konzeptdesign einer Café-Website: Café Blaupause' },
  { bild: 'konzepte/restaurant.webp', titel: 'Restaurant', untertitel: 'Konzeptdesign · Speisekarte, Reservierung, Öffnungszeiten', alt: 'Konzeptdesign einer Restaurant-Website' },
  { bild: 'konzepte/bar.webp', titel: 'Bar', untertitel: 'Konzeptdesign · Events, Getränkekarte, Tischreservierung', alt: 'Konzeptdesign einer Bar-Website' },
];

// ───────── Ablauf ─────────
export const ablauf = [
  { titel: 'Kennenlernen', text: 'Wir sprechen über Ihren Betrieb und Ihre Ziele, persönlich oder online. Danach bekommen Sie ein schriftliches Angebot.' },
  { titel: 'Konzept & Design', text: 'Sie sehen den Entwurf, bevor programmiert wird, und können Änderungen wünschen.' },
  { titel: 'Entwicklung', text: 'Ich programmiere die Seite und teste sie auf allen Geräten.' },
  { titel: 'Launch & Betreuung', text: 'Ihre Website geht online. Danach kümmere ich mich um Hosting und Pflege.' },
];

// ───────── Häufige Fragen ─────────
export const faq = [
  { frage: 'Warum gehört Hosting & Betreuung immer dazu?', antwort: 'Weil eine Website nach dem Start gepflegt werden muss. Ich halte sie technisch aktuell und sicher und ändere Kleinigkeiten wie Preise, Öffnungszeiten oder Texte für Sie. Neue Seiten, neue Funktionen oder ein neues Design sind nicht enthalten, die biete ich separat an. Die Betreuung beginnt ab 149 € im Monat, der genaue Preis richtet sich nach Ihrem Projekt.' },
  { frage: 'Was brauchen Sie von mir?', antwort: 'Vor allem Ihre Inhalte: Texte, Bilder, Öffnungszeiten und Kontaktdaten. Was noch fehlt, klären wir im ersten Gespräch.' },
  { frage: 'Wie lange dauert es, bis meine Website online ist?', antwort: 'Das hängt vom Umfang ab und davon, wie schnell Texte und Bilder vorliegen. Einen realistischen Zeitplan bekommen Sie zusammen mit dem Angebot.' },
  { frage: 'Können Sie Platz 1 bei Google garantieren?', antwort: 'Nein, das kann niemand seriös versprechen. Mit SEO, AEO & GEO sorge ich dafür, dass Google und KI-Suchen Ihren Betrieb gut verstehen und finden. Das ist eine eigene Leistung.' },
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
  bis: '2027-01-31',  // letzter Tag der Aktion. Danach blendet sich das Geschenk automatisch aus.
  badge: 'Weihnachts-Special',
  titel: '10 % Rabatt für Sie & Ihren Freund',
  text: 'Empfehlen Sie alb-it einem Freund, Bekannten oder Geschäftspartner für eine neue Website: Sie beide erhalten 10 % Rabatt auf die Erstellung Ihrer Website. Nennen Sie bei der Anfrage einfach kurz den Namen.',
  button: 'Anfrage mit 10 %-Bonus starten',
  kennwort: 'Weihnachts-Empfehlung 10 %',
  gueltig: 'Gültig für Aufträge, die bis zum 31.01.2027 erteilt werden.',
  bedingungen: 'Bedingungen: Der Rabatt gilt nur auf den Preis der Website-Erstellung, nicht auf Hosting & Betreuung oder monatliche Zusatzleistungen. Beide erhalten den Rabatt, sobald auch die empfohlene Person einen Auftrag erteilt. Nicht mit anderen Rabatten kombinierbar.',
};

// ───────── Weitere Anfrage-Formulare (Klick-Fragen) ─────────
// Jede Antwort kann ein Text sein oder { label: '…', weiter: 'website' }.
// weiter: 'website' = danach folgen zusätzlich die Fragen für eine neue Website (oben unter `fragen`),
// und beide Antworten kommen zusammen in einer E-Mail an.
const zeitraum = ['So bald wie möglich', 'In den nächsten 2–4 Wochen', 'In 1–2 Monaten', 'Kein fester Termin'];
export const formulare = {
  seo: {
    titel: 'SEO, AEO & GEO',
    fragen: [
      { id: 'ziel', titel: 'Was ist Ihnen am wichtigsten?', mehrfach: true, antworten: ['Bei Google gefunden werden', 'Mehr Anfragen über die Website', 'In KI-Antworten wie ChatGPT genannt werden', 'Vor der Konkurrenz stehen', 'Besseres Google-Unternehmensprofil'] },
      { id: 'region', titel: 'Wo sollen neue Kunden Sie finden?', antworten: ['In Düsseldorf', 'Düsseldorf und Umgebung', 'In ganz NRW', 'Deutschlandweit'] },
      { id: 'branche', titel: 'In welchem Bereich ist Ihr Betrieb?', antworten: ['Immobilien', 'Restaurant', 'Bar oder Café', 'Handwerk', 'Dienstleistung & Praxis', 'Etwas anderes'] },
      { id: 'website', titel: 'Haben Sie schon eine Website?', antworten: ['Ja, von alb-it', 'Ja, von jemand anderem', { label: 'Nein, bitte inklusive neuer Website', weiter: 'website' }] },
      { id: 'profil', titel: 'Haben Sie ein Google-Unternehmensprofil?', hinweis: 'Das ist der Eintrag mit Karte, Öffnungszeiten und Bewertungen bei Google.', antworten: ['Ja', 'Nein', 'Weiß ich nicht'] },
      { id: 'start', titel: 'Wann möchten Sie starten?', antworten: ['So bald wie möglich', 'In den nächsten 1–2 Monaten', 'Später, ich informiere mich erst'] },
    ],
  },
  video: {
    titel: 'Website als Video',
    fragen: [
      { id: 'website', titel: 'Haben Sie bereits eine Website?', antworten: ['Ja, die soll als Video laufen', { label: 'Nein, bitte inklusive neuer Website', weiter: 'website' }] },
      { id: 'ort', titel: 'Wo soll das Video laufen?', mehrfach: true, antworten: ['Fernseher im Büro', 'Schaufenster', 'Wartebereich', 'Messe oder Veranstaltung', 'Etwas anderes'] },
      { id: 'aktualisierung', titel: 'Soll das Video bei Änderungen aktualisiert werden?', antworten: ['Ja, regelmäßig', 'Nur bei Bedarf', 'Weiß ich noch nicht'] },
      { id: 'termin', titel: 'Bis wann brauchen Sie das Video?', antworten: zeitraum },
    ],
  },
  roomtour: {
    titel: 'Roomtour-Video',
    fragen: [
      { id: 'objekt', titel: 'Was soll im Video zu sehen sein?', antworten: ['Ferienwohnung oder Airbnb', 'Immobilie zum Verkauf oder zur Miete', 'Hotel oder Pension', 'Büro oder Praxis', 'Etwas anderes'] },
      { id: 'raeume', titel: 'Wie viele Räume ungefähr?', antworten: ['1–2', '3–4', '5–7', 'Mehr als 7'] },
      { id: 'fotos', titel: 'Haben Sie schon Fotos der Räume?', hinweis: 'Aus Ihren Fotos entsteht das Video, wie ein Rundgang durch die Räume.', antworten: ['Ja, gute Fotos sind da', 'Ja, aber eher Handyfotos', 'Nein, noch keine'] },
      { id: 'kanal', titel: 'Wo soll das Video gezeigt werden?', mehrfach: true, antworten: ['Airbnb oder Booking', 'Eigene Website', 'Instagram oder Social Media', 'Immobilienportale'] },
      { id: 'termin', titel: 'Bis wann brauchen Sie das Video?', antworten: zeitraum },
    ],
  },
};
