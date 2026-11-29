import datetime
from sqlalchemy.orm import Session
from backend.database import SessionLocal, engine, Base
from backend import models

def seed_database(db: Session):
    # Only seed if tables are empty
    if db.query(models.Product).count() > 0:
        print("Database already seeded.")
        return

    print("Seeding DukaanVoice database with English catalog...")

    # 1. Store User Profile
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

    # 2. Customers
    customers_data = [
        {"name": "Ramesh Kumar", "phone": "+91 98765 43210", "address": "Gali No. 4, Karol Bagh", "total_credit_due": 1150.0, "trust_score": "Reliable", "avatar_url": "https://lh3.googleusercontent.com/aida-public/AB6AXuCCi-wIzQJ537IDUzmmubyrHbDHEH55XUpZ1LF54AwAhEhvabJYXMc5mo_Dd69Vh6VgdoG0rz7sPp93f_2xSrOSJj2umnbqeT8r1GoZreEMU1VgbnQznju1mGVQZJSZvLIgRFSQlFuglV2uMp5XPZLH_UKPVvgUCeEkqYRzHL2jVa8gN8FFCvnBbKVSYwTUh3PXi8XpdBuqDqOVrBPVSAuUEAL1WOXLSfbrIzBEvHfK"},
        {"name": "Suresh Verma", "phone": "+91 98111 22334", "address": "Block B, Karol Bagh", "total_credit_due": 2400.0, "trust_score": "Overdue", "avatar_url": None},
        {"name": "Anita Sharma", "phone": "+91 98222 33445", "address": "House 12, Main Bazar", "total_credit_due": 850.0, "trust_score": "Reliable", "avatar_url": None},
        {"name": "Rajesh Gupta", "phone": "+91 98333 44556", "address": "Shop 4, Market Road", "total_credit_due": 3200.0, "trust_score": "Moderate", "avatar_url": None},
        {"name": "Vikram Singh", "phone": "+91 98444 55667", "address": "Near Shiv Mandir", "total_credit_due": 450.0, "trust_score": "Reliable", "avatar_url": None},
        {"name": "Manoj Tiwari", "phone": "+91 98555 66778", "address": "Street 2", "total_credit_due": 1800.0, "trust_score": "Moderate", "avatar_url": None},
        {"name": "Pooja Verma", "phone": "+91 98666 77889", "address": "Lane 5", "total_credit_due": 650.0, "trust_score": "Reliable", "avatar_url": None},
        {"name": "Dinesh Kumar", "phone": "+91 98777 88990", "address": "Block C", "total_credit_due": 2100.0, "trust_score": "Overdue", "avatar_url": None},
    ]

    customers = []
    for c in customers_data:
        cust = models.Customer(**c)
        db.add(cust)
        customers.append(cust)
    db.commit()

    # 3. Products (Inventory)
    products_data = [
        {"name": "Fortune Sunflower Oil 1L", "category": "Spices & Oils", "price": 145.0, "cost_price": 128.0, "stock_quantity": 2.0, "unit": "packet", "min_stock_threshold": 5.0, "sku": "OIL-FS-01"},
        {"name": "Aashirvaad Whole Wheat Atta 10kg", "category": "Flour & Grains", "price": 420.0, "cost_price": 380.0, "stock_quantity": 4.0, "unit": "bag", "min_stock_threshold": 6.0, "sku": "ATT-AS-10"},
        {"name": "Tata Salt 1kg", "category": "Spices & Oils", "price": 28.0, "cost_price": 22.0, "stock_quantity": 3.0, "unit": "packet", "min_stock_threshold": 8.0, "sku": "SLT-TT-01"},
        {"name": "India Gate Basmati Rice 5kg", "category": "Flour & Grains", "price": 550.0, "cost_price": 480.0, "stock_quantity": 18.0, "unit": "bag", "min_stock_threshold": 5.0, "sku": "RCE-IG-05"},
        {"name": "Madhur Pure Sugar 5kg", "category": "Flour & Grains", "price": 240.0, "cost_price": 215.0, "stock_quantity": 14.0, "unit": "bag", "min_stock_threshold": 5.0, "sku": "SGR-MD-05"},
        {"name": "Tata Tea Gold 500g", "category": "Store Essentials", "price": 310.0, "cost_price": 270.0, "stock_quantity": 12.0, "unit": "packet", "min_stock_threshold": 4.0, "sku": "TEA-TG-05"},
        {"name": "Toor Dal Premium 1kg", "category": "Pulses", "price": 165.0, "cost_price": 142.0, "stock_quantity": 25.0, "unit": "packet", "min_stock_threshold": 8.0, "sku": "DAL-TR-01"},
        {"name": "Moong Dal Dhuli 1kg", "category": "Pulses", "price": 135.0, "cost_price": 115.0, "stock_quantity": 20.0, "unit": "packet", "min_stock_threshold": 6.0, "sku": "DAL-MG-01"},
        {"name": "Maggi 2-Minute Noodles 12-Pack", "category": "Snacks & Biscuits", "price": 168.0, "cost_price": 145.0, "stock_quantity": 16.0, "unit": "packet", "min_stock_threshold": 5.0, "sku": "NDL-MG-12"},
        {"name": "Parle-G Gold Biscuits Pack", "category": "Snacks & Biscuits", "price": 30.0, "cost_price": 24.0, "stock_quantity": 45.0, "unit": "packet", "min_stock_threshold": 10.0, "sku": "BSC-PG-01"},
        {"name": "Surf Excel Easy Wash 1kg", "category": "Store Essentials", "price": 140.0, "cost_price": 120.0, "stock_quantity": 15.0, "unit": "packet", "min_stock_threshold": 4.0, "sku": "SRF-EX-01"},
        {"name": "Amul Pure Ghee 1L", "category": "Spices & Oils", "price": 630.0, "cost_price": 570.0, "stock_quantity": 9.0, "unit": "packet", "min_stock_threshold": 3.0, "sku": "GHE-AM-01"},
        {"name": "Everest Turmeric Powder 200g", "category": "Spices & Oils", "price": 48.0, "cost_price": 39.0, "stock_quantity": 22.0, "unit": "packet", "min_stock_threshold": 5.0, "sku": "SPC-HL-02"},
        {"name": "Catch Red Chilli Powder 200g", "category": "Spices & Oils", "price": 65.0, "cost_price": 52.0, "stock_quantity": 18.0, "unit": "packet", "min_stock_threshold": 5.0, "sku": "SPC-MR-02"},
        {"name": "Dettol Original Soap 4x100g", "category": "Store Essentials", "price": 140.0, "cost_price": 122.0, "stock_quantity": 11.0, "unit": "packet", "min_stock_threshold": 4.0, "sku": "SOP-DT-04"}
    ]

    for p in products_data:
        prod = models.Product(**p)
        db.add(prod)
    db.commit()

    # 4. Expenses for today (~₹2,400)
    now_utc = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    expenses_data = [
        {"category": "Freight / Transport", "description": "Tempo transport and loading from wholesale market", "amount": 1250.0, "payment_mode": "CASH", "expense_date": now_utc},
        {"category": "Electricity / Utilities", "description": "Shop electricity meter partial bill payment", "amount": 850.0, "payment_mode": "UPI", "expense_date": now_utc},
        {"category": "Refreshments & Tea", "description": "Morning tea and snacks for store staff", "amount": 300.0, "payment_mode": "CASH", "expense_date": now_utc},
    ]
    for e in expenses_data:
        exp = models.Expense(**e)
        db.add(exp)
    db.commit()

    # 5. Sales for today (~₹14,850)
    sales_data = [
        {"invoice_number": "INV-20261129-0001", "total_amount": 1850.0, "payment_mode": "UPI", "notes": "Grocery essentials", "customer_id": customers[0].id},
        {"invoice_number": "INV-20261129-0002", "total_amount": 3400.0, "payment_mode": "CASH", "notes": "Monthly ration", "customer_id": customers[2].id},
        {"invoice_number": "INV-20261129-0003", "total_amount": 950.0, "payment_mode": "CASH", "notes": "Snacks & oil", "customer_id": None},
        {"invoice_number": "INV-20261129-0004", "total_amount": 2650.0, "payment_mode": "UPI", "notes": "Rice, Atta & Dal", "customer_id": customers[4].id},
        {"invoice_number": "INV-20261129-0005", "total_amount": 6000.0, "payment_mode": "CASH", "notes": "Bulk provisions", "customer_id": None},
    ]
    for s in sales_data:
        sale = models.Sale(**s)
        db.add(sale)
    db.commit()

    # 6. Credit transactions for today (e.g. ₹1,850 collected)
    db.add(models.CreditTransaction(
        customer_id=customers[0].id,
        transaction_type="RECEIVE_PAYMENT",
        amount=1150.0,
        remaining_balance=1150.0,
        description="Cash payment received from Ramesh Kumar",
        created_at=now_utc
    ))
    db.add(models.CreditTransaction(
        customer_id=customers[2].id,
        transaction_type="RECEIVE_PAYMENT",
        amount=700.0,
        remaining_balance=850.0,
        description="UPI payment received from Anita Sharma",
        created_at=now_utc
    ))
    db.commit()

    print("Seed complete: Sharma General Store loaded with live realistic English metrics!")

if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_database(db)
    db.close()
