# alb-it – Website

Statische Website (HTML, CSS, JavaScript). Hosting: Cloudflare Pages, Domain: Strato, Formular: Web3Forms. 3D-Logo mit Three.js, Scroll-Animationen mit GSAP und Lenis.
Schriften liegen lokal in `public/fonts`. Es gibt kein Google Fonts, kein Tracking und keine Cookies, deshalb ist kein Cookie-Banner nötig.

## Inhalte ändern (das Wichtigste)
**Alle Texte, Preise, Pakete, Leistungen, Fragen und Kontaktdaten stehen in `src/content.js`.**
Dort ändern, dann `npm run build`. Leere Angaben erscheinen automatisch als gelber Platzhalter.

- Konzeptdesigns (Akkordeon-Galerie): Bilder oder Videos in `public/konzepte/` legen und in `src/content.js`
  unter `konzepte` eintragen. Endet die Datei auf `.mp4` oder `.webm`, läuft sie automatisch als Video
  (stumm, in Schleife). Tipp für Videos: 16:10 oder 16:9, max. ca. 10 Sekunden, unter 5 MB, ohne Ton.
  Die HTML-Dateien in `konzepte/` sind nur die Vorlagen, aus denen die jetzigen Bilder entstanden sind.
- Anfrage-Assistent: Fragen in `src/content.js` unter `fragen` (6 Klick-Seiten, danach Kontaktdaten).
- Impressum und Datenschutz werden beim Bauen aus den Kontaktdaten erzeugt.

## Ordner
- `src/content.js` – alle Inhalte
- `src/index.template.html` – Aufbau der Startseite
- `public/konzepte/` – Bilder/Videos fürs Karussell, `konzepte/` – HTML-Vorlagen der Entwürfe
- `src/accordion.js` – Akkordeon-Galerie, `src/liquid.js` – flüssiger Hintergrund, `src/shiny.js` – Glanz-Text
- `src/style.css` – Design (Farben oben unter `:root`)
- `src/main.js` – Animationen, `src/scene.js` – 3D-Logo, `src/anfrage.js` – Anfrage-Assistent
- `public/` – Logo und Schriften
- `dist/` – fertig gebaute Seite (dieser Ordner geht online, wird bei jedem Build neu erzeugt)

## Befehle
```
npm install
npm run build    # baut dist/
npm run dev      # baut und startet eine lokale Vorschau
```

## Phase 1: Code privat auf GitHub (jetzt)
1. Auf GitHub ein neues **privates** Repository anlegen (z. B. `alb-it-website`).
2. Im Ordner `alb-it-2026` in PowerShell:
   ```
   git init
   git add .
   git commit -m "alb-it Website"
   git branch -M main
   git remote add origin https://github.com/DEIN-NAME/alb-it-website.git
   git push -u origin main
   ```
3. Bei jeder Änderung danach nur noch: `git add .`, `git commit -m "was geändert"`, `git push`.

Die Seite ist in dieser Phase noch nicht öffentlich. Ansehen kannst du sie mit `npm run dev`.

## Öffentlich über GitHub Pages (aktuell)
Die Datei `.github/workflows/pages.yml` baut die Seite bei jedem `git push` automatisch und veröffentlicht sie.
1. Repository öffentlich machen: GitHub → Repository → **Settings** → ganz unten „Danger Zone“ → **Change visibility** → Public.
   (GitHub Pages ist mit dem kostenlosen Konto nur für öffentliche Repositories verfügbar. Der Code ist dann für alle sichtbar.)
2. **Settings → Pages → Build and deployment → Source: „GitHub Actions“** wählen.
3. `git push` → unter **Actions** läuft „Website veröffentlichen“ (ca. 1–2 Minuten).
4. Adresse: https://auron08.github.io/alb-it/
5. In `src/content.js` steht `hosting.anbieter: 'github'`. Wechselst du später zu Cloudflare, dort `'cloudflare'` eintragen.

## Phase 2: Online gehen mit Cloudflare Pages + Strato-Domain (wenn alles fertig ist)
1. **Formular:** Auf https://web3forms.com mit deiner E-Mail-Adresse einen kostenlosen Schlüssel holen
   und in `src/content.js` bei `formular.web3formsKey` eintragen.
2. **Cloudflare:** Kostenloses Konto anlegen → Workers & Pages → Create → Pages → „Connect to Git“
   → GitHub verbinden → Repository `alb-it-website` wählen.
   - Build command: `npm run build`
   - Build output directory: `dist`
3. **Domain bei Strato verbinden:** In Cloudflare unter „Custom domains“ die Domain eintragen.
   Cloudflare zeigt dir die nötigen DNS-Einträge an, die setzt du im Strato-Kundenmenü.
   Für `www` ist das meist ein CNAME auf `<projekt>.pages.dev`.
   Für die Domain ohne `www` verlangt Cloudflare in der Regel, dass die Nameserver der Domain zu Cloudflare zeigen.
   Strato erlaubt das Ändern der Nameserver. Alternativ leitest du die Domain ohne `www` bei Strato auf `www` weiter.
   Genaue Schritte bitte beim Einrichten in der aktuellen Cloudflare-Anleitung prüfen.
4. Ab dann geht jede Änderung mit `git push` nach etwa einer Minute automatisch live.

## Noch offen (gelb markiert)
- Web3Forms-Schlüssel (`src/content.js` unter `formular`)
- Name, Anschrift, E-Mail, Telefon, WhatsApp, USt-Angabe (in `src/content.js` unter `kontakt`)
- Preis für SEO, AEO & GEO (`src/content.js` unter `zusatz`)
- Foto für „Über mich“ (`.ph-portrait` in `index.html` durch ein `<img>` ersetzen)
