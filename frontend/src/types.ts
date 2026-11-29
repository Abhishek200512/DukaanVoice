export interface UserProfile {
  id: number;
  name: string;
  shop_name: string;
  phone: string;
  address: string;
  language: string;
  auto_tts: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  name: string;
  hindi_name?: string;
  category: string;
  price: number;
  cost_price: number;
  stock_quantity: number;
  unit: string;
  min_stock_threshold: number;
  sku?: string;
  image_url?: string;
  updated_at: string;
}

export interface Customer {
  id: number;
  name: string;
  hindi_name?: string;
  phone?: string;
  address?: string;
  total_credit_due: number;
  trust_score: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CreditTransaction {
  id: number;
  customer_id: number;
  transaction_type: 'GIVE_CREDIT' | 'RECEIVE_PAYMENT';
  amount: number;
  remaining_balance: number;
  description?: string;
  created_at: string;
}

export interface SaleItem {
  id?: number;
  product_id?: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Sale {
  id: number;
  invoice_number: string;
  customer_id?: number;
  customer_name?: string;
  total_amount: number;
  payment_mode: string;
  notes?: string;
  created_at: string;
  items: SaleItem[];
}

export interface Expense {
  id: number;
  category: string;
  description: string;
  amount: number;
  payment_mode: string;
  expense_date: string;
  created_at: string;
}

export interface DashboardMetrics {
  today_sales: number;
  yesterday_sales: number;
  sales_growth_percent: number;
  today_bills_count: number;
  today_expenses: number;
  expenses_count: number;
  estimated_gross_profit: number;
  gross_margin_percent: number;
  total_credit_due: number;
  credit_customers_count: number;
  today_credit_collected: number;
  total_products_count: number;
  low_stock_count: number;
  total_stock_value: number;
  recent_transactions: {
    id: string;
    type: string;
    title: string;
    subtitle: string;
    amount: number;
    is_positive: boolean;
    tag: string;
    time: string;
  }[];
  low_stock_products: {
    id: number;
    name: string;
    hindi_name?: string;
    stock: number;
    threshold: number;
    unit: string;
    price: number;
  }[];
}

export interface DailyHisaabSummary {
  date: string;
  total_sales: number;
  total_expenses: number;
  cogs: number;
  estimated_gross_profit: number;
  gross_margin_percent: number;
  in_hand_cash: number;
  total_credit_due: number;
  credit_collected_today: number;
  bills_count: number;
  low_stock_count: number;
  spoken_summary: string;
  hindi_spoken_summary?: string;
}

export interface VoiceResponse {
  intent: string;
  confidence: number;
  parameters: Record<string, any>;
  requires_confirmation: boolean;
  confirmation_prompt: string;
  success_message?: string;
  spoken_response: string;
  status: 'SUCCESS' | 'CONFIRMATION_REQUIRED' | 'ERROR' | 'EXECUTED';
  data?: any;
}
