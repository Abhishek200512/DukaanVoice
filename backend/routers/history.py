from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database import get_db
from backend import crud, schemas

router = APIRouter(prefix="/api/history", tags=["History & Reports"])

@router.get("/daily-hisaab", response_model=schemas.DailyHisaabSummary)
def get_daily_hisaab(db: Session = Depends(get_db)):
    return crud.calculate_daily_hisaab(db)
