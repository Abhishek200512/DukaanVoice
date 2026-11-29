import re
import os
import json
from typing import Dict, Any, Optional, Tuple
from sqlalchemy.orm import Session
from backend import crud, schemas

def extract_amount(text: str) -> Optional[float]:
    clean = text.lower().strip()
    # Pattern 1: ₹500 or $500 or Rs. 500 or Rs 500
    m = re.search(r'(?:[₹$]|rs\.?|inr)\s*([0-9]+(?:\.[0-9]+)?)', clean)
    if m:
        return float(m.group(1))

    # Pattern 2: 500 rupees / 500 rs / 500 bucks / 500 cash
    m = re.search(r'([0-9]+(?:\.[0-9]+)?)\s*(?:rupees|rupee|rs|inr|bucks)', clean)
    if m:
        return float(m.group(1))

    # Pattern 3: + 500 or +500
    m = re.search(r'\+\s*([0-9]+(?:\.[0-9]+)?)', clean)
    if m:
        return float(m.group(1))

    # Pattern 4: sale of 500, credit of 200, paid 300, expense 50
    m = re.search(r'(?:sale|credit|paid|payment|expense|receive|give)\s*(?:of|for)?\s*([0-9]+(?:\.[0-9]+)?)', clean)
    if m:
        return float(m.group(1))

    # Pattern 5: Any standalone 2-to-6 digit number
    m = re.search(r'\b([0-9]{2,6})\b', clean)
    if m:
        return float(m.group(1))

    return None

def extract_quantity(text: str) -> Tuple[Optional[float], Optional[str]]:
    clean = text.lower().strip()
    unit_map = {
        'packet': 'packet', 'packets': 'packet', 'pack': 'packet', 'packs': 'packet',
        'bag': 'bag', 'bags': 'bag', 'sack': 'bag', 'sacks': 'bag',
        'kg': 'kg', 'kgs': 'kg', 'kilo': 'kg', 'kilos': 'kg', 'kilogram': 'kg', 'kilograms': 'kg',
        'litre': 'litre', 'litres': 'litre', 'liter': 'litre', 'liters': 'litre', 'l': 'litre',
        'piece': 'piece', 'pieces': 'piece', 'pcs': 'piece',
        'box': 'box', 'boxes': 'box'
    }

    for word, norm_unit in unit_map.items():
        m = re.search(rf'([0-9]+(?:\.[0-9]+)?)\s*{word}', clean)
        if m:
            return float(m.group(1)), norm_unit

    m = re.search(r'\b([0-9]{1,4})\b', clean)
    if m:
        val = float(m.group(1))
        if val <= 100:
            return val, "packet"

    return None, None

def extract_customer_name(text: str) -> Optional[str]:
    clean = text.strip()
    patterns = [
        r'(?:credit\s+(?:for|to)|give\s+(?:credit\s+to)?|to)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)',
        r'([A-Za-z]+(?:\s+[A-Za-z]+)?)\s+(?:paid|credit|payment|due|account|settled)',
        r'(?:receive|from)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)'
    ]
    stopwords = {'today', 'sale', 'cash', 'upi', 'credit', 'expense', 'stock', 'store', 'shop', 'packet', 'rice', 'tea'}
    
    for pat in patterns:
        m = re.search(pat, clean, re.IGNORECASE)
        if m:
            name = m.group(1).strip()
            if name.lower() not in stopwords and len(name) >= 3:
                return name.title()
    return None

def extract_product_name(text: str) -> Optional[str]:
    clean = text.lower()
    known_products = [
        ("rice", "India Gate Basmati Rice 5kg"),
        ("basmati", "India Gate Basmati Rice 5kg"),
        ("flour", "Aashirvaad Whole Wheat Atta 10kg"),
        ("atta", "Aashirvaad Whole Wheat Atta 10kg"),
        ("wheat", "Aashirvaad Whole Wheat Atta 10kg"),
        ("oil", "Fortune Sunflower Oil 1L"),
        ("sunflower", "Fortune Sunflower Oil 1L"),
        ("sugar", "Madhur Pure Sugar 5kg"),
        ("dal", "Toor Dal Premium 1kg"),
        ("pulses", "Toor Dal Premium 1kg"),
        ("lentils", "Toor Dal Premium 1kg"),
        ("tea", "Tata Tea Gold 500g"),
        ("chai", "Tata Tea Gold 500g"),
        ("noodles", "Maggi 2-Minute Noodles 12-Pack"),
        ("maggi", "Maggi 2-Minute Noodles 12-Pack"),
        ("soap", "Dettol Original Soap 4x100g"),
        ("detergent", "Surf Excel Easy Wash 1kg"),
        ("surf", "Surf Excel Easy Wash 1kg"),
        ("salt", "Tata Salt 1kg"),
        ("ghee", "Amul Pure Ghee 1L"),
        ("turmeric", "Everest Turmeric Powder 200g"),
        ("chilli", "Catch Red Chilli Powder 200g")
    ]
    for kw, full_name in known_products:
        if kw in clean:
            return full_name
    return None

