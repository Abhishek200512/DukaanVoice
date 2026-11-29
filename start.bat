@echo off
echo ========================================================
echo Starting DukaanVoice (India Runs on Voice - Round 2)
echo ========================================================
echo.
echo Starting FastAPI Backend & Serving Frontend on port 8000...
echo Access the application at: http://localhost:8000
echo Access API Docs at: http://localhost:8000/docs
echo.
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
