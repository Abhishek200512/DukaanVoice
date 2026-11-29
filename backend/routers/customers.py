from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from backend.database import get_db
from backend import crud, schemas, models

router = APIRouter(prefix="/api/customers", tags=["Customers & Udhaar"])

@router.get("", response_model=List[schemas.CustomerOut])
def list_customers(
    skip: int = 0, 
    limit: int = 100, 
    search: Optional[str] = Query(None), 
    db: Session = Depends(get_db)
):
    return crud.get_customers(db, skip=skip, limit=limit, search=search)

@router.post("", response_model=schemas.CustomerOut)
def add_customer(customer_in: schemas.CustomerCreate, db: Session = Depends(get_db)):
    if not customer_in.name.strip():
        raise HTTPException(status_code=400, detail="Customer name cannot be empty")
    return crud.create_customer(db, customer_in)

@router.get("/{customer_id}", response_model=schemas.CustomerOut)
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    cust = crud.get_customer_by_id(db, customer_id)
    if not cust:
        raise HTTPException(status_code=404, detail="Customer not found")
    return cust

@router.get("/{customer_id}/transactions", response_model=List[schemas.CreditTransactionOut])
def get_customer_transactions(customer_id: int, db: Session = Depends(get_db)):
    cust = crud.get_customer_by_id(db, customer_id)
    if not cust:
        raise HTTPException(status_code=404, detail="Customer not found")
    return db.query(models.CreditTransaction).filter(
        models.CreditTransaction.customer_id == customer_id
    ).order_by(models.CreditTransaction.created_at.desc()).all()

@router.post("/{customer_id}/credit-transaction", response_model=schemas.CreditTransactionOut)
def record_credit_or_payment(
    customer_id: int, 
    tx_in: schemas.CreditTransactionCreate, 
    db: Session = Depends(get_db)
):
    if tx_in.amount <= 0:
        raise HTTPException(status_code=400, detail="Transaction amount must be positive")
    
    if tx_in.transaction_type not in ["GIVE_CREDIT", "RECEIVE_PAYMENT"]:
        raise HTTPException(status_code=400, detail="Invalid transaction_type. Must be GIVE_CREDIT or RECEIVE_PAYMENT")

    try:
        _, tx = crud.record_customer_credit_transaction(
            db, 
            customer_id=customer_id, 
            transaction_type=tx_in.transaction_type, 
            amount=tx_in.amount, 
            description=tx_in.description
        )
        return tx
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
