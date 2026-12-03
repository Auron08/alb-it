# Alb-IT – Website

Eigene Website für **Alb-IT**, ein IT-Gewerbe (Webdesign) in **Düsseldorf und Umgebung**, online nach Absprache.
Sprache der Seite: Deutsch, Kunden werden gesiezt.

## Oberste Regel: nichts fälschen, nichts Illegales

Jeder Text auf der Seite muss wahr und rechtlich sauber sein. Das ist dem Inhaber sehr wichtig.

- Erlaubt: „Hintergrund im Informatikstudium“, „Praxiserfahrung bei einem IT-Dienstleister“.
- Nicht erlaubt: akademische Grade (B.Sc., Diplom-Informatiker usw., § 132a StGB), „abgeschlossenes Studium“,
  „studierter Informatiker“, „langjährige Erfahrung“, Berufsbezeichnungen, die er nicht hatte,
  Firmenname des IT-Dienstleisters ohne dessen Zustimmung.
- Keine erfundenen Kundenlogos, Bewertungen, Referenzen, Zahlen oder Auszeichnungen.
- Keine nachgebauten Markenprodukte (z. B. kein MacBook-Nachbau). Der 3D-Laptop ist frei erfunden.
- Im Zweifel vorsichtiger formulieren und nachfragen.

## Leistungen

1. Webdesign & Webentwicklung
2. SEO & Google-Sichtbarkeit
3. AEO & GEO (Sichtbarkeit in KI-Suchen wie ChatGPT oder Google AI Overviews)
4. Hosting & Domains
5. Wartung & technische Betreuung
6. Branding & digitales Design

Alle Websites sind für Handy, Tablet, Laptop und PC optimiert (gutes Verkaufsargument).

## Pakete

- Onepager: ab 700 €
- Kleine Unternehmenswebsite: ab 1.200 €
- Professionelle Unternehmenswebsite: ab 1.800 €
- Individuelle Projekte: Preis auf Anfrage

Intern: Zu jeder Website gehören immer Hosting und Wartung zu einem individuellen Preis; die Website allein
wird nicht verkauft. Nur erwähnen, wenn nötig. In der Scroll-Geschichte wird das über den Schritt
„Hosting & Wartung“ ganz natürlich sichtbar.

## Design

- Bordeaux `#8F1838` (Akzente, Buttons), Schwarz `#090909` (Hintergrund), Silber `#D8D8D8` (Text, Details)
- Logo: `public/logo.svg` (transparent, für dunklen Hintergrund). Original-Screenshot: `../logo.png`.
- Stil: dunkel, ruhig, edel, professionell. Bordeaux nur als Akzent. Kurze Texte.
- Schrift: Archivo (variabel, selbst gehostet über @fontsource). Überschriften breit (wdth 110–115) und kräftig.
- Der Inhaber will ausdrücklich, dass die Seite NICHT nach KI-Vorlage aussieht. Deshalb vermeiden:
  Großbuchstaben-Zeilen über Überschriften, ein farbig hervorgehobenes Wort pro Überschrift,
  „A · B“-Trennpunkte, Glas-Karten, Einblend-Animation auf jedem Abschnitt, Creme+Serif-Look,
  allgemeine Werbesprache. Texte in Ich-Form, konkret und schlicht.
- „Echt“ statt künstlich: Laptop in Aluminium auf einer Tischfläche mit Schatten, kein Schweben, kein Leuchten.
  Unter der Geschichte echte Inhalte (Leistungen, Pakete, Über mich, Kontakt, Fußzeile) in hellen und dunklen Bereichen.
  Vorbild des Inhabers: seine eigene Seite auron08.github.io/cmb-immobilien (wirkt durch echte Fotos/Videos).
  Offen: eigene Fotos (Platzhalter in „Über mich“), Zustimmung von CMB, bevor die Seite als Referenz gezeigt wird.
- Muster-Website auf den Geräten: „Tischlerei Mustermann“ (erkennbarer Platzhalter, `src/scene/demoSite.js`).
- Referenz, die in die Richtung geht: schettler-und-schmehl.de (aber mit mehr Bewegung / Wow).
- Keine Google Fonts, kein Tracking, keine Cookies (Datenschutz, kein Cookie-Banner nötig).

## Konzept: Scroll-Geschichte mit Laptop

Der Kunde soll beim Scrollen sehen, wie eine Website entsteht, und so verstehen, warum sie ihren Preis hat.

