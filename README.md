# Kochbuch

**➜ App öffnen: https://tranrubin.github.io/kochbuch-app/**

Dein persönliches Rezeptbuch als App — läuft im Browser, auch auf dem Handy,
und funktioniert nach dem ersten Laden komplett ohne Internet.

## Auf dem Handy installieren (Android)

1. Den Link oben in **Chrome** öffnen — das ist wichtig, siehe Hinweis unten
2. Menü (drei Punkte oben rechts) → **„App installieren"**
3. Fertig — das Kochbuch liegt jetzt als Icon auf dem Startbildschirm und
   startet wie eine normale App, auch ohne Internet.

> **Chrome benutzen, nicht Samsung Internet.** Beim Installieren baut der Browser
> automatisch eine App-Hülle um die Seite. Samsung Internet erzeugt dabei eine
> veraltete Hülle, die Google Play Protect mit „Unsichere App blockiert /
> für eine ältere Android-Version entwickelt" abweist. Das betrifft nur diese
> Hülle, nicht die App selbst — mit Chrome tritt es nicht auf.

Auf dem iPhone geht es genauso über Safari → Teilen → „Zum Home-Bildschirm".

Die App lässt sich auch **ohne Installation** einfach im Browser benutzen —
der Link genügt, alle Funktionen sind vorhanden.

## Was die App kann

- **Eigene Rezepte** mit Foto anlegen, bearbeiten und als Standard markieren
- **Portionen umrechnen**: Statt 4 Personen 7? Alle Mengen passen sich an
  (inklusive Brüchen wie „1½ TL"). „Nach Geschmack" bleibt unverändert.
- **Rezept einfügen**: Text von einer Webseite kopieren — die App trennt Titel,
  Zutaten und Zubereitung selbst. Vor dem Speichern kannst du alles korrigieren.
- **Gesünder kochen**: Auf Knopfdruck schlägt die App Alternativen vor
  (Butter → Olivenöl, Sahne → Joghurt, Zucker → Honig …) — das Rezept selbst
  bleibt unverändert.
- **Ziele**: Abnehmen, Zunehmen oder Halten — Rezepte werden passend gefiltert
- **Kategorien**: Frühstück, Mittag, Abend, Getränke, Dessert — eigene
  Kategorien kannst du selbst anlegen
- **Koch-Assistent**: Chat, der dein eigenes Kochbuch durchsucht
  („Etwas mit Hähnchen", „Proteinreiches Frühstück")
- **Sicherung**: Alle Rezepte samt Fotos als Datei exportieren und auf einem
  anderen Handy wieder einspielen (Profil → „Sichern" / „Einspielen")

## Selbst weiterentwickeln

Einmalig die Pakete installieren:

```bash
npm install
```

Zum Entwickeln:

```bash
npm run dev
```

Fertige Version bauen:

```bash
npm run build
```

Veröffentlichen: Der Inhalt von `dist/` kommt in den Branch `gh-pages`.
Läuft die App unter einer anderen Adresse, muss `base` in `vite.config.ts`
angepasst werden (oder `BASE_PATH=/ npm run build` für die Wurzel).

Tests laufen lassen:

```bash
npm test
```

## Wichtig zu wissen

- **Alles liegt nur auf deinem Gerät.** Kein Konto, kein Server, keine Cloud.
  Niemand außer dir sieht deine Rezepte. Wenn du den Browser-Speicher löschst,
  sind sie allerdings weg — mach vorher eine Sicherung (Profil → „Sichern").
- **Jedes Gerät hat sein eigenes Kochbuch.** Es synchronisiert sich nicht
  automatisch. Zum Übertragen: auf dem alten Gerät sichern, Datei aufs neue
  Gerät bringen, dort einspielen.
- **Nährwerte trägst du selbst ein.** Die App rechnet sie nicht aus den Zutaten
  aus.
- **Die gesünderen Alternativen sind allgemeine Tipps**, keine Ernährungsberatung.

## Aufbau

```
src/
├── lib/          Logik: Zutaten-Parser, Portionsrechner, Suche,
│                 Chat-Assistent, gesunde Alternativen, Sicherung
├── data/         Beispielrezepte, Kategorien, Einheiten, Austausch-Tabelle
├── store/        Datenbank (IndexedDB) und Zugriffsfunktionen
├── components/   Wiederverwendbare Bausteine (Rezeptkarte, Nährwertbox …)
├── screens/      Die einzelnen Seiten der App
└── types/        Gemeinsame Typdefinitionen
```

Die Logik in `src/lib/` ist durch Tests abgedeckt (`npm test`) — vor allem der
Zutaten-Parser und der Portionsrechner, wo Fehler sonst leicht unbemerkt bleiben.
