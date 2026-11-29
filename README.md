# DukaanVoice

> **Your Shop. Your Voice. Simplified.**  
> *India Runs on Voice Hackathon – Round 2*

DukaanVoice is a voice-first retail store financial ledger, inventory manager, and conversational business assistant built for small retail and neighborhood shopkeepers.

Built upon the **Google Stitch UI Design System** (reference designs in `stitch_dukaanvoice_assistant/`), DukaanVoice pairs a familiar ledger layout with a speech-driven workflow. The current release is **English-only** across all UI views, voice command parsing, speech synthesis prompts, sample data, and automated tests.

---

## Key Features

1. **Voice-First Interaction & Manual Fallback:**
   - Uses browser **Web Speech APIs** (`SpeechRecognition` / `webkitSpeechRecognition`) for voice input (`en-IN`) and `SpeechSynthesis` for spoken confirmations.
   - Includes a live transcription box, waveform visualizer, confidence indicator, and a **manual text-input fallback** ("Edit Manually") so transactions can always be entered or corrected by keyboard.
   - Enforces a **two-step confirmation flow** before any state-changing transaction (sales, credit, payments, expenses, or inventory updates) is written to the database.
   - **Note on Speech vs. Local NLP:** Intent parsing (`backend/intent_engine.py`) runs locally using deterministic regex and entity extraction without requiring external LLM API keys. By contrast, `SpeechRecognition` and `SpeechSynthesis` depend on the user's browser and OS (for example, Chromium's Web Speech API may rely on browser/cloud speech services and requires microphone permission).
   - **Verification Status:** Physical microphone hardware input and audible speaker output have **not yet been verified** on live audio hardware; see [QA_REPORT.md](QA_REPORT.md) for details.

2. **Supported Voice Intents (English):**
   - `RECORD_SALE`: *"Record a sale of 500 rupees"* / *"500 cash sale"*
   - `ADD_CUSTOMER_CREDIT`: *"Give 200 credit to Ramesh"* / *"Add 200 credit for Ramesh"*
   - `RECORD_CUSTOMER_PAYMENT`: *"Ramesh paid 300 rupees"* / *"Receive 300 from Ramesh"*
   - `ADD_INVENTORY`: *"Add 10 packets of rice to inventory"* / *"Add 5 bags of flour"*
   - `CHECK_INVENTORY`: *"Check stock of rice"* / *"How much oil is left?"*
   - `RECORD_EXPENSE`: *"Record 30 rupees expense for tea"* / *"Record 850 expense for electricity bill"*
   - `DAILY_SUMMARY`: *"Tell me today's business summary"* / *"Show today's accounts"*

3. **Stitch Design System & Responsive Layout:**
   - Preserves the `DESIGN.md` palette: Amber Primary (`#8D4B00`), Deep Indigo navigation/typography (`#111C2D`), Emerald Green for payments/revenue (`#006948`), and Red for outstanding credit and low-stock alerts (`#BA1A1A`).
   - Typography: **Plus Jakarta Sans** for headings/amounts and **Noto Sans** for body text.
   - Responsive across desktop sidebar/header and mobile bottom navigation dock with a central microphone trigger.

4. **Full-Stack Persistence:**
   - **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, and Google Material Symbols.
   - **Backend:** Python, FastAPI, SQLAlchemy, SQLite, and Pydantic v2.
   - **Database Models:** `User`, `Product`, `Customer`, `Sale`, `SaleItem`, `Expense`, `CreditTransaction`, `InventoryTransaction`, and `VoiceCommandHistory`.

---

## Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 2. Build the Frontend

FastAPI serves the compiled frontend bundle from `frontend/dist` when present, so build the frontend first:

```bash
cd frontend
npm install
npm run build
```

### 3. Start the Backend Server

From the repository root:

