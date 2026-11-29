import datetime
import uuid
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import func, or_, desc

from backend import models, schemas

# --- User / Store Settings ---
def get_or_create_user(db: Session) -> models.User:
    user = db.query(models.User).first()
    if not user:
        user = models.User(
            name="Rakesh Sharma",
            shop_name="Sharma General Store",
            phone="+91 98765 43210",
            address="Karol Bagh, New Delhi",
            language="en",
            auto_tts=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user

def update_user(db: Session, update_data: schemas.UserUpdate) -> models.User:
    user = get_or_create_user(db)
    for key, value in update_data.model_dump(exclude_unset=True).items():
        setattr(user, key, value)
    db.commit()
    db.refresh(user)
    return user

# --- Products & Inventory ---
def get_products(db: Session, skip: int = 0, limit: int = 200, category: Optional[str] = None, search: Optional[str] = None):
    query = db.query(models.Product)
    if category and category != "All":
        query = query.filter(models.Product.category.ilike(f"%{category}%"))
    if search:
        search_filter = or_(
            models.Product.name.ilike(f"%{search}%"),
            models.Product.category.ilike(f"%{search}%")
        )
        query = query.filter(search_filter)
    return query.order_by(models.Product.name.asc()).offset(skip).limit(limit).all()

def get_product_by_id(db: Session, product_id: int) -> Optional[models.Product]:
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def find_product_by_name(db: Session, name_query: str) -> Optional[models.Product]:
    name_clean = name_query.strip().lower()
    return db.query(models.Product).filter(models.Product.name.ilike(f"%{name_clean}%")).first()

def create_product(db: Session, prod: schemas.ProductCreate) -> models.Product:
    db_prod = models.Product(**prod.model_dump())
    db.add(db_prod)
    db.commit()
    db.refresh(db_prod)
    # Log initial inventory transaction
    if db_prod.stock_quantity > 0:
        inv_log = models.InventoryTransaction(
            product_id=db_prod.id,
            transaction_type="IN",
            quantity_change=db_prod.stock_quantity,
            previous_quantity=0.0,
            new_quantity=db_prod.stock_quantity,
            reason="Initial stock setup"
        )
        db.add(inv_log)
        db.commit()
    return db_prod

def update_product_stock(db: Session, product_id: int, quantity_change: float, reason: str = "Manual adjustment") -> Optional[models.Product]:
    prod = get_product_by_id(db, product_id)
    if not prod:
        return None
    prev_qty = prod.stock_quantity
    new_qty = max(0.0, prev_qty + quantity_change)
    prod.stock_quantity = new_qty
    
    trans_type = "IN" if quantity_change >= 0 else "OUT"
    inv_log = models.InventoryTransaction(
        product_id=prod.id,
        transaction_type=trans_type,
        quantity_change=quantity_change,
        previous_quantity=prev_qty,
        new_quantity=new_qty,
        reason=reason
    )
    db.add(inv_log)
    db.commit()
    db.refresh(prod)
    return prod

# --- Customers & Udhaar Khata ---
def get_customers(db: Session, skip: int = 0, limit: int = 100, search: Optional[str] = None):
    query = db.query(models.Customer)
    if search:
        query = query.filter(
            or_(
                models.Customer.name.ilike(f"%{search}%"),
                models.Customer.phone.ilike(f"%{search}%")
            )
        )
    return query.order_by(desc(models.Customer.total_credit_due)).offset(skip).limit(limit).all()

def get_customer_by_id(db: Session, customer_id: int) -> Optional[models.Customer]:
    return db.query(models.Customer).filter(models.Customer.id == customer_id).first()

def find_customer_by_name(db: Session, name_query: str) -> Optional[models.Customer]:
    name_clean = name_query.strip().lower()
    customer = db.query(models.Customer).filter(models.Customer.name.ilike(f"%{name_clean}%")).first()
    if not customer:
        stripped = name_clean.replace("ji", "").replace("mr", "").replace("mr.", "").strip()
        if stripped and len(stripped) >= 3:
            customer = db.query(models.Customer).filter(models.Customer.name.ilike(f"%{stripped}%")).first()
    return customer

def create_customer(db: Session, customer_in: schemas.CustomerCreate) -> models.Customer:
    db_cust = models.Customer(**customer_in.model_dump())
    db.add(db_cust)
    db.commit()
    db.refresh(db_cust)
    return db_cust

def record_customer_credit_transaction(
    db: Session, 
    customer_id: int, 
    transaction_type: str, 
    amount: float, 
    description: Optional[str] = None
) -> Tuple[models.Customer, models.CreditTransaction]:
    customer = get_customer_by_id(db, customer_id)
    if not customer:
        raise ValueError(f"Customer with ID {customer_id} not found")
    
    if transaction_type == "GIVE_CREDIT":
        customer.total_credit_due += amount
    elif transaction_type == "RECEIVE_PAYMENT":
        customer.total_credit_due = max(0.0, customer.total_credit_due - amount)
    else:
        raise ValueError(f"Invalid transaction type {transaction_type}")
    
    credit_tx = models.CreditTransaction(
        customer_id=customer.id,
        transaction_type=transaction_type,
        amount=amount,
        remaining_balance=customer.total_credit_due,
        description=description or ("Credit Given" if transaction_type == "GIVE_CREDIT" else "Payment Received")
    )
    db.add(credit_tx)
    db.commit()
    db.refresh(customer)
    db.refresh(credit_tx)
    return customer, credit_tx

# --- Sales Management ---
def create_sale(db: Session, sale_in: schemas.SaleCreate) -> models.Sale:
    now_utc = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    invoice_number = f"INV-{now_utc.strftime('%Y%m%d%H%M%S')}-{uuid.uuid4().hex[:4].upper()}"
    
    # If customer name provided without customer_id, try to find or create customer
    customer_id = sale_in.customer_id
    if not customer_id and sale_in.customer_name:
        existing_cust = find_customer_by_name(db, sale_in.customer_name)
        if existing_cust:
            customer_id = existing_cust.id
        else:
            new_cust = models.Customer(name=sale_in.customer_name)
            db.add(new_cust)
            db.commit()
            db.refresh(new_cust)
            customer_id = new_cust.id

    db_sale = models.Sale(
        invoice_number=invoice_number,
        customer_id=customer_id,
        total_amount=sale_in.total_amount,
        payment_mode=sale_in.payment_mode,
        notes=sale_in.notes
    )
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)

    # Process items and deduct inventory if product linked
    for item in sale_in.items:
        prod_id = item.product_id
        if not prod_id and item.product_name:
            matched_prod = find_product_by_name(db, item.product_name)
            if matched_prod:
                prod_id = matched_prod.id

        subtotal = item.quantity * item.unit_price
        db_item = models.SaleItem(
            sale_id=db_sale.id,
            product_id=prod_id,
            product_name=item.product_name,
            quantity=item.quantity,
            unit_price=item.unit_price,
            subtotal=subtotal
        )
        db.add(db_item)

        # Deduct stock
        if prod_id:
            update_product_stock(db, prod_id, -item.quantity, f"Sale {invoice_number}")

    # If sale is on CREDIT, also update customer credit balance
    if sale_in.payment_mode == "CREDIT" and customer_id:
        record_customer_credit_transaction(
            db, 
            customer_id, 
            "GIVE_CREDIT", 
            sale_in.total_amount, 
            f"Credit Sale ({invoice_number})"
        )

    db.commit()
    db.refresh(db_sale)
    return db_sale