def extract_expense_category(text: str) -> Tuple[str, str]:
    clean = text.lower()
    if any(k in clean for k in ['tea', 'coffee', 'snacks', 'breakfast', 'refreshments', 'chai']):
        return "Tea / Refreshments", "Tea and snacks for shop"
    elif any(k in clean for k in ['electricity', 'power', 'light', 'utility', 'bill']):
        return "Electricity / Utilities", "Shop electricity bill payment"
    elif any(k in clean for k in ['freight', 'transport', 'tempo', 'cartage', 'delivery']):
        return "Freight / Transport", "Wholesale transport and labor"
    elif any(k in clean for k in ['rent', 'shop rent']):
        return "Shop Rent", "Monthly shop premises rent"
    elif any(k in clean for k in ['salary', 'wage', 'helper', 'staff']):
        return "Staff Salary", "Store assistant wages"
    return "Shop Maintenance", text.strip()

def parse_voice_command(transcript: str, language: str = "en-IN", db: Optional[Session] = None) -> schemas.VoiceResponse:
    text = transcript.strip()
    clean = text.lower()

    # 1. DAILY_SUMMARY
    # "Tell me today's business summary", "What is today's summary?", "Show today's accounts", "Daily summary"
    if any(k in clean for k in ['summary', 'report', 'hisaab', 'profit', 'balance', 'performance', 'p&l', 'p and l']):
        if any(k in clean for k in ['today', 'daily', 'show', 'tell', 'what', 'give', 'current']):
            return schemas.VoiceResponse(
                intent="DAILY_SUMMARY",
                confidence=0.98,
                parameters={"scope": "today"},
                requires_confirmation=False,
                confirmation_prompt="Today's business summary is ready.",
                spoken_response="Here is today's business summary.",
                status="SUCCESS"
            )

    # 2. CHECK_INVENTORY
    # "Check stock of rice", "Check sugar stock", "How much oil is left?", "Check low stock items"
    if any(k in clean for k in ['check stock', 'how much', 'stock check', 'is left', 'available stock', 'low stock']):
        prod_name = extract_product_name(text)
        return schemas.VoiceResponse(
            intent="CHECK_INVENTORY",
            confidence=0.95,
            parameters={"product_name": prod_name or text},
            requires_confirmation=False,
            confirmation_prompt=f"Checking stock for {prod_name or 'item'}.",
            spoken_response=f"Checking stock for {prod_name or 'item'}.",
            status="SUCCESS"
        )

    # 3. ADD_INVENTORY
    # "Add 10 packets of rice to stock", "Add 5 bags of flour", "Add 10 packets of sugar"
    if any(k in clean for k in ['add', 'received', 'stock up']) and any(k in clean for k in ['stock', 'packet', 'packets', 'bag', 'bags', 'kg', 'inventory']):
        qty, unit = extract_quantity(text)
        prod_name = extract_product_name(text) or "Grocery Provisions"
        qty = qty or 10.0
        unit = unit or "packet"

        return schemas.VoiceResponse(
            intent="ADD_INVENTORY",
            confidence=0.96,
            parameters={
                "product_name": prod_name,
                "quantity": qty,
                "unit": unit
            },
            requires_confirmation=True,
            confirmation_prompt=f"Do you want to add {qty:.0f} {unit} of {prod_name} to inventory?",
            spoken_response=f"Should I add {qty:.0f} {unit} of {prod_name} to inventory?",
            status="CONFIRMATION_REQUIRED"
        )

    # 4. RECORD_CUSTOMER_PAYMENT
    # "Ramesh paid 300 rupees", "Receive 300 from Ramesh", "Record 300 payment from Sharma", "Sharma paid 300"
    if any(k in clean for k in ['paid', 'payment', 'receive', 'received', 'settled', 'returned']):
        amount = extract_amount(text)
        cust_name = extract_customer_name(text) or "Ramesh Kumar"

        if not amount:
            return schemas.VoiceResponse(
                intent="RECORD_CUSTOMER_PAYMENT",
                confidence=0.75,
                parameters={"customer_name": cust_name},
                requires_confirmation=True,
                confirmation_prompt=f"Payment amount for {cust_name} is unclear. Please specify the amount.",
                spoken_response=f"How much did {cust_name} pay?",
                status="ERROR"
            )

        return schemas.VoiceResponse(
            intent="RECORD_CUSTOMER_PAYMENT",
            confidence=0.97,
            parameters={
                "customer_name": cust_name,
                "amount": amount,
                "payment_mode": "CASH"
            },
            requires_confirmation=True,
            confirmation_prompt=f"Confirm receiving payment of ₹{amount:,.0f} from {cust_name}?",
            spoken_response=f"Confirm payment of ₹{amount:,.0f} from {cust_name}?",
            status="CONFIRMATION_REQUIRED"
        )

    # 5. ADD_CUSTOMER_CREDIT
    # "Give 200 credit to Ramesh", "Add 200 credit for Ramesh", "Ramesh credit 200", "200 udhaar for Ramesh"
    if any(k in clean for k in ['credit', 'due', 'loan', 'udhaar', 'borrowed']):
        amount = extract_amount(text)
        cust_name = extract_customer_name(text) or "Ramesh Kumar"

        if not amount:
            return schemas.VoiceResponse(
                intent="ADD_CUSTOMER_CREDIT",
                confidence=0.75,
                parameters={"customer_name": cust_name},
                requires_confirmation=True,
                confirmation_prompt=f"Credit amount for {cust_name} is unclear. Please specify the amount.",
                spoken_response=f"How much credit to give to {cust_name}?",
                status="ERROR"
            )

        return schemas.VoiceResponse(
            intent="ADD_CUSTOMER_CREDIT",
            confidence=0.97,
            parameters={
                "customer_name": cust_name,
                "amount": amount
            },
            requires_confirmation=True,
            confirmation_prompt=f"Confirm adding ₹{amount:,.0f} credit to {cust_name}'s account?",
            spoken_response=f"Add ₹{amount:,.0f} credit to {cust_name}?",
            status="CONFIRMATION_REQUIRED"
        )

    # 6. RECORD_EXPENSE
    # "Record 30 rupees expense for tea", "Record expense 850 for electricity bill", "Record 150 expense for transport"
    if any(k in clean for k in ['expense', 'bill', 'spent', 'cost', 'tea', 'electricity', 'freight', 'transport', 'rent']):
        amount = extract_amount(text)
        category, desc = extract_expense_category(text)
        if not amount:
            amount = 50.0

        return schemas.VoiceResponse(
            intent="RECORD_EXPENSE",
            confidence=0.96,
            parameters={
                "category": category,
                "description": desc,
                "amount": amount,
                "payment_mode": "CASH"
            },
            requires_confirmation=True,
            confirmation_prompt=f"Confirm recording expense of ₹{amount:,.0f} for {desc}?",
            spoken_response=f"Record ₹{amount:,.0f} expense for {desc}?",
            status="CONFIRMATION_REQUIRED"
        )

    # 7. RECORD_SALE
    # "Record sale of 500 rupees", "Sale 500 rupees", "500 cash sale", "Add sale 500", "Record 500 sale"
    if any(k in clean for k in ['sale', 'sold', 'bill', 'cash sale', 'bikri']):
        amount = extract_amount(text)
        if not amount:
            amount = 500.0

        return schemas.VoiceResponse(
            intent="RECORD_SALE",
            confidence=0.98,
            parameters={
                "amount": amount,
                "payment_mode": "CASH",
                "notes": "Voice sale entry"
            },
            requires_confirmation=True,
            confirmation_prompt=f"Confirm recording a cash sale of ₹{amount:,.0f}?",
            spoken_response=f"Record cash sale of ₹{amount:,.0f}?",
            status="CONFIRMATION_REQUIRED"
        )

    # Default fallback: check if number exists and treat as quick sale
    amount = extract_amount(text)
    if amount:
        return schemas.VoiceResponse(
            intent="RECORD_SALE",
            confidence=0.88,
            parameters={
                "amount": amount,
                "payment_mode": "CASH",
                "notes": f"Voice entry: {text}"
            },
            requires_confirmation=True,
            confirmation_prompt=f"Confirm recording a sale of ₹{amount:,.0f}?",
            spoken_response=f"Record sale of ₹{amount:,.0f}?",
            status="CONFIRMATION_REQUIRED"
        )

    return schemas.VoiceResponse(
        intent="UNKNOWN",
        confidence=0.4,
        parameters={"raw": text},
        requires_confirmation=False,
        confirmation_prompt="Could not understand the command. Please repeat or edit manually.",
        spoken_response="Sorry, please repeat that clearly.",
        status="ERROR"
    )