```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

On startup, the backend initializes SQLite (`dukaanvoice.db`) and seeds initial English sample data if the database is empty. Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

### 4. Frontend Development Server (Optional)

If you want Vite hot-reload during frontend development, run the Vite dev server in a separate terminal (with the backend running on port `8000`):

```bash
cd frontend
npm run dev
```

Open the local URL printed by Vite (typically [http://localhost:5173](http://localhost:5173)).

---

## Docker Support

The repository includes a multi-stage `Dockerfile` (`node:22-alpine` for building `frontend/dist`, `python:3.12-slim` for running FastAPI) and a `docker-compose.yml` configuration exposing port `8000`.

```bash
docker compose up --build
```

> **Disclosure:** Docker build and container runtime execution have **not been verified** because the Docker CLI was not installed on the verification host.

---

## Automated Testing

Run the backend test suite from the repository root:

```bash
python -m pytest backend/tests/test_api.py -v
```

`backend/tests/test_api.py` contains **10 automated tests** covering:
- `GET /api/health` availability.
- Real-time dashboard metrics aggregation (`GET /api/dashboard/metrics`).
- English NLP intent parsing for sales, customer credit, customer payments, inventory additions, expenses, and daily summaries.
- End-to-end voice transaction execution and database updates.
- REST endpoint responses for customers, inventory, sales, expenses, daily summary, and settings.

---

## Supported Voice Commands

| Workflow | Example English Prompt | Expected Action |
|:---|:---|:---|
| **Record Sale** | *"Record a sale of 500 rupees"* | Records ₹500 cash sale after confirmation; updates revenue and receipt count |
| **Customer Credit** | *"Give 200 credit to Ramesh"* | Adds ₹200 to customer balance after confirmation; updates credit ledger |
| **Customer Payment** | *"Ramesh paid 300 rupees"* | Deducts ₹300 from customer balance after confirmation; updates collected total |
| **Add Inventory** | *"Add 10 packets of rice to inventory"* | Increments rice stock by 10 after confirmation; logs inventory transaction |
| **Check Inventory** | *"Check stock of rice"* | Reports available stock level and unit price |
| **Record Expense** | *"Record 30 rupees expense for tea"* | Logs ₹30 expense under Refreshments after confirmation |
| **Daily Summary** | *"Tell me today's business summary"* | Generates spoken and visual P&L summary from live database totals |

---

## Project Structure

The application is organized into **7 main views** (`frontend/src/views/`) and **2 core UI components** (`frontend/src/components/`, including the Live Voice Assistant overlay `VoiceModal.tsx`):

```text
DukaanVoice/
├── backend/
│   ├── main.py                      # FastAPI entrypoint, CORS, static SPA serving
│   ├── database.py                  # SQLAlchemy engine & SQLite session
│   ├── models.py                    # ORM models (User, Product, Customer, Sale, Expense, etc.)
│   ├── schemas.py                   # Pydantic v2 request/response schemas
│   ├── crud.py                      # Business logic & dynamic dashboard/P&L queries
│   ├── intent_engine.py             # Local English regex/entity NLP engine
│   ├── seed.py                      # Initial English sample store catalog & transactions
│   ├── routers/                     # 8 REST API routers (customers, dashboard, expenses, history, inventory, sales, settings, voice)
│   └── tests/
│       └── test_api.py              # 10 automated FastAPI & intent engine tests
├── frontend/
│   ├── index.html                   # App shell & Google Fonts / Material Symbols
│   ├── package.json                 # React 19, Vite, Tailwind CSS v4 config
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx                  # Root state, keyboard shortcut, view router
│       ├── types.ts                 # TypeScript interfaces
│       ├── components/
│       │   ├── Navigation.tsx       # Desktop sidebar/header & mobile bottom mic dock
│       │   └── VoiceModal.tsx       # Live Voice Assistant modal & manual fallback
│       ├── services/
│       │   ├── api.ts               # Backend REST API client
│       │   └── speech.ts            # Web SpeechRecognition & SpeechSynthesis wrapper
│       └── views/                   # 7 main application views
│           ├── DashboardView.tsx    # Store pulse KPIs, recent activity, low-stock alerts
│           ├── UdhaarKhataView.tsx  # Customer credit ledger & WhatsApp reminder links
│           ├── InventoryView.tsx    # Product catalog, stock adjustments, low-stock alerts
│           ├── SalesView.tsx        # Sales invoices & manual bill entry
│           ├── ExpensesView.tsx     # Store expense vouchers & category tracking
│           ├── DailyHisaabView.tsx  # Daily P&L summary & audio playback trigger
│           └── SettingsView.tsx     # Store profile, TTS toggle, demo data reset
├── stitch_dukaanvoice_assistant/    # Original Google Stitch DESIGN.md, HTML, & screenshots
├── Dockerfile                       # Multi-stage production container definition
├── docker-compose.yml               # Container orchestration config
├── requirements.txt                 # Python backend dependencies
├── .env.example                     # Sample environment configuration (no secrets)
├── .gitignore                       # Excludes .env, *.db, node_modules/, dist/, caches
├── QA_REPORT.md                     # Pre-GitHub QA & verification report
├── start.bat                        # Windows local startup script
└── start.sh                         # Linux/macOS local startup script
```

---

## Configuration & Security Notes

- **No Mandatory External API Keys:** Core intent parsing and database persistence run locally without external API keys.
- **Repository Hygiene:** `.env`, `*.db`, `node_modules/`, `dist/`, and Python cache files are excluded via `.gitignore`; `.env.example` contains only safe default values.
- **Confirmation Gate:** Voice-triggered database writes require explicit confirmation before execution.
