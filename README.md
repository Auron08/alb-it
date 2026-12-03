# Alb-IT – Website

## Lokal ansehen

Einmalig (installiert die Bibliotheken in `node_modules/`):

```
npm install
```

Vorschau starten (aktualisiert sich bei jeder Änderung automatisch):

```
npm run dev
```

Dann im Browser `http://localhost:5173` öffnen.

## Fertige Seite bauen

```
npm run build
```

Das Ergebnis liegt in `dist/`. Netlify macht diesen Schritt später automatisch.

## Online stellen (Kurzfassung)

1. Privates Repository auf GitHub anlegen und diesen Ordner hochladen.
2. Bei Netlify mit GitHub anmelden → „Add new site“ → „Import an existing project“ → Repository wählen.
   Die Einstellungen kommen automatisch aus `netlify.toml`.
3. In Netlify unter „Domain management“ die eigene Domain hinzufügen (`www.…` als Hauptadresse).
4. Bei Strato in den DNS-Einstellungen:
   - A-Eintrag für `@` → `75.2.60.5`
   - CNAME für `www` → `<name>.netlify.app`
5. HTTPS stellt Netlify danach automatisch bereit.

Eine ausführliche Anleitung folgt, wenn die Seite fertig ist.
