from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field, ConfigDict
import datetime

# --- User Schemas ---
class UserBase(BaseModel):
    name: str = "Rakesh Sharma"
    shop_name: str = "Sharma General Store"
    phone: str = "+91 98765 43210"
    address: str = "Karol Bagh, New Delhi"
    language: str = "en"
    auto_tts: bool = True

class UserUpdate(BaseModel):
    name: Optional[str] = None
    shop_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    language: Optional[str] = None
    auto_tts: Optional[bool] = None

class UserOut(UserBase):
    id: int
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Product Schemas ---
class ProductBase(BaseModel):
    name: str
    category: str = "General Provisions"
    price: float
    cost_price: float = 0.0
    stock_quantity: float = 0.0
    unit: str = "packet"
    min_stock_threshold: float = 5.0
    sku: Optional[str] = None
    image_url: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    cost_price: Optional[float] = None
    stock_quantity: Optional[float] = None
    unit: Optional[str] = None
    min_stock_threshold: Optional[float] = None
    sku: Optional[str] = None
    image_url: Optional[str] = None

class ProductStockAdjust(BaseModel):
    quantity_change: float
    reason: Optional[str] = "Manual update"

class ProductOut(ProductBase):
    id: int
    updated_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Customer Schemas ---
class CustomerBase(BaseModel):
    name: str
    phone: Optional[str] = None
    address: Optional[str] = None
    total_credit_due: float = 0.0
    trust_score: str = "Reliable"
    avatar_url: Optional[str] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    trust_score: Optional[str] = None
    avatar_url: Optional[str] = None

class CustomerOut(CustomerBase):
    id: int
    created_at: datetime.datetime
    updated_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Credit Transaction Schemas ---
class CreditTransactionCreate(BaseModel):
    customer_id: int
    transaction_type: str  # 'GIVE_CREDIT' or 'RECEIVE_PAYMENT'
    amount: float
    description: Optional[str] = None

class CreditTransactionOut(BaseModel):
    id: int
    customer_id: int
    transaction_type: str
    amount: float
    remaining_balance: float
    description: Optional[str] = None
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Sales Schemas ---
class SaleItemCreate(BaseModel):
    product_id: Optional[int] = None
    product_name: str
    quantity: float = 1.0
    unit_price: float

class SaleCreate(BaseModel):
    customer_id: Optional[int] = None
    customer_name: Optional[str] = None
    total_amount: float
    payment_mode: str = "CASH"  # CASH, UPI, CREDIT
    notes: Optional[str] = None
    items: List[SaleItemCreate] = []

class SaleItemOut(BaseModel):
    id: int
    product_id: Optional[int]
    product_name: str
    quantity: float
    unit_price: float
    subtotal: float
    model_config = ConfigDict(from_attributes=True)

class SaleOut(BaseModel):
    id: int
    invoice_number: str
    customer_id: Optional[int]
    customer_name: Optional[str] = None
    total_amount: float
    payment_mode: str
    notes: Optional[str]
    created_at: datetime.datetime
    items: List[SaleItemOut] = []
    model_config = ConfigDict(from_attributes=True)

# --- Expense Schemas ---
class ExpenseCreate(BaseModel):
    category: str = "Shop Maintenance"
    description: str
    amount: float
    payment_mode: str = "CASH"
    expense_date: Optional[datetime.datetime] = None

class ExpenseOut(BaseModel):
    id: int
    category: str
    description: str
    amount: float
    payment_mode: str
    expense_date: datetime.datetime
    created_at: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

# --- Dashboard & Hisaab Schemas ---
class DashboardMetrics(BaseModel):
    today_sales: float
    yesterday_sales: float
    sales_growth_percent: float
    today_bills_count: int
    today_expenses: float
    expenses_count: int
    estimated_gross_profit: float
    gross_margin_percent: float
    total_credit_due: float
    credit_customers_count: int
    today_credit_collected: float
    total_products_count: int
    low_stock_count: int
    total_stock_value: float
    recent_transactions: List[Dict[str, Any]]
    low_stock_products: List[Dict[str, Any]]

class DailyHisaabSummary(BaseModel):
    date: str
    total_sales: float
    total_expenses: float
    cogs: float
    estimated_gross_profit: float
    gross_margin_percent: float
    in_hand_cash: float
    total_credit_due: float
    credit_collected_today: float
    bills_count: int
    low_stock_count: int
    spoken_summary: str

# --- Voice Intent Schemas ---
class VoiceParseRequest(BaseModel):
    transcript: str
    language: Optional[str] = "en-IN"

class VoiceConfirmExecuteRequest(BaseModel):
    intent: str
    parameters: Dict[str, Any]
    transcript: str
    language: Optional[str] = "en-IN"

class VoiceResponse(BaseModel):
    intent: str
    confidence: float
    parameters: Dict[str, Any]
    requires_confirmation: bool
    confirmation_prompt: str
    success_message: Optional[str] = None
    spoken_response: str
    status: str  # SUCCESS, CONFIRMATION_REQUIRED, ERROR, EXECUTED
    data: Optional[Dict[str, Any]] = None
