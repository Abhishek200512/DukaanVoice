from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend import crud, schemas

router = APIRouter(prefix="/api/expenses", tags=["Expenses"])

@router.get("", response_model=List[schemas.ExpenseOut])
def list_expenses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_expenses(db, skip=skip, limit=limit)

@router.post("", response_model=schemas.ExpenseOut)
def record_expense(expense_in: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    if expense_in.amount <= 0:
        raise HTTPException(status_code=400, detail="Expense amount must be greater than zero")
    return crud.create_expense(db, expense_in)
