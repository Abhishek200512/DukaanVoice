# Quality Assurance & Release-Readiness Report: DukaanVoice

**Project:** DukaanVoice – *Your Shop. Your Voice. Simplified.*  
**Audit Date:** 30 November 2026  
**Runtime Target:** Docker container `dukaanvoice-app` (`http://localhost:8000`)

---

## A. Project Summary

- **Project Name:** DukaanVoice
- **Technology Stack:**
  - **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`, `SpeechSynthesis`)
  - **Backend:** Python 3.12/3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2
  - **Database:** SQLite (`dukaanvoice.db`, persisted in Docker volume `dukaan_data` at `/app/data/dukaanvoice.db`)
  - **Containerization:** Docker (multi-stage build: `node:22-alpine` + `python:3.12-slim`) & Docker Compose
- **Changes Made:**
  1. **Microphone & SpeechRecognition Pipeline Fix (`frontend/src/services/speech.ts`, `frontend/src/components/VoiceModal.tsx`):**
     - Removed the asynchronous `getUserMedia` + `track.stop()` call before `recognition.start()`, which caused audio-device contention and broke user-gesture timing in Chrome/Edge. `SpeechRecognition.start()` now runs synchronously on user action.
     - Replaced the single reused `SpeechRecognition` instance with a fresh instance per session (`createRecognitionInstance()`) and explicit handler cleanup (`cleanupRecognition()`) so prior errors/stops never leave the recognizer in a dead state.
     - Accumulated `event.results` from index `0` across interim and final segments, added `abortListening()` on modal close/unmount, used `stop()` (not `abort()`) when stopping so buffered speech finalizes, and kept `editText` synced with `transcript` so recognized words are immediately editable.
     - Added non-blocking `getMicDiagnostics()` (`permissions.query` + `enumerateDevices`) without locking audio hardware.
  2. **Speaker / SpeechSynthesis & Startup Sync (`frontend/src/services/speech.ts`, `frontend/src/views/DailyHisaabView.tsx`, `frontend/src/App.tsx`):**
     - Added `voiceschanged` caching, `force` playback for explicit **"Listen to Audio"** clicks, user-facing `audioError` banner, and startup `setAutoTts` sync from `/api/settings`.
  3. **Docker Volume Persistence & Build Context (`docker-compose.yml`, `Dockerfile`, `.dockerignore`, `backend/database.py`):**
     - Aligned `DATABASE_URL=sqlite:////app/data/dukaanvoice.db` with `dukaan_data:/app/data`, created `/app/data` in `Dockerfile`, ensured SQLite parent directory creation in `database.py`, and added `.dockerignore`.
  4. **Favicon & Validation (`frontend/index.html`, `backend/main.py`, `backend/tests/test_api.py`):**
     - Linked `/favicon.svg` in `index.html`, added `/favicon.ico` route in `backend/main.py` (HTTP `200`), and added `/favicon.ico` and amount validation tests in `test_api.py`.

---

## B. Issues Identified & Fixed

