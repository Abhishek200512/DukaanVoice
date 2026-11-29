from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from backend.database import get_db
from backend import crud, schemas

router = APIRouter(prefix="/api/sales", tags=["Sales"])

@router.get("", response_model=List[schemas.SaleOut])
def list_sales(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    sales = crud.get_sales(db, skip=skip, limit=limit)
    out = []
    for s in sales:
        sale_dict = {
            "id": s.id,
            "invoice_number": s.invoice_number,
            "customer_id": s.customer_id,
            "customer_name": s.customer.name if s.customer else "Cash Customer",
            "total_amount": s.total_amount,
            "payment_mode": s.payment_mode,
            "notes": s.notes,
            "created_at": s.created_at,
            "items": s.items
        }
        out.append(sale_dict)
    return out

@router.post("", response_model=schemas.SaleOut)
def record_sale(sale_in: schemas.SaleCreate, db: Session = Depends(get_db)):
    if sale_in.total_amount <= 0:
        raise HTTPException(status_code=400, detail="Sale amount must be greater than zero")
    sale = crud.create_sale(db, sale_in)
    return {
        "id": sale.id,
        "invoice_number": sale.invoice_number,
        "customer_id": sale.customer_id,
        "customer_name": sale.customer.name if sale.customer else "Cash Customer",
        "total_amount": sale.total_amount,
        "payment_mode": sale.payment_mode,
        "notes": sale.notes,
        "created_at": sale.created_at,
        "items": sale.items
    }
