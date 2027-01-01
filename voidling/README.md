# Voidling

Ein modernes virtuelles Haustier für Android: ein kleines Wesen aus Licht, das du ausbrütest, pflegst und wachsen siehst.

- **Anfassen:** streicheln, anstupsen, hochheben und werfen (Weichkörper-Physik, Vibration)
- **Pflegen:** Der Ring um jeden Knopf zeigt zugleich das Bedürfnis: Füttern, Spielen, Baden, Ruhe
- **Schmutzig werden:** nach rund 30 Minuten der erste Fleck, nach einigen Stunden Matsch, Müffelwolken und Fliegen, bis du es sauber rubbelst
- **Spielen:** Sternenfang (mit Kapseln, die riesig oder winzig machen), Echo, Hochhinaus, Taktgefühl und Lichtweg mit endlos vielen, immer lösbaren Rätseln
- **Runterkommen:** gemeinsam atmen, Fokuszeit mit weggelegtem Handy
- **Entdecken:** 4 Entwicklungsstufen, 4 Endgestalten je nach Pflege, Tagesaufgaben, ein Signal pro Tag, Farben, Outfits, Welten
- **Dranbleiben:** Sonde mit 40 Fundstücken, Deko, 8 Gäste mit eigener Geschichte, tägliche Frage, Tagebuch, 48 Erfolgsstufen, 12 Sternbilder, Wochenphänomene, Jahreszeiten und Feste
- **Familie:** Ausgewachsene Voidlinge können zu den Sternen reisen und ein Ei mit geerbtem Muster dalassen. Sie bleiben erhalten und lassen sich jederzeit zurückholen
- **Android:** Widget, sparsame Erinnerungen, komplett offline ohne Konto, Werbung oder Käufe

Vernachlässigung macht das Voidling traurig, aber es stirbt nicht. Pausen kosten nichts: Es gibt keine Serie, die reißen kann, und höchstens eine Erinnerung pro Abwesenheit.

## Bauen (Windows, PowerShell)

Voraussetzung: Android Studio (bringt SDK und Java mit). Ordner `voidling` öffnen und auf „Run“ klicken, oder:

```powershell
cd voidling
.\gradlew.bat assembleDebug
```

Ergebnis: `app\build\outputs\apk\debug\app-debug.apk`. Bei „SDK location not found“ den Ordner einmal in Android Studio öffnen.

Nur das Spiel ansehen: `app/src/main/assets/index.html` im Browser öffnen. Tests der Spiellogik: `node --test test/core.test.js`

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `assets/js/core.js` | Regeln, Zeitverlauf, Belohnungen, Texte der Signale (getestet) |
| `assets/js/data.js` | Inhalte: Orte, Funde, Deko, Gäste, Fragen, Erfolge, Sternbilder. Neues hier ergänzen |
| `assets/js/things.js` | Zeichnung von Funden, Deko, Sternbildern, Jahreszeiten |
| `assets/js/pet.js` | Zeichnung und Physik des Voidlings, Essen |
| `assets/js/world.js`, `games.js`, `audio.js` | Welten, Minispiele, erzeugte Klänge |
| `assets/js/ui.js`, `main.js` | Oberfläche, Eingaben, Hauptschleife |
| `java/app/voidling/` | Android-Hülle: WebView, Speicher, Vibration, Erinnerungen, Widget |

`app/debug.keystore` ist ein öffentlicher Testschlüssel. Für den Play Store einen eigenen, geheimen Schlüssel anlegen.

Schriften: Unbounded und Outfit, SIL Open Font License (Lizenztexte in `assets/fonts`).