| # | Original Issue | Root Cause | Files Modified | Fix Implemented |
|---|---|---|---|---|
| 1 | Microphone produced sound in OS, but `SpeechRecognition` did not convert speech to text or stopped prematurely | `startListening()` called `await navigator.mediaDevices.getUserMedia()` then `track.stop()` immediately before `recognition.start()` (causing WASAPI/Chromium audio capture contention & breaking synchronous user-gesture start), reused a single `SpeechRecognition` instance across sessions, and only read `event.resultIndex`. | `frontend/src/services/speech.ts`, `frontend/src/components/VoiceModal.tsx` | Removed blocking `getUserMedia` pre-lock, switched to synchronous `start()` on a fresh `SpeechRecognition` instance per session, iterated `event.results` from `0`, synced `editText` with `transcript`, and used `abortListening()` on modal unmount. |
| 2 | SQLite DB did not persist across `docker compose down && up` | `docker-compose.yml` used `sqlite:///./dukaanvoice.db` while mounting `dukaan_data:/app/data`. | `docker-compose.yml`, `Dockerfile`, `backend/database.py` | Updated `DATABASE_URL=sqlite:////app/data/dukaanvoice.db`, added `/app/data` dir creation. |
| 3 | `/favicon.ico` returned HTTP 404 | Missing `<link rel="icon">` in `index.html` and `/favicon.ico` route in `backend/main.py`. | `frontend/index.html`, `backend/main.py` | Added SVG icon link and `/favicon.ico` handler (HTTP 200). |
| 4 | `auto_tts` setting not synced on initial load; `"Listen to Audio"` silently skipped if `autoTts` off | `App.tsx` did not call `speechService.setAutoTts()`, and `DailyHisaabView.tsx` didn't pass `force: true`. | `frontend/src/App.tsx`, `frontend/src/views/DailyHisaabView.tsx` | Synced `setAutoTts` in `App.tsx` and added `{ force: true, onError }` in `DailyHisaabView.tsx`. |

---

## C. Testing Results

| Test | Expected Result | Actual Result | Status |
|---|---|---|---|
| **Frontend Build** | TypeScript + Vite production build succeeds | `cd frontend; npm run build` (`tsc -b && vite build`): **Exit Code 0**, `27 modules`, `dist/assets/index-Cz4TyQwr.js` (`336.66 kB`), built in `514ms`. | **Pass** |
| **Frontend Lint** | `oxlint` passes with 0 errors | `cd frontend; npm run lint`: **Exit Code 0**, **0 errors**, `15` non-blocking React Compiler/hook warnings (`126ms`). | **Pass** |
| **Backend Automated Tests** | All pytest cases pass | `python -m pytest backend/tests/test_api.py -v`: **12 passed, 0 failed, 0 skipped** (`2.45s`). | **Pass** |
| **Frontend UI & Console** | All 7 views + Voice Modal load with 0 console/network errors | Verified at `http://localhost:8000/` (serving `index-Cz4TyQwr.js`): **0 browser console errors**, **0 failed HTTP requests** (`200` on `/`, JS/CSS, `/api/*`, `/favicon.ico`, `/favicon.svg`). | **Pass** |
| **Voice Modal Lifecycle & Repeated Clicks** | Modal opens, starts recognition, handles no-speech cleanly, and handles repeated clicks without duplicate listeners | Opened modal -> `Listening... Speak now` / `Listening for your voice... speak clearly` -> after ~3s with no audio in sandbox transitioned cleanly to `No speech was detected. Please speak clearly into your microphone or type manually below.` Closed/reopened twice and clicked Speak/Listening 4 times with **0 console errors**. | **Pass** |
| **Microphone (Physical Hardware STT)** | Physical mic captures speech and converts to text | **Cannot be tested in sandboxed browser** (no physical microphone hardware in headless browser). Requires manual verification by user in desktop Chrome/Edge. | **Not Verified** |
| **Backend API** | All REST endpoints & validation succeed | Verified `/api/health`, `/api/settings`, `/api/dashboard/metrics`, `/api/inventory/products`, `/api/sales`, `/api/customers`, `/api/expenses`, `/api/history/daily-hisaab`, `/api/voice/parse`, `/api/voice/confirm-execute`; invalid amounts rejected with HTTP 400. | **Pass** |
| **Speaker Output** | Audio playback works on physical speakers | Clicking **"Listen to Audio"** on Daily P&L triggered `SpeechSynthesis` with **0 JS/console errors**; actual audible speaker playback is silent in sandboxed browser. | **Not Verified** |
| **Docker Build** | Image builds from updated source | Initial `docker compose build` succeeded (`0`). After the final frontend edit, `docker compose build` failed with `lookup registry-1.docker.io: no such host` (Docker Desktop DNS offline), so updated `frontend/dist` (`index-Cz4TyQwr.js`) was deployed into `dukaanvoice-app` via `docker cp` + `docker compose restart`. | **Partial (Cache/Network Issue on Rebuild)** |
| **Docker Runtime & Logs** | Container runs on port 8000 with clean logs | `dukaanvoice-app` running (`Up`, `0.0.0.0:8000->8000/tcp`); `docker compose logs` showed `200 OK` / `304 Not Modified` on all requests and 0 tracebacks. | **Pass** |
| **Database Persistence** | Data survives container restart & recreation | Verified `₹15,600 (6 bills)` persisted across `docker compose restart` and `docker compose down && docker compose up -d`; subsequent browser E2E entries (`₹500` + `₹250`) persisted at `₹16,350 (8 bills)`. | **Pass** |
| **End-to-End (Manual Fallback)** | Spoken/manual command -> parse -> confirm -> DB write -> Dashboard update | Tested `"Record a sale of 250 rupees"` via **Edit Manually** -> `POST /api/voice/parse` (`RECORD_SALE`, `98% match`) -> `"Confirm & Record Transaction"` (`POST /api/voice/confirm-execute`) -> Dashboard Today's Sales updated `₹16,100 (7)` -> `₹16,350 (8)` (`Receipt #5-3FA8 • CASH`). | **Pass** |

