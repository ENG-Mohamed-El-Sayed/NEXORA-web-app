# Dynamic Island data sources

## Quran text — Tanzil
- File: `quran-uthmani.txt` (downloaded verbatim from [tanzil.net](https://tanzil.net/download/), **do not edit**).
- Tanzil Quran Text (Uthmani, Version 1.1), Copyright (C) 2007-2026 Tanzil Project.
- License: Creative Commons Attribution 3.0 ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)).
- Source link: [tanzil.net](https://tanzil.net) (also linked from the Dynamic Island UI).
- The copyright/terms block at the end of `quran-uthmani.txt` is preserved unchanged.

## Surah metadata — Tanzil
- File: `quran-data.xml` (downloaded verbatim from [tanzil.net](https://tanzil.net/docs/Quran_Metadata)).
- Used solely for surah names (Arabic and transliteration) and ayah counts.

## Verse references
- File: `verses.json` contains **only** `{ surah, ayah }` references, chosen programmatically by checking verse length in `quran-uthmani.txt` against the collapsed pill size budget.
- `scripts/build-dynamic-island-data.js` generates `public/dynamic-island-data.json` by copying the exact verse strings from `quran-uthmani.txt` and the surah names from `quran-data.xml`.

## Adhkar, hadith, salawat and reminders
- File: `adhkar.json` is supplied by the project owner. It is never generated or edited by this repository; the build script reads it and copies its strings verbatim into `public/dynamic-island-data.json` and MySQL.
- Empty template groups: `adhkar`, `hadith`, `salawat`, `reminders`. Each entry may be a verbatim string or an object `{ "text", "en"?, "reference"?, "source"? }`.
- Short entries only (same collapsed-pill budget as the Quran verses) so every item displays in full without truncation.

## Cairo prayer times
- Source: [Aladhan Prayer Times API](https://aladhan.com/prayer-times-api), `timingsByCity` for Cairo, Egypt, calculation method **5 (Egyptian General Authority of Survey)**, timezone `Africa/Cairo`.
- Fetched once per Cairo date and cached in MySQL (`dynamic_island_prayer_times`), served by `GET /api/dynamic-island/reminders`.

## Quran font — Amiri Quran
- Files in `public/fonts/`: `amiri-quran-arabic-400-normal.woff2`, `AmiriQuran-Regular.ttf`, and `OFL.txt`.
- Copyright 2010-2022 The Amiri Project Authors ([github.com/aliftype/amiri](https://github.com/aliftype/amiri)).
- License: SIL Open Font License 1.1 (`public/fonts/OFL.txt`).
