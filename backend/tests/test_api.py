import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.database import SessionLocal
from backend.intent_engine import parse_voice_command, execute_confirmed_intent

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_dashboard_metrics():
    response = client.get("/api/dashboard/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "today_sales" in data
    assert "today_expenses" in data
    assert "estimated_gross_profit" in data
    assert "total_credit_due" in data
    assert "recent_transactions" in data
    assert "low_stock_products" in data

def test_intent_engine_sales():
    res = parse_voice_command("Record a sale of 500 rupees")
    assert res.intent == "RECORD_SALE"
    assert res.parameters.get("amount") == 500.0
    assert res.requires_confirmation is True

def test_intent_engine_credit():
    res = parse_voice_command("Give 200 credit to Ramesh")
    assert res.intent == "ADD_CUSTOMER_CREDIT"
    assert "Ramesh" in res.parameters.get("customer_name")
    assert res.parameters.get("amount") == 200.0
    assert res.requires_confirmation is True

def test_intent_engine_payment():
    res = parse_voice_command("Sharma paid 300 rupees")
    assert res.intent == "RECORD_CUSTOMER_PAYMENT"
    assert "Sharma" in res.parameters.get("customer_name")
    assert res.parameters.get("amount") == 300.0
    assert res.requires_confirmation is True

def test_intent_engine_inventory():
    res = parse_voice_command("Add 10 packets of rice to inventory")
    assert res.intent == "ADD_INVENTORY"
    assert res.parameters.get("quantity") == 10.0
    assert res.requires_confirmation is True

def test_intent_engine_expense():
    res = parse_voice_command("Record 30 rupees expense for tea")
    assert res.intent == "RECORD_EXPENSE"
    assert res.parameters.get("amount") == 30.0
    assert res.requires_confirmation is True

def test_intent_engine_daily_summary():
    res = parse_voice_command("Tell me today's business summary")
    assert res.intent == "DAILY_SUMMARY"
    assert res.requires_confirmation is False

def test_execute_voice_workflow():
    db = SessionLocal()
    try:
        # Test Sale via voice
        sale_res = execute_confirmed_intent(
            db, 
            "RECORD_SALE", 
            {"amount": 450.0, "payment_mode": "CASH"}, 
            "Record sale of 450 rupees"
        )
        assert sale_res.status == "EXECUTED"
        assert sale_res.data.get("amount") == 450.0

        # Test Credit via voice
        credit_res = execute_confirmed_intent(
            db,
            "ADD_CUSTOMER_CREDIT",
            {"customer_name": "Ramesh Kumar", "amount": 100.0},
            "Give 100 rupees credit to Ramesh Kumar"
        )
        assert credit_res.status == "EXECUTED"

        # Test Payment via voice
        pay_res = execute_confirmed_intent(
            db,
            "RECORD_CUSTOMER_PAYMENT",
            {"customer_name": "Ramesh Kumar", "amount": 50.0},
            "Ramesh Kumar paid 50 rupees"
        )
        assert pay_res.status == "EXECUTED"
    finally:
        db.close()

def test_all_rest_endpoints():
    # 1. Customers
    cust_res = client.get("/api/customers")
    assert cust_res.status_code == 200
    assert isinstance(cust_res.json(), list)

    # 2. Inventory
    inv_res = client.get("/api/inventory/products")
    assert inv_res.status_code == 200
    assert isinstance(inv_res.json(), list)

    # 3. Sales
    sales_res = client.get("/api/sales")
    assert sales_res.status_code == 200
    assert isinstance(sales_res.json(), list)

    # 4. Expenses
    exp_res = client.get("/api/expenses")
    assert exp_res.status_code == 200
    assert isinstance(exp_res.json(), list)

    # 5. Daily Hisaab
    hisaab_res = client.get("/api/history/daily-hisaab")
    assert hisaab_res.status_code == 200
    assert "total_sales" in hisaab_res.json()

    # 6. Settings
    set_res = client.get("/api/settings")
    assert set_res.status_code == 200
    assert "shop_name" in set_res.json()

def test_favicon_no_404():
    fav_res = client.get("/favicon.ico")
    assert fav_res.status_code in (200, 204)

def test_input_validation_rejects_non_positive_amounts():
    bad_sale = client.post("/api/sales", json={"total_amount": -50, "payment_mode": "CASH", "items": []})
    assert bad_sale.status_code == 400
    bad_exp = client.post("/api/expenses", json={"category": "Tea", "description": "Test", "amount": 0, "payment_mode": "CASH"})
    assert bad_exp.status_code == 400
