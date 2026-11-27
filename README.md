# Mathe Kickstart

Mathe wieder sicher: kurze Einstufung, persönlicher Kurs, Verstehen und Üben in kleinen Schritten.
Inoffiziell, von Studierenden für Studierende.

**Online:** https://ilja-kai-health.github.io/mathe-kickstart/

Der Fortschritt bleibt im eigenen Browser gespeichert. Über „Fortschritt sichern“ im Menü gibt es einen Code,
mit dem man den Stand sichern oder aufs Handy mitnehmen kann. Tipp fürs iPhone: Seite über „Teilen → Zum Home-Bildschirm“ ablegen.

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/core.js` | Zufall, exakte Brüche, Formel-Parser, Antwortprüfung |
| `src/topics0–3.js` | 14 Themen: Lernkarten + Aufgaben-Generatoren |
| `src/app.js` | Onboarding, Einstufung, Kurs, Verstehen, Üben, Prüfungssimulation |
| `src/style.css`, `src/shell.html` | Design und Seitengerüst |
| `index.html` | gebaute Seite (wird von GitHub Pages ausgeliefert) |

## Ändern & veröffentlichen

```bash
python3 build.py
node tests/gen.test.js 800
node tests/parser.test.js
git add -A && git commit -m "…" && git push
```

Nach dem Push ist die neue Version nach ca. 1 Minute online.
