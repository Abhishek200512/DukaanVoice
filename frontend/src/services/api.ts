import type { 
  DashboardMetrics, 
  Product, 
  Customer, 
  CreditTransaction, 
  Sale, 
  Expense, 
  DailyHisaabSummary, 
  UserProfile, 
  VoiceResponse 
} from '../types';

const BASE_URL = '/api';

export const api = {
  // Dashboard
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const res = await fetch(`${BASE_URL}/dashboard/metrics`);
    if (!res.ok) throw new Error('Failed to fetch dashboard metrics');
    return res.json();
  },

  // Daily Hisaab
  async getDailyHisaab(): Promise<DailyHisaabSummary> {
    const res = await fetch(`${BASE_URL}/history/daily-hisaab`);
    if (!res.ok) throw new Error('Failed to fetch daily hisaab');
    return res.json();
  },

  // Sales
  async getSales(): Promise<Sale[]> {
    const res = await fetch(`${BASE_URL}/sales`);
    if (!res.ok) throw new Error('Failed to fetch sales');
    return res.json();
  },

  async createSale(data: {
    customer_id?: number;
    customer_name?: string;
    total_amount: number;
    payment_mode: string;
    notes?: string;
    items?: any[];
  }): Promise<Sale> {
    const res = await fetch(`${BASE_URL}/sales`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create sale');
    return res.json();
  },

  // Expenses
  async getExpenses(): Promise<Expense[]> {
    const res = await fetch(`${BASE_URL}/expenses`);
    if (!res.ok) throw new Error('Failed to fetch expenses');
    return res.json();
  },

  async createExpense(data: {
    category: string;
    description: string;
    amount: number;
    payment_mode: string;
  }): Promise<Expense> {
    const res = await fetch(`${BASE_URL}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to record expense');
    return res.json();
  },

  // Customers & Udhaar
  async getCustomers(search?: string): Promise<Customer[]> {
    const url = search ? `${BASE_URL}/customers?search=${encodeURIComponent(search)}` : `${BASE_URL}/customers`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch customers');
    return res.json();
  },

  async getCustomerTransactions(customerId: number): Promise<CreditTransaction[]> {
    const res = await fetch(`${BASE_URL}/customers/${customerId}/transactions`);
    if (!res.ok) throw new Error('Failed to fetch customer transactions');
    return res.json();
  },

  async createCustomer(data: {
    name: string;
    hindi_name?: string;
    phone?: string;
    address?: string;
    total_credit_due?: number;
  }): Promise<Customer> {
    const res = await fetch(`${BASE_URL}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to add customer');
    return res.json();
  },

  async recordCreditTransaction(customerId: number, data: {
    customer_id: number;
    transaction_type: 'GIVE_CREDIT' | 'RECEIVE_PAYMENT';
    amount: number;
    description?: string;
  }): Promise<CreditTransaction> {
    const res = await fetch(`${BASE_URL}/customers/${customerId}/credit-transaction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to record credit transaction');
    return res.json();
  },

  // Inventory
  async getProducts(category?: string, search?: string): Promise<Product[]> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    const res = await fetch(`${BASE_URL}/inventory/products?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  async createProduct(data: Partial<Product>): Promise<Product> {
    const res = await fetch(`${BASE_URL}/inventory/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create product');
    return res.json();
  },

  async adjustStock(productId: number, quantityChange: number, reason: string): Promise<Product> {
    const res = await fetch(`${BASE_URL}/inventory/products/${productId}/stock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity_change: quantityChange, reason }),
    });
    if (!res.ok) throw new Error('Failed to adjust stock');
    return res.json();
  },

  // Voice AI
  async parseVoice(transcript: string, language: string = 'hi-IN'): Promise<VoiceResponse> {
    const res = await fetch(`${BASE_URL}/voice/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript, language }),
    });
    if (!res.ok) throw new Error('Failed to parse voice command');
    return res.json();
  },

  async confirmExecuteVoice(data: {
    intent: string;
    parameters: Record<string, any>;
    transcript: string;
    language?: string;
  }): Promise<VoiceResponse> {
    const res = await fetch(`${BASE_URL}/voice/confirm-execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to execute voice command');
    return res.json();
  },

  // Settings
  async getSettings(): Promise<UserProfile> {
    const res = await fetch(`${BASE_URL}/settings`);
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async updateSettings(data: Partial<UserProfile>): Promise<UserProfile> {
    const res = await fetch(`${BASE_URL}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update settings');
    return res.json();
  },

  async resetSeedData(): Promise<{ message: string }> {
    const res = await fetch(`${BASE_URL}/settings/reset-seed`, {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to reset seed data');
    return res.json();
  },
};