def get_sales(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Sale).order_by(desc(models.Sale.created_at)).offset(skip).limit(limit).all()

# --- Expenses ---
def create_expense(db: Session, expense_in: schemas.ExpenseCreate) -> models.Expense:
    now_utc = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    exp = models.Expense(
        category=expense_in.category,
        description=expense_in.description,
        amount=expense_in.amount,
        payment_mode=expense_in.payment_mode,
        expense_date=expense_in.expense_date or now_utc
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp

def get_expenses(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Expense).order_by(desc(models.Expense.created_at)).offset(skip).limit(limit).all()

# --- Voice Command Logs ---
def log_voice_command(
    db: Session,
    raw_transcript: str,
    detected_intent: str,
    confidence: float,
    parsed_entities: str,
    status: str,
    response_message: str,
    spoken_response: str
) -> models.VoiceCommandHistory:
    log_entry = models.VoiceCommandHistory(
        raw_transcript=raw_transcript,
        detected_intent=detected_intent,
        confidence=confidence,
        parsed_entities=parsed_entities,
        status=status,
        response_message=response_message,
        spoken_response=spoken_response
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry

def get_voice_history(db: Session, limit: int = 20):
    return db.query(models.VoiceCommandHistory).order_by(desc(models.VoiceCommandHistory.created_at)).limit(limit).all()

# --- Real-Time Dashboard & Hisaab Analytics ---
def calculate_dashboard_metrics(db: Session) -> schemas.DashboardMetrics:
    now_utc = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    today_start = now_utc.replace(hour=0, minute=0, second=0, microsecond=0)
    yesterday_start = today_start - datetime.timedelta(days=1)

    # Today's Sales
    today_sales_res = db.query(func.coalesce(func.sum(models.Sale.total_amount), 0.0), func.count(models.Sale.id))\
        .filter(models.Sale.created_at >= today_start).first()
    today_sales = float(today_sales_res[0])
    today_bills = int(today_sales_res[1])

    # Yesterday's Sales
    yesterday_sales_res = db.query(func.coalesce(func.sum(models.Sale.total_amount), 0.0))\
        .filter(models.Sale.created_at >= yesterday_start, models.Sale.created_at < today_start).scalar()
    yesterday_sales = float(yesterday_sales_res or 0.0)

    # Growth percent
    growth = 0.0
    if yesterday_sales > 0:
        growth = round(((today_sales - yesterday_sales) / yesterday_sales) * 100, 1)
    elif today_sales > 0:
        growth = 100.0

    # Today's Expenses
    today_exp_res = db.query(func.coalesce(func.sum(models.Expense.amount), 0.0), func.count(models.Expense.id))\
        .filter(models.Expense.created_at >= today_start).first()
    today_expenses = float(today_exp_res[0])
    expenses_count = int(today_exp_res[1])

    # Estimated Gross Profit (Assuming ~25% gross margin on sales minus direct expenses)
    est_margin_rate = 0.245
    estimated_gross_profit = round(max(0.0, (today_sales * est_margin_rate) - (today_expenses * 0.1)), 2)
    margin_percent = round((estimated_gross_profit / today_sales * 100) if today_sales > 0 else 24.3, 1)

    # Total Customer Credit Due & Count
    credit_res = db.query(
        func.coalesce(func.sum(models.Customer.total_credit_due), 0.0),
        func.count(models.Customer.id)
    ).filter(models.Customer.total_credit_due > 0).first()
    total_credit_due = float(credit_res[0])
    credit_customers_count = int(credit_res[1])

    # Today's Credit Recovered / Collected
    collected_res = db.query(func.coalesce(func.sum(models.CreditTransaction.amount), 0.0))\
        .filter(
            models.CreditTransaction.transaction_type == "RECEIVE_PAYMENT",
            models.CreditTransaction.created_at >= today_start
        ).scalar()
    today_credit_collected = float(collected_res or 0.0)

    # Inventory Metrics
    total_prods = db.query(func.count(models.Product.id)).scalar() or 0
    low_stock_prods = db.query(models.Product).filter(models.Product.stock_quantity <= models.Product.min_stock_threshold).all()
    low_stock_count = len(low_stock_prods)

    total_stock_value = db.query(func.coalesce(func.sum(models.Product.price * models.Product.stock_quantity), 0.0)).scalar() or 0.0

    # Recent combined transactions (Sales, Expenses, Credit)
    recent_txs = []
    recent_sales = db.query(models.Sale).order_by(desc(models.Sale.created_at)).limit(5).all()
    for s in recent_sales:
        cust_name = s.customer.name if s.customer else "Walk-in Cash Customer"
        recent_txs.append({
            "id": f"sale-{s.id}",
            "type": "SALE",
            "title": f"Sale: {cust_name}",
            "subtitle": f"Receipt #{s.invoice_number[-6:]} • {s.payment_mode}",
            "amount": s.total_amount,
            "is_positive": True,
            "tag": "Sale",
            "time": s.created_at.strftime("%I:%M %p")
        })

    recent_expenses = db.query(models.Expense).order_by(desc(models.Expense.created_at)).limit(3).all()
    for e in recent_expenses:
        recent_txs.append({
            "id": f"exp-{e.id}",
            "type": "EXPENSE",
            "title": f"Expense: {e.description}",
            "subtitle": f"{e.category} • {e.payment_mode}",
            "amount": e.amount,
            "is_positive": False,
            "tag": "Expense",
            "time": e.created_at.strftime("%I:%M %p")
        })

    recent_credits = db.query(models.CreditTransaction).order_by(desc(models.CreditTransaction.created_at)).limit(3).all()
    for c in recent_credits:
        is_give = c.transaction_type == "GIVE_CREDIT"
        recent_txs.append({
            "id": f"credit-{c.id}",
            "type": "CREDIT",
            "title": f"{c.customer.name}: {'Credit Given' if is_give else 'Payment Received'}",
            "subtitle": f"Balance: ₹{c.remaining_balance:,.0f}",
            "amount": c.amount,
            "is_positive": not is_give,
            "tag": "Credit" if is_give else "Payment",
            "time": c.created_at.strftime("%I:%M %p")
        })

    low_stock_list = [
        {
            "id": p.id,
            "name": p.name,
            "stock": p.stock_quantity,
            "threshold": p.min_stock_threshold,
            "unit": p.unit,
            "price": p.price
        } for p in low_stock_prods[:5]
    ]

    return schemas.DashboardMetrics(
        today_sales=today_sales,
        yesterday_sales=yesterday_sales,
        sales_growth_percent=growth,
        today_bills_count=today_bills,
        today_expenses=today_expenses,
        expenses_count=expenses_count,
        estimated_gross_profit=estimated_gross_profit,
        gross_margin_percent=margin_percent,
        total_credit_due=total_credit_due,
        credit_customers_count=credit_customers_count,
        today_credit_collected=today_credit_collected,
        total_products_count=total_prods,
        low_stock_count=low_stock_count,
        total_stock_value=round(float(total_stock_value), 2),
        recent_transactions=recent_txs[:8],
        low_stock_products=low_stock_list
    )

def calculate_daily_hisaab(db: Session) -> schemas.DailyHisaabSummary:
    metrics = calculate_dashboard_metrics(db)
    today_str = datetime.datetime.now().strftime("%d %B %Y")

    cogs = round(metrics.today_sales * 0.755, 2)
    in_hand_cash = max(0.0, round(metrics.today_sales - metrics.today_expenses + metrics.today_credit_collected, 2))

    english_summary = (
        f"Today's total sales are ₹{metrics.today_sales:,.0f}. Total expenses are ₹{metrics.today_expenses:,.0f}. "
        f"Estimated gross profit is ₹{metrics.estimated_gross_profit:,.0f}. Customer credit collected today is ₹{metrics.today_credit_collected:,.0f}, "
        f"with {metrics.low_stock_count} products running low in stock."
    )

    return schemas.DailyHisaabSummary(
        date=today_str,
        total_sales=metrics.today_sales,
        total_expenses=metrics.today_expenses,
        cogs=cogs,
        estimated_gross_profit=metrics.estimated_gross_profit,
        gross_margin_percent=metrics.gross_margin_percent,
        in_hand_cash=in_hand_cash,
        total_credit_due=metrics.total_credit_due,
        credit_collected_today=metrics.today_credit_collected,
        bills_count=metrics.today_bills_count,
        low_stock_count=metrics.low_stock_count,
        spoken_summary=english_summary
    )
