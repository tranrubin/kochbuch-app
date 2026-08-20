# Kochbuch

Dein persönliches Rezeptbuch als App — läuft im Browser, auch auf dem Handy,
und funktioniert nach dem ersten Laden komplett ohne Internet.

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
- **Foto scannen**: Foto von einem Gericht aufnehmen, die App rät das Gericht
  und schlägt passende Rezepte vor
- **Koch-Assistent**: Chat, der dein eigenes Kochbuch durchsucht
  („Etwas mit Hähnchen", „Proteinreiches Frühstück")

## Starten

Einmalig die Pakete installieren:

```bash
npm install
```

Zum Entwickeln:

```bash
npm run dev
```

Fertige Version bauen und ansehen:

```bash
npm run build && npm run preview
```

Tests laufen lassen:

```bash
npm test
```

## Auf dem Handy installieren

1. Die gebaute App auf einen Webserver legen (der Ordner `dist/`)
2. Im Chrome auf dem Handy öffnen
3. Menü → „Zum Startbildschirm hinzufügen"

Danach verhält sie sich wie eine normale App und funktioniert offline.

## Wichtig zu wissen

- **Alles liegt nur auf deinem Gerät.** Kein Konto, kein Server, keine Cloud.
  Wenn du den Browser-Speicher löschst, sind die Rezepte weg. Ein Export ist
  noch nicht eingebaut.
- **Die Foto-Erkennung ist begrenzt.** Sie läuft offline auf dem Handy und kennt
  nur rund 40 gängige Gerichte (Pizza, Burger, Suppe, Eis …). Selbstgekochtes
  erkennt sie meist nicht — dann sagt sie das ehrlich, statt zu raten. Beim
  ersten Scan lädt sie einmalig ein 13-MB-Modell herunter, danach geht es offline.
- **Nährwerte trägst du selbst ein.** Die App rechnet sie nicht aus den Zutaten
  aus.
- **Die gesünderen Alternativen sind allgemeine Tipps**, keine Ernährungsberatung.

## Aufbau

```
src/
├── lib/          Logik: Zutaten-Parser, Portionsrechner, Suche,
│                 Chat-Assistent, Foto-Erkennung, gesunde Alternativen
├── data/         Beispielrezepte, Kategorien, Einheiten, Austausch-Tabelle
├── store/        Datenbank (IndexedDB) und Zugriffsfunktionen
├── components/   Wiederverwendbare Bausteine (Rezeptkarte, Nährwertbox …)
├── screens/      Die einzelnen Seiten der App
└── types/        Gemeinsame Typdefinitionen
```

Die Logik in `src/lib/` ist durch Tests abgedeckt (`npm test`) — vor allem der
Zutaten-Parser und der Portionsrechner, wo Fehler sonst leicht unbemerkt bleiben.
