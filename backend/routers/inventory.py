from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from backend.database import get_db
from backend import crud, schemas, models

router = APIRouter(prefix="/api/inventory", tags=["Inventory"])

@router.get("/products", response_model=List[schemas.ProductOut])
def list_products(
    skip: int = 0, 
    limit: int = 200, 
    category: Optional[str] = Query(None), 
    search: Optional[str] = Query(None), 
    db: Session = Depends(get_db)
):
    return crud.get_products(db, skip=skip, limit=limit, category=category, search=search)

@router.post("/products", response_model=schemas.ProductOut)
def create_product(prod_in: schemas.ProductCreate, db: Session = Depends(get_db)):
    if prod_in.price < 0:
        raise HTTPException(status_code=400, detail="Price cannot be negative")
    return crud.create_product(db, prod_in)

@router.get("/products/{product_id}", response_model=schemas.ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    prod = crud.get_product_by_id(db, product_id)
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    return prod

@router.post("/products/{product_id}/stock", response_model=schemas.ProductOut)
def adjust_stock(
    product_id: int, 
    adjust_in: schemas.ProductStockAdjust, 
    db: Session = Depends(get_db)
):
    prod = crud.update_product_stock(
        db, 
        product_id=product_id, 
        quantity_change=adjust_in.quantity_change, 
        reason=adjust_in.reason or "Stock Adjustment"
    )
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    return prod
