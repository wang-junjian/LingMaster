# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LingMaster is an immersive English learning application built with Next.js 16. It is a single-project repository (not a Monorepo).

- **`src/`** — Next.js 16 web app source code (App Router, React 19, TypeScript 5)
- **`public/`** — Static assets including `data.json` and `audio/` symlink to `SeniorHighSchool/`
- **`scripts/`** — Python scripts for scanning audio files and managing the database
- **`SeniorHighSchool/`** — Raw data source: high school English textbook MP3 files organized by book/unit
- **`lingmaster.db`** — SQLite database storing books, units, and lessons

## Tech Stack

- **Frontend**: Next.js 16 (App Router, static export), React 19, TypeScript 5, Tailwind CSS v4
- **Testing**: Jest 30 + @testing-library/react + ts-jest
- **Data**: Static JSON (`public/data.json`) exported from SQLite database
- **Path alias**: `@/*` maps to `./src/*`

## Common Commands

All commands run from the project root:

```bash
# Development server
npm run dev

# Production build (static export to dist/)
npm run build

# ESLint
npm run lint

# Tests
npm run test
npm run test:watch
npm run test:coverage
```

Python scripts are run from the `scripts/` directory:

```bash
cd scripts

# Initialize database schema (books, units, lessons)
python init_db.py

# Scan SeniorHighSchool/ audio files and populate metadata
python scan_audio.py

# Merge duplicate units
python fix_duplicates.py

# Export database to public/data.json for the frontend
python export_to_json.py
```

## Architecture

### Frontend (`src/`)

**Entry (`src/app/page.tsx`)**: A client-side React component that fetches `data.json` and renders a three-panel layout: book selector → unit list → lesson playlist with an `AudioPlayer` component.

**Components**:
- `src/components/layout/` — BookSelector, Header, Sidebar
- `src/components/lesson/` — LessonCard
- `src/components/player/` — AudioPlayer, Controls, FullscreenPlayer, ProgressBar, Transcript
- `src/components/ui/` — Icon
- `src/components/ThemeProvider.tsx` — Theme context provider

**Hooks**:
- `src/hooks/useAppState.ts` — Global state management
- `src/hooks/useAudioPlayer.ts` — Audio playback logic
- `src/hooks/useKeyboardShortcuts.ts` — Keyboard shortcuts
- `src/hooks/useLocalStorage.ts` — localStorage persistence

**Static Export**: The app is built with `output: 'export'` and `distDir: 'dist'`. It reads data from `/data.json` and audio files from `/audio/` (served as static assets).

### Data Pipeline (`scripts/`)

The typical workflow for adding new audio content:

1. **Place MP3 files** into `SeniorHighSchool/<BookDir>/texts/` or `words/`. Naming convention: `Unit 1 Reading and Thinking.mp3`, `Welcome Unit Listening and Speaking.mp3`, `Workbook U1 Listening.mp3`.

2. **`init_db.py`** — Creates the three tables (`books`, `units`, `lessons`) if they don't exist.

3. **`scan_audio.py`** — Scans `SeniorHighSchool/` subdirectories, extracts unit names from filenames using regex, inserts books/units/lessons into the database. **Clears all existing data first**, so it is destructive.

4. **`fix_duplicates.py`** — Merges duplicate units (same name, different ID) by keeping the first and reassigning its lessons.

5. **`export_to_json.py`** — Exports the database to `public/data.json` for the frontend to consume.

### Database Schema

| Table | Key Fields |
|-------|-----------|
| `books` | `id`, `name` (e.g. "必修一", "选择必修一") |
| `units` | `id`, `book_id`, `name` (e.g. "Unit 1", "Welcome Unit", "Workbook U1") |
| `lessons` | `id`, `unit_id`, `name`, `audio_path` (absolute filesystem path), `type` ("text" or "word") |

### Audio & Subtitles

- Audio files are served as static assets via the `public/audio/` symlink pointing to `SeniorHighSchool/`.
- Subtitle files (`.vtt`) are expected alongside `.mp3` files with the same base name.
- `src/lib/utils.ts::getVttPath()` converts an audio path to its corresponding VTT path.

## Important Notes

- **`lingmaster.db` is gitignored** and must exist locally.
- **`SeniorHighSchool/` and `scripts/` are gitignored** — these are large local assets, not tracked in git.
- **`public/data.json` is gitignored** — it is a generated file from `export_to_json.py`.
- **`public/audio` is a symlink** to `../SeniorHighSchool`. Do not commit the symlink target.
- **`scan_audio.py` deletes all existing data** before re-scanning. Run with caution.
- The frontend does not connect to the database directly; it reads from `data.json`.
