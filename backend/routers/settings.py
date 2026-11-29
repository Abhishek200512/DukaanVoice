from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database import get_db, engine, Base
from backend import crud, schemas, models
from backend.seed import seed_database

router = APIRouter(prefix="/api/settings", tags=["Settings"])

@router.get("", response_model=schemas.UserOut)
def get_settings(db: Session = Depends(get_db)):
    return crud.get_or_create_user(db)

@router.put("", response_model=schemas.UserOut)
def update_settings(update_data: schemas.UserUpdate, db: Session = Depends(get_db)):
    return crud.update_user(db, update_data)

@router.post("/reset-seed")
def reset_seed_data(db: Session = Depends(get_db)):
    # Drop all tables and recreate, then seed
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    seed_database(db)
    return {"message": "Database reset and seeded with initial Kirana store data successfully!"}