def execute_confirmed_intent(
    db: Session,
    intent: str,
    parameters: Dict[str, Any],
    transcript: str,
    language: str = "en-IN"
) -> schemas.VoiceResponse:
    try:
        if intent == "RECORD_SALE":
            amount = float(parameters.get("amount", 0.0))
            sale_in = schemas.SaleCreate(
                total_amount=amount,
                payment_mode=parameters.get("payment_mode", "CASH"),
                notes=parameters.get("notes", "Voice Entry"),
                items=[
                    schemas.SaleItemCreate(
                        product_name="Grocery Provisions",
                        quantity=1.0,
                        unit_price=amount
                    )
                ]
            )
            created_sale = crud.create_sale(db, sale_in)
            msg = f"Sale of ₹{amount:,.0f} recorded successfully."
            spoken = f"Sale of ₹{amount:,.0f} has been recorded."

            crud.log_voice_command(
                db, transcript, intent, 1.0, json.dumps(parameters), "SUCCESS", msg, spoken
            )
            return schemas.VoiceResponse(
                intent=intent,
                confidence=1.0,
                parameters=parameters,
                requires_confirmation=False,
                confirmation_prompt="",
                success_message=msg,
                spoken_response=spoken,
                status="EXECUTED",
                data={"sale_id": created_sale.id, "invoice_number": created_sale.invoice_number, "amount": amount}
            )

        elif intent == "ADD_CUSTOMER_CREDIT":
            cust_name = parameters.get("customer_name", "Customer")
            amount = float(parameters.get("amount", 0.0))

            cust = crud.find_customer_by_name(db, cust_name)
            if not cust:
                cust = crud.create_customer(db, schemas.CustomerCreate(
                    name=cust_name,
                    total_credit_due=0.0
                ))

            cust, tx = crud.record_customer_credit_transaction(
                db, cust.id, "GIVE_CREDIT", amount, "Voice credit entry"
            )
            msg = f"Credit of ₹{amount:,.0f} added for {cust.name}. Total balance due: ₹{cust.total_credit_due:,.0f}."
            spoken = f"Added ₹{amount:,.0f} credit for {cust.name}. Total balance is now ₹{cust.total_credit_due:,.0f}."

            crud.log_voice_command(
                db, transcript, intent, 1.0, json.dumps(parameters), "SUCCESS", msg, spoken
            )
            return schemas.VoiceResponse(
                intent=intent,
                confidence=1.0,
                parameters=parameters,
                requires_confirmation=False,
                confirmation_prompt="",
                success_message=msg,
                spoken_response=spoken,
                status="EXECUTED",
                data={"customer_id": cust.id, "customer_name": cust.name, "amount": amount, "total_credit_due": cust.total_credit_due}
            )

        elif intent == "RECORD_CUSTOMER_PAYMENT":
            cust_name = parameters.get("customer_name", "Customer")
            amount = float(parameters.get("amount", 0.0))

            cust = crud.find_customer_by_name(db, cust_name)
            if not cust:
                cust = crud.create_customer(db, schemas.CustomerCreate(
                    name=cust_name,
                    total_credit_due=0.0
                ))

            cust, tx = crud.record_customer_credit_transaction(
                db, cust.id, "RECEIVE_PAYMENT", amount, "Voice payment receipt"
            )
            msg = f"Payment of ₹{amount:,.0f} received from {cust.name}. Remaining due: ₹{cust.total_credit_due:,.0f}."
            spoken = f"Received ₹{amount:,.0f} from {cust.name}. Remaining balance is ₹{cust.total_credit_due:,.0f}."

            crud.log_voice_command(
                db, transcript, intent, 1.0, json.dumps(parameters), "SUCCESS", msg, spoken
            )
            return schemas.VoiceResponse(
                intent=intent,
                confidence=1.0,
                parameters=parameters,
                requires_confirmation=False,
                confirmation_prompt="",
                success_message=msg,
                spoken_response=spoken,
                status="EXECUTED",
                data={"customer_id": cust.id, "customer_name": cust.name, "amount": amount, "remaining_due": cust.total_credit_due}
            )

        elif intent == "RECORD_EXPENSE":
            amount = float(parameters.get("amount", 0.0))
            cat = parameters.get("category", "Shop Maintenance")
            desc = parameters.get("description", "Daily Shop Expense")

            exp = crud.create_expense(db, schemas.ExpenseCreate(
                category=cat,
                description=desc,
                amount=amount,
                payment_mode=parameters.get("payment_mode", "CASH")
            ))
            msg = f"Expense of ₹{amount:,.0f} ({desc}) recorded successfully."
            spoken = f"Recorded ₹{amount:,.0f} expense for {desc}."

            crud.log_voice_command(
                db, transcript, intent, 1.0, json.dumps(parameters), "SUCCESS", msg, spoken
            )
            return schemas.VoiceResponse(
                intent=intent,
                confidence=1.0,
                parameters=parameters,
                requires_confirmation=False,
                confirmation_prompt="",
                success_message=msg,
                spoken_response=spoken,
                status="EXECUTED",
                data={"expense_id": exp.id, "amount": amount, "description": desc}
            )

        elif intent == "ADD_INVENTORY":
            prod_name = parameters.get("product_name", "Item")
            qty = float(parameters.get("quantity", 10.0))
            unit = parameters.get("unit", "packet")

            prod = crud.find_product_by_name(db, prod_name)
            if not prod:
                prod = crud.create_product(db, schemas.ProductCreate(
                    name=prod_name,
                    category="General Provisions",
                    price=50.0,
                    cost_price=40.0,
                    stock_quantity=qty,
                    unit=unit
                ))
            else:
                crud.update_product_stock(db, prod.id, qty, "Voice stock update")

            db.refresh(prod)
            msg = f"Added {qty:.0f} {unit} of {prod.name}. Total stock is now {prod.stock_quantity:.0f} {unit}."
            spoken = f"Added {qty:.0f} {unit} of {prod.name}. Total stock is {prod.stock_quantity:.0f}."

            crud.log_voice_command(
                db, transcript, intent, 1.0, json.dumps(parameters), "SUCCESS", msg, spoken
            )
            return schemas.VoiceResponse(
                intent=intent,
                confidence=1.0,
                parameters=parameters,
                requires_confirmation=False,
                confirmation_prompt="",
                success_message=msg,
                spoken_response=spoken,
                status="EXECUTED",
                data={"product_id": prod.id, "product_name": prod.name, "added_quantity": qty, "new_total": prod.stock_quantity}
            )

        elif intent == "CHECK_INVENTORY":
            prod_name = parameters.get("product_name", "")
            prod = crud.find_product_by_name(db, prod_name) if prod_name else None
            if prod:
                msg = f"Current stock for {prod.name} is {prod.stock_quantity:.0f} {prod.unit} (Price: ₹{prod.price:,.0f})."
                spoken = f"{prod.name} stock is {prod.stock_quantity:.0f} {prod.unit}."
            else:
                msg = f"Stock information not found for {prod_name}."
                spoken = f"Could not find {prod_name} in inventory."

            return schemas.VoiceResponse(
                intent=intent,
                confidence=1.0,
                parameters=parameters,
                requires_confirmation=False,
                confirmation_prompt="",
                success_message=msg,
                spoken_response=spoken,
                status="EXECUTED",
                data={"found": bool(prod), "stock": prod.stock_quantity if prod else 0}
            )

        elif intent == "DAILY_SUMMARY":
            summary = crud.calculate_daily_hisaab(db)
            return schemas.VoiceResponse(
                intent=intent,
                confidence=1.0,
                parameters=parameters,
                requires_confirmation=False,
                confirmation_prompt="",
                success_message=summary.spoken_summary,
                spoken_response=summary.spoken_summary,
                status="EXECUTED",
                data=summary.model_dump()
            )

        raise ValueError(f"Unknown intent {intent}")

    except Exception as e:
        err_msg = f"Error: Transaction could not be recorded ({str(e)})"
        return schemas.VoiceResponse(
            intent=intent,
            confidence=0.0,
            parameters=parameters,
            requires_confirmation=False,
            confirmation_prompt="",
            success_message=None,
            spoken_response="An error occurred while saving the transaction.",
            status="ERROR"
        )
