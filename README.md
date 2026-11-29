# DukaanVoice
> **Your Shop. Your Voice. Your Language.**  
> *India Runs on Voice Hackathon – Round 2*

DukaanVoice is a voice-first retail store financial ledger, inventory manager, and conversational business assistant designed specifically for retail store merchants and neighborhood shopkeepers.

Built upon the official **Google Stitch UI Design System**, DukaanVoice preserves the warm, trusted aesthetics of traditional store ledger books while offering a cutting-edge, speech-driven operational suite in pure English.

---

## 🌟 Key Highlights

1. **Real Voice-First Interaction:**
   - Powered by standard Web Speech APIs (`SpeechRecognition` / `webkitSpeechRecognition`) with zero mock/fake states.
   - Text-to-Speech audio confirmations using `SpeechSynthesis` in English (`en-IN` / `en-US`).
   - Acoustic ripples, live audio visualizer waveform bars, and confidence metrics.
   - Manual keyboard fallback for instant corrections and typing.

2. **Deterministic & Robust AI Intent Engine:**
   - 100% reliable local NLP entity extractor requiring **no external API keys** to function.
   - Understands natural English retail commands.
   - Supported intents:
     - `RECORD_SALE`: *"Record a sale of 500 rupees"* / *"500 cash sale"*
     - `ADD_CUSTOMER_CREDIT`: *"Give 200 credit to Ramesh"* / *"Add 200 credit for Ramesh"*
     - `RECORD_CUSTOMER_PAYMENT`: *"Sharma paid 300 rupees"* / *"Receive 300 from Ramesh"*
     - `ADD_INVENTORY`: *"Add 10 packets of rice to inventory"* / *"Add 5 bags of flour"*
     - `CHECK_INVENTORY`: *"Check stock of rice"* / *"How much oil is left?"*
     - `RECORD_EXPENSE`: *"Record 30 rupees expense for tea"* / *"Record 850 expense for electricity bill"*
     - `DAILY_SUMMARY`: *"Tell me today's business summary"* / *"Show today's accounts"*

3. **Faithful Stitch UI Implementation:**
   - Exact color tokens from `DESIGN.md`:
     - Amber Primary (`#8D4B00` / `#D97706`) for mic triggers and brand signature.
     - Deep Stamp Indigo (`#111C2D` / `#0F172A`) for navigation and typography.
     - Emerald Green (`#006948` / `#059669`) for incoming revenue and settled payments.
     - Red (`#BA1A1A` / `#EF4444`) for customer credit due and low-stock alerts.
   - Typography: **Plus Jakarta Sans** for currency totals and headlines; **Noto Sans** for body text.
   - 100% Responsive: Desktop master-detail POS views + Mobile 48px touch targets & floating mic dock.

4. **Real Full-Stack Architecture:**
   - **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Google Material Symbols.
   - **Backend:** Python + FastAPI + SQLAlchemy + SQLite + Pydantic v2.
   - **Persistence:** Real database models for Users, Products, Customers, Sales, SaleItems, Expenses, CreditTransactions, InventoryTransactions, and VoiceCommandHistory.

---

## 🚀 Quick Start Guide

### Option 1: Direct Local Execution (Recommended)

#### Prerequisites
- Python 3.10+
- Node.js 18+

#### 1. Backend Setup
```bash
# In the root project folder
pip install -r requirements.txt

# Start FastAPI backend
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
The backend initializes SQLite and automatically seeds the realistic demo database (`dukaanvoice.db`) with Sharma General Store's live figures.

#### 2. Frontend Build / Development
```bash
cd frontend
npm install
npm run build
```
The compiled single-page application is served directly by FastAPI on [http://127.0.0.1:8000](http://127.0.0.1:8000).

For active frontend development with Vite HMR:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

---

### Option 2: Docker & Docker Compose

```bash
# Build and run the single-container full-stack application
docker compose up --build
```
Access the application at [http://localhost:8000](http://localhost:8000).

---

## 🧪 Automated Testing

Run the comprehensive backend test suite:
```bash
python -m pytest backend/tests/test_api.py -v
```
All 10 test suites verify:
- API health and database integrity.
- Real-time calculation of today's sales, expenses, and gross margin.
- NLP intent extraction across all English retail commands.
- End-to-end voice transaction execution with database persistence.
- REST endpoint availability for customers, inventory, sales, expenses, history, and settings.

---

## 🎙️ Supported Voice Commands & Test Prompts

| Workflow | Voice Command Prompt | Expected Action |
|:---|:---|:---|
| **Record Sale** | *"Record a sale of 500 rupees"* | Records ₹500 cash sale, increments revenue & invoice count |
| **Customer Credit** | *"Give 200 credit to Ramesh"* | Adds ₹200 to customer balance, updates credit ledger |
| **Customer Payment** | *"Ramesh paid 300 rupees"* | Deducts ₹300 from customer balance, updates collected metric |
| **Add Inventory** | *"Add 10 packets of rice to inventory"* | Increments rice stock by 10, logs inventory transaction |
| **Check Inventory** | *"Check stock of rice"* | Reports available stock level and price |
| **Record Expense** | *"Record 30 rupees expense for tea"* | Logs ₹30 expense under Refreshments category |
| **Daily Summary** | *"Tell me today's business summary"* | Generates spoken P&L summary with real-time totals |

---

## 📁 Project Structure

```
stitch_dukaanvoice_assistant/
├── backend/
│   ├── __init__.py
│   ├── main.py             # FastAPI entrypoint & router aggregation
│   ├── database.py         # SQLAlchemy engine & SQLite session
│   ├── models.py           # Database models (User, Customer, Product, Sale, Expense, etc.)
│   ├── schemas.py          # Pydantic v2 validation models
│   ├── crud.py             # Business logic & dynamic analytics calculations
│   ├── intent_engine.py    # English NLP regex & entity parser
│   ├── seed.py             # English seed catalog & initial transactions
│   ├── routers/            # Modular FastAPI endpoints
│   └── tests/              # Pytest automated test suite
├── frontend/
│   ├── src/
│   │   ├── components/     # Navigation bar & VoiceModal assistant
│   │   ├── views/          # 8 Core application views (Dashboard, Udhaar, Inventory, etc.)
│   │   ├── services/       # Web Speech API wrapper & REST API client
│   │   └── types.ts        # TypeScript data contracts
│   ├── package.json
│   └── vite.config.ts
├── Dockerfile              # Production multi-stage Docker build
├── docker-compose.yml      # Container orchestration
├── requirements.txt        # Python dependencies
├── README.md               # English project documentation
├── QA_REPORT.md            # Comprehensive release-readiness verification report
└── start.bat / start.sh    # One-click startup scripts
```

---

## 🔒 Security & Privacy

- **No Secrets Exposed**: Works completely offline/locally without requiring third-party API keys or cloud tokens.
- **Database Safety**: Sensitive database files (`.db`) and build caches are properly excluded via `.gitignore`.
- **Confirmation Protection**: All state-modifying voice actions require explicit confirmation before writing to the database.
