# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LingMaster is an immersive English learning application. It consists of:
- **`web/`** — Next.js 16 web app (frontend + API routes) for browsing and playing audio lessons
- **`scripts/`** — Python scripts for scanning audio files and managing the database
- **`SeniorHighSchool/`** — Raw data source: high school English textbook MP3 files organized by book/unit
- **`lingmaster.db`** — SQLite database storing books, units, and lessons

## Tech Stack

- **Frontend/Backend**: Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4
- **Database**: `better-sqlite3` (read-only in the web app)
- **Path alias**: `@/*` maps to `./src/*`

## Common Commands

All web commands must be run from the `web/` directory:

```bash
cd web

# Development server
npm run dev

# Production build
npm run build

# ESLint
npm run lint
```

There is no test framework configured yet.

Python scripts are run directly from the `scripts/` directory:

```bash
cd scripts

# Initialize database schema (books, units, lessons)
python init_db.py

# Scan SeniorHighSchool/ audio files and populate metadata
python scan_audio.py

# Merge duplicate units
python fix_duplicates.py
```

## Architecture

### Web App (`web/`)

**Frontend (`src/app/page.tsx`)**: A client-side React component that fetches books/units/lessons via API and renders a three-panel layout: book selector → unit list → lesson playlist with an `AudioPlayer` component.

**API Routes (`src/app/api/`)**:
- `GET /api/books` — List all textbooks
- `GET /api/units?bookId=` — List units for a book (sorted: Welcome Unit first, then regular units, then Workbook units)
- `GET /api/lessons?unitId=` — List lessons for a unit
- `GET /api/lessons?bookId=&type=word` — List all word-type lessons for a book (used by the special "单词" mode when `selectedUnit === -1`)
- `GET /api/audio?path=` — Stream an MP3 file with HTTP Range support (reads directly from filesystem using the absolute path stored in the database)

**Database Connection (`src/lib/db.ts`)**: Opens `lingmaster.db` in **read-only** mode. The path is resolved via `process.env.LINGMASTER_DB_PATH` or falls back to `process.cwd()/../lingmaster.db`. If you need to write to the database from the web app, you must change the `readonly` option.

### Data Pipeline (`scripts/`)

The typical workflow for adding new audio content:

1. **Place MP3 files** into `SeniorHighSchool/<BookDir>/texts/` or `words/`. Naming convention: `Unit 1 Reading and Thinking.mp3`, `Welcome Unit Listening and Speaking.mp3`, `Workbook U1 Listening.mp3`.

2. **`init_db.py`** — Creates the three tables (`books`, `units`, `lessons`) if they don't exist.

3. **`scan_audio.py`** — Scans `SeniorHighSchool/` subdirectories, extracts unit names from filenames using regex, inserts books/units/lessons into the database. **Clears all existing data first**, so it is destructive.

4. **`fix_duplicates.py`** — Merges duplicate units (same name, different ID) by keeping the first and reassigning its lessons.

### Database Schema

| Table | Key Fields |
|-------|-----------|
| `books` | `id`, `name` (e.g. "必修一", "选择必修一") |
| `units` | `id`, `book_id`, `name` (e.g. "Unit 1", "Welcome Unit", "Workbook U1") |
| `lessons` | `id`, `unit_id`, `name`, `audio_path` (absolute filesystem path), `type` ("text" or "word") |

### Audio Streaming

The `audio` API route streams MP3 files directly from the filesystem path stored in `lessons.audio_path`. It supports HTTP Range requests for seeking. The audio path is an **absolute path** on the local filesystem, not a URL.

## Important Notes

- **`lingmaster.db` is gitignored** and must exist locally for the web app to run.
- **`SeniorHighSchool/` and `scripts/` are gitignored** — these are large local assets, not tracked in git.
- **Hardcoded paths** appear in `db.ts` (via environment variable with fallback), `scan_audio.py` (`AUDIO_ROOT` resolved relative to script location), and `process_audio.py` (`MODEL_DIR` via environment variable).
- The web app depends on the Python data pipeline having already populated `lingmaster.db`. The web app itself does not write to the database.
- `scan_audio.py` **deletes all existing data** before re-scanning. Run with caution.
