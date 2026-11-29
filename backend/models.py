import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from backend.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), default="Rakesh Sharma")
    shop_name = Column(String(150), default="Sharma General Store")
    phone = Column(String(20), default="+91 98765 43210")
    address = Column(String(255), default="Karol Bagh, New Delhi")
    language = Column(String(20), default="en")  # 'en'
    auto_tts = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), index=True, nullable=False)
    category = Column(String(100), default="General Provisions")
    price = Column(Float, nullable=False)
    cost_price = Column(Float, default=0.0)
    stock_quantity = Column(Float, default=0.0)
    unit = Column(String(50), default="packet")  # packet, kg, litre, bag, piece
    min_stock_threshold = Column(Float, default=5.0)
    sku = Column(String(50), nullable=True)
    image_url = Column(String(255), nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None), onupdate=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))

    sale_items = relationship("SaleItem", back_populates="product")
    inventory_logs = relationship("InventoryTransaction", back_populates="product")

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), index=True, nullable=False)
    phone = Column(String(20), index=True, nullable=True)
    address = Column(String(255), nullable=True)
    total_credit_due = Column(Float, default=0.0)
    trust_score = Column(String(50), default="Reliable")  # Reliable, Moderate, Overdue
    avatar_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))
    updated_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None), onupdate=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))

    sales = relationship("Sale", back_populates="customer")
    credit_transactions = relationship("CreditTransaction", back_populates="customer")

class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String(50), unique=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    total_amount = Column(Float, nullable=False)
    payment_mode = Column(String(50), default="CASH")  # CASH, UPI, CREDIT
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))

    customer = relationship("Customer", back_populates="sales")
    items = relationship("SaleItem", back_populates="sale", cascade="all, delete-orphan")

class SaleItem(Base):
    __tablename__ = "sale_items"

    id = Column(Integer, primary_key=True, index=True)
    sale_id = Column(Integer, ForeignKey("sales.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    product_name = Column(String(150), nullable=False)
    quantity = Column(Float, default=1.0)
    unit_price = Column(Float, nullable=False)
    subtotal = Column(Float, nullable=False)

    sale = relationship("Sale", back_populates="items")
    product = relationship("Product", back_populates="sale_items")

class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(100), default="Shop Maintenance")
    description = Column(String(255), nullable=False)
    amount = Column(Float, nullable=False)
    payment_mode = Column(String(50), default="CASH")  # CASH, UPI
    expense_date = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))

class CreditTransaction(Base):
    __tablename__ = "credit_transactions"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    transaction_type = Column(String(50), nullable=False)  # 'GIVE_CREDIT' or 'RECEIVE_PAYMENT'
    amount = Column(Float, nullable=False)
    remaining_balance = Column(Float, nullable=False)
    description = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))

    customer = relationship("Customer", back_populates="credit_transactions")

class InventoryTransaction(Base):
    __tablename__ = "inventory_transactions"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    transaction_type = Column(String(50), nullable=False)  # 'IN', 'OUT', 'ADJUSTMENT'
    quantity_change = Column(Float, nullable=False)
    previous_quantity = Column(Float, nullable=False)
    new_quantity = Column(Float, nullable=False)
    reason = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))

    product = relationship("Product", back_populates="inventory_logs")

class VoiceCommandHistory(Base):
    __tablename__ = "voice_command_history"

    id = Column(Integer, primary_key=True, index=True)
    raw_transcript = Column(Text, nullable=False)
    detected_intent = Column(String(100), nullable=False)
    confidence = Column(Float, default=1.0)
    parsed_entities = Column(Text, nullable=True)  # JSON string
    status = Column(String(50), default="SUCCESS")  # SUCCESS, CONFIRMATION_REQUIRED, ERROR
    response_message = Column(Text, nullable=True)
    spoken_response = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None))