1. Geschlossener Laptop mit Logo, Überschrift „Websites, die für Sie arbeiten.“ ✅
2. Laptop öffnet sich, Logo auf dem Bildschirm ✅
3. Kamera fährt in den Bildschirm, dort entsteht Schritt für Schritt eine Website:
   - Schritt 1 · Struktur (Wireframe) ✅
   - Schritt 1 Struktur ✅, Schritt 2 Design ✅
   - Schritt 3 Alle Geräte ✅ (Kamera fährt heraus, 3D-Tablet und -Handy kommen dazu)
   - Schritt 4 Google: Google-Ergebnis rutscht auf Platz 1 ⏳ als Nächstes
   - AEO & GEO: KI-Antwort nennt die Firma
   - Hosting & Wartung: Schloss, Status „online“
4. Kamera fährt heraus, fertige Website auf dem Laptop, darunter die Pakete.
5. Danach: Leistungen, Pakete, Über mich, Kontakt, Impressum, Datenschutz.

Regeln: ruhige Bewegungen, ca. 6–8 Scroll-Bewegungen insgesamt, „Animation überspringen“-Link,
leichtere Version auf dem Handy, ruhige Version bei `prefers-reduced-motion`, Seite muss schnell laden
(eigenes SEO!). Text zuerst, 3D wird nachgeladen.

## Technik

- Vite (Build), Three.js (3D), GSAP + ScrollTrigger (Scroll-Animationen), Lenis (weiches Scrollen)
- `index.html` – Inhalt und Abschnitte
- `src/main.js` – Lenis, Text-Animationen, lädt die 3D-Szene nach
- `src/scene/laptop.js` – 3D-Laptop, Kamerafahrt, Bildschirminhalt (2D-Canvas als Textur).
  Stationen der Kamerafahrt stehen in `buildKeyframes()` als `at` = gescrollte Bildschirmhöhen;
  jeder neue Schritt braucht eine neue `.beat.step`-Sektion (120vh) in `index.html` und neue Stationen.
- `src/styles/main.css` – Styles
- `public/` – Dateien, die unverändert ausgeliefert werden (Logo)
- `_archiv/` – erster Entwurf als Einzeldatei (nicht im Git)

Befehle: `npm install`, `npm run dev` (lokale Vorschau), `npm run build` (fertige Seite in `dist/`).

## Projektanfrage

- `src/anfrage.js`: Fenster mit höchstens 5 Klick-Fragen (Paket, Branche, bestehende Website, Zeitraum,
  Kontaktweg), danach Name + Telefon oder E-Mail + Einwilligung. Der Inhaber will ausdrücklich nicht mehr
  als 5 Fragen, sonst springen Kunden ab.
- Öffnet sich über alles mit `data-anfrage` (Paket-Karten setzen das Paket vor).
- Versand über Netlify Forms (verstecktes Formular `projektanfrage` in `index.html`). Funktioniert erst online
  auf Netlify, lokal kommt die Fehlermeldung. In Netlify unter Forms die E-Mail-Benachrichtigung einschalten.
- Datenschutzerklärung muss die Anfrage und Netlify Forms erwähnen.

## Git

- Git ist unter `%LOCALAPPDATA%\Programs\Git\cmd\git.exe` installiert (in alten Terminals evtl. noch nicht im PATH).
- Repository liegt in diesem Ordner, Branch `main`. Absenderangabe nur lokal: „Alb-IT“ / alb-it@localhost.
- Der Ordner liegt in OneDrive; dabei wurde schon einmal `index.html` beim Speichern abgeschnitten.
  Nach größeren Änderungen committen.

## Hosting

- Code: privates GitHub-Repository (kostenlos). GitHub Pages passt nicht (privat + kommerziell).
- Hosting: Netlify Free (private Repos und kommerzielle Nutzung erlaubt), Konfiguration in `netlify.toml`.
- Domain bei Strato: A-Eintrag `@` → `75.2.60.5`, CNAME `www` → `<seite>.netlify.app`; www als Hauptadresse.
- Netlify (US-Anbieter) muss in der Datenschutzerklärung stehen. Impressum ist Pflicht (Gewerbe in DE).

## Noch offen

- E-Mail-Adresse (folgt), Telefon/WhatsApp optional
- Impressumsdaten (Name, Anschrift)
- Domain bei Strato vorhanden oder noch kaufen?