---

## D. Files Modified

- `frontend/src/services/speech.ts` — Fixed synchronous `SpeechRecognition.start()`, fresh per-session recognition instance, full result accumulation, `abortListening()`, `getMicDiagnostics()`, `voiceschanged` caching, and `SpeakOptions`.
- `frontend/src/components/VoiceModal.tsx` — Synced `editText` with `transcript`, stopped recognition on final result, aborted cleanly on close/unmount, and improved listening/error states.
- `frontend/src/views/DailyHisaabView.tsx` — Forced explicit audio playback on **"Listen to Audio"** click and displayed `audioError` if unsupported.
- `frontend/src/App.tsx` — Synced `speechService.setAutoTts` from `/api/settings` on startup.
- `docker-compose.yml`, `Dockerfile`, `.dockerignore`, `backend/database.py` — Fixed SQLite volume persistence (`/app/data/dukaanvoice.db`) and Docker build context.
- `frontend/index.html`, `backend/main.py`, `backend/tests/test_api.py` — Fixed `/favicon.ico` 404 and added favicon & validation tests.

---

## E. Remaining Issues & Unverified Items

1. **Physical Microphone Voice-to-Text (Requires Manual Testing):**
   - **Reason:** Sandboxed browser automation has no physical microphone input.
   - **Action Required:** Open `http://localhost:8000/` in desktop **Google Chrome** or **Microsoft Edge**, click **Tap & Speak Command**, grant microphone permission if prompted, and speak *"Record a sale of 500 rupees"* to verify live transcription, editing, confirmation, and dashboard update.
2. **Physical Speaker Audio Playback (Requires Manual Testing):**
   - **Reason:** Headless/sandboxed browser audio is silent.
   - **Action Required:** Click **Listen to Audio** on **Daily P&L & Summary** in desktop Chrome/Edge with speakers on.
3. **Docker Hub DNS on `docker compose build`:**
   - **Reason:** After the latest frontend edit, `docker compose build` hit `lookup registry-1.docker.io: no such host` in Docker Desktop. The updated `frontend/dist` (`index-Cz4TyQwr.js`) was copied into `dukaanvoice-app` via `docker cp` and restarted. Re-run `docker compose build` once Docker Desktop has internet/DNS access so the image layer itself includes the latest `frontend/dist`.

---

## F. Final Project Status

**READY WITH DOCUMENTED LIMITATIONS**

All code-level fixes for the microphone/SpeechRecognition pipeline, frontend build/lint, backend pytest (`12/12`), browser E2E flows, Docker runtime, and Docker volume persistence are verified. **Physical microphone voice-to-text** and **physical speaker playback** still require a live manual test in desktop Chrome/Edge with your audio hardware.
