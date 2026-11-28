# TrackFood – Ernährungs-Tracker

Mobile App (iOS + Android) zum Loggen von Mahlzeiten mit Kalorien, Makros und Mikronährstoffen.
Später: Foto-Erkennung per Claude Vision über eine Supabase Edge Function.

Siehe auch `AGENTS.md` (Expo-spezifische Regeln – gilt zusätzlich).

## Stack

- Expo SDK 58, React Native, TypeScript (strict), **Expo Router** (Routen in `src/app/`)
- Lokale Daten: `expo-sqlite` über `SQLiteProvider` + `useSQLiteContext()`
- Keine globale State-Library – Screens laden über Hooks direkt aus SQLite
- Nährwertquellen: Open Food Facts (Produkte, DE), USDA FoodData Central (Mikronährstoffe)
- Foto-Analyse (ab Feature 5): Supabase Edge Function → Claude API. **Kein API-Key in der App.**
- Tests: Jest (`jest-expo`) für reine Logik in `src/domain` und API-Mapper

## Ordnerstruktur

```
src/
  app/                Expo-Router-Screens (nur Screens + Layouts, keine Logik)
    (tabs)/           Tab-Navigation: index (Heute), später history, settings
    log/              Logging-Flow: search, [foodId], später photo, review
  db/
    client.ts         DB-Name
    migrations.ts     Versionierte Migrationen (PRAGMA user_version)
    repositories/     SQL-Zugriff pro Tabelle, mappt snake_case-Rows → camelCase-Typen
  api/                Clients für Open Food Facts, USDA, Edge Function
  domain/             Reine Logik + Typen (keine React-/Expo-Imports) → gut testbar
  hooks/              Daten-Hooks für Screens
  components/         Wiederverwendbare UI
  i18n/de.ts          ALLE UI-Texte
  theme/              Farben (hell/dunkel), Abstände
__tests__/            Jest-Tests
supabase/functions/   Edge Functions (ab Feature 5)
```

## Datenmodell (Kurzfassung)

- `foods`: Nährwerte **immer pro 100 g**; `UNIQUE(source, source_id)`; `source` ∈ off/usda/custom
- `nutrients`: Mikronährstoff-Katalog, wird beim Start aus `src/domain/nutrients.ts` synchronisiert
- `food_nutrients`: (food_id, nutrient_code, amount_100g)
- `log_entries`: `date` = YYYY-MM-DD **lokale Zeit**; kcal/Makros als **Snapshot** beim Speichern;
  `source` ∈ manual/photo, `confidence` nur bei Foto
- `goals`: gültig ab `valid_from`; Ziel eines Tages = neuester Eintrag mit `valid_from <= date`

## Konventionen

- **UI-Texte nur auf Deutsch und nur in `src/i18n/de.ts`** – keine Strings in Komponenten.
- Zahlen mit `src/domain/format.ts` formatieren (de-DE); Eingaben mit `parseDecimal` (Komma erlaubt).
- Datum nie über `toISOString()` bilden (UTC!) – immer `src/domain/date.ts`.
- Schema-Änderungen: **neue Migration anhängen**, bestehende nie ändern.
- SQL nur in `src/db/repositories/`, immer mit Parametern (`?`), nie String-Konkatenation.
- Farben nur über `useColors()`; Dark Mode muss funktionieren.
- **Foto-Schätzungen sind immer Vorschläge**: nie automatisch speichern, immer als „Schätzung“ kennzeichnen.
- Nur Pakete aus Expo Go verwenden (Test mit Expo Go), installieren mit `npx expo install`.
- Dateinamen: Komponenten `PascalCase.tsx`, sonst `camelCase.ts`; Pfad-Alias `@/` → `src/`.

## Befehle

```bash
npx expo start        # Dev-Server, QR-Code mit Expo Go scannen
npm run typecheck     # tsc --noEmit
npm test              # Jest
npx eslint .          # Lint
```

Vor jedem Commit: Typecheck, Tests und Lint müssen grün sein. Nach jedem Feature ein Commit.

## Umgebungsvariablen

- `EXPO_PUBLIC_USDA_API_KEY` in `.env.local` (nicht committen). Übergangslösung bis Feature 5,
  danach läuft USDA über das Backend. Ohne Key wird `DEMO_KEY` verwendet (stark limitiert).

## Nährwertsuche (Stand Feature 2)

- Suche parallel: lokal (sofort) → Open Food Facts (`cgi/search.pl`, lc/cc=de) → USDA (Foundation + SR Legacy).
- USDA ist englisch: `src/api/usdaTranslations.ts` übersetzt gängige deutsche Begriffe.
  Ab Feature 5 übernimmt das Backend die Übersetzung.
- Beim Antippen eines externen Treffers wird er per `upsertFood` lokal gecacht.
- Bearbeiten eines Eintrags berechnet den Snapshot mit den aktuellen Werten des Lebensmittels neu.

## Roadmap

1. ✅ Tagesübersicht  2. ✅ Manuelles Logging  3. Mikronährstoffe pro Tag  4. Zielwerte
5. Foto-Logging  6. Korrekturscreen  7. Verlauf (Diagramme)
