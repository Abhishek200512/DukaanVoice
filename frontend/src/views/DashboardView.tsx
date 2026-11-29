import React from 'react';
import type { DashboardMetrics } from '../types';

interface DashboardViewProps {
  metrics: DashboardMetrics | null;
  onOpenVoice: (prompt?: string) => void;
  onNavigate: (view: any) => void;
  shopkeeperName?: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  onOpenVoice,
  onNavigate,
  shopkeeperName = "Rakesh Sharma"
}) => {
  const sales = metrics?.today_sales ?? 0;
  const growth = metrics?.sales_growth_percent ?? 0;
  const bills = metrics?.today_bills_count ?? 0;
  const expenses = metrics?.today_expenses ?? 0;
  const expensesCount = metrics?.expenses_count ?? 0;
  const grossProfit = metrics?.estimated_gross_profit ?? 0;
  const margin = metrics?.gross_margin_percent ?? 0;
  const udhaar = metrics?.total_credit_due ?? 0;
  const udhaarCustomers = metrics?.credit_customers_count ?? 0;
  const lowStockCount = metrics?.low_stock_count ?? 0;

  return (
    <div className="space-y-space-md">
      {/* Warm Shopkeeper Greeting & Status */}
      <div className="w-full bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container flex flex-col gap-space-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-fixed text-primary">
              <span className="material-symbols-outlined text-[18px]">storefront</span>
            </span>
            <span className="font-label-sm text-label-sm text-tertiary bg-tertiary-fixed/40 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
              Store Open • Active Session
            </span>
          </div>
          <div className="flex items-center gap-1 text-on-surface-variant font-label-sm text-label-sm">
            <span className="material-symbols-outlined text-[16px]">calendar_today</span>
            <span>Today's Business</span>
          </div>
        </div>
        <div className="flex flex-col mt-0.5">
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Welcome, {shopkeeperName}!
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Record sales, expenses, and customer credit effortlessly with voice commands in English.
          </p>
        </div>
      </div>

      {/* Hero: Tap-to-Speak Interactive Voice Card */}
      <div className="w-full bg-gradient-to-br from-primary-container via-primary to-primary-container text-on-primary rounded-2xl p-space-md shadow-md relative overflow-hidden flex flex-col gap-space-md">
        <div className="absolute -right-6 -bottom-6 w-40 h-40 rounded-full bg-on-primary/10 pointer-events-none blur-xl"></div>
        <div className="absolute left-1/4 -top-8 w-28 h-28 rounded-full bg-primary-fixed/20 pointer-events-none blur-lg"></div>

        <div className="flex items-start justify-between relative z-10">
          <div className="flex flex-col max-w-[75%]">
            <span className="font-label-sm text-label-sm text-primary-fixed uppercase tracking-wider font-bold">
              Voice Assistant • Speak to Enter
            </span>
            <p className="font-headline-sm text-headline-sm text-on-primary-container font-bold mt-0.5">
              "Speak to Record Transactions"
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-primary-fixed">
              <span className="material-symbols-outlined text-[18px]">record_voice_over</span>
              <span className="font-body-sm text-body-sm italic">
                e.g. "Record sale of 500 rupees" or "Give 200 credit to Ramesh"
              </span>
            </div>
          </div>

          {/* Interactive Waveform Indicator */}
          <div className="flex items-end gap-1 h-8 px-2 py-1 bg-on-primary/15 rounded-lg backdrop-blur-sm">
            <span className="w-1 bg-primary-fixed rounded-full h-3 animate-pulse"></span>
            <span className="w-1 bg-on-primary rounded-full h-6 animate-bounce"></span>
            <span className="w-1 bg-primary-fixed rounded-full h-8 animate-pulse"></span>
            <span className="w-1 bg-on-primary rounded-full h-4 animate-bounce"></span>
            <span className="w-1 bg-primary-fixed rounded-full h-2"></span>
          </div>
        </div>

        {/* Trigger Button */}
        <div className="relative z-10 w-full flex items-center gap-space-sm pt-1">
          <button
            onClick={() => onOpenVoice()}
            className="flex-1 h-12 bg-on-primary text-primary hover:bg-primary-fixed font-label-lg text-label-lg rounded-xl flex items-center justify-center gap-space-xs shadow-md transition-all active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[24px] text-primary">mic</span>
            <span className="font-bold">Tap & Speak Command</span>
          </button>
          <button
            onClick={() => onOpenVoice("Tell me today's business summary")}
            className="h-12 px-3 rounded-xl bg-on-primary/20 text-on-primary flex items-center justify-center hover:bg-on-primary/30 transition-colors font-bold text-xs"
          >
            <span className="material-symbols-outlined text-[20px] mr-1">analytics</span>
            Summary
          </button>
        </div>
      </div>

      {/* Quick Voice Suggestion Pills */}
      <div className="w-full flex flex-col gap-space-xs">
        <div className="flex items-center justify-between px-0.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
            Quick Voice Prompts
          </span>
          <span
            onClick={() => onOpenVoice()}
            className="font-label-sm text-label-sm text-primary flex items-center gap-0.5 cursor-pointer font-bold"
          >
            More Prompts <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </span>
        </div>

        <div className="flex gap-space-xs overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => onOpenVoice("Record sale of 500 rupees")}
            className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-primary-fixed/40 text-on-primary-fixed hover:bg-primary-fixed/70 transition-colors font-label-md text-label-md flex items-center gap-1.5 active:scale-95 border border-primary-fixed"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">point_of_sale</span>
            <span>+ Record ₹500 Sale</span>
          </button>
          <button
            onClick={() => onOpenVoice("Give 200 credit to Ramesh")}
            className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-error-container text-on-error-container hover:bg-error-container/80 transition-colors font-label-md text-label-md flex items-center gap-1.5 active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px] text-error">menu_book</span>
            <span>Give ₹200 Credit to Ramesh</span>
          </button>
          <button
            onClick={() => onOpenVoice("Record 30 rupees expense for tea")}
            className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest transition-colors font-label-md text-label-md flex items-center gap-1.5 active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary">payments</span>
            <span>Record ₹30 Tea Expense</span>
          </button>
          <button
            onClick={() => onOpenVoice("Add 10 packets of rice to inventory")}
            className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-tertiary-fixed/50 text-on-tertiary-fixed hover:bg-tertiary-fixed transition-colors font-label-md text-label-md flex items-center gap-1.5 active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px] text-tertiary">inventory_2</span>
            <span>Add 10 Packets Rice</span>
          </button>
        </div>
      </div>

      {/* 4-Card Key Kirana Metrics Grid */}
      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between px-0.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
            Today's Pulse • Real-Time Database Metrics
          </span>
          <span className="font-label-sm text-label-sm text-tertiary font-bold flex items-center gap-0.5">
            <span className="material-symbols-outlined text-[16px]">sync</span> Dynamic DB Sync
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-sm w-full">
          {/* Card 1: Sales */}
          <div
            onClick={() => onNavigate('sales')}
            className="bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm border border-surface-container cursor-pointer hover:border-primary/40 transition-colors min-h-[135px]"
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">Today's Sales</span>
                <span className="text-[11px] text-secondary font-medium">Revenue</span>
              </div>
              <span className="w-8 h-8 rounded-lg bg-tertiary-fixed/40 text-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">currency_rupee</span>
              </span>
            </div>
            <div className="flex flex-col mt-2">
              <span className="font-amount-display text-amount-display text-on-surface tracking-tight">
                ₹{sales.toLocaleString('en-IN')}
              </span>
              <div className="flex items-center justify-between mt-1 text-tertiary font-label-sm text-xs font-bold">
                <span className="flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[14px]">trending_up</span>
                  +{growth}% vs y'day
                </span>
                <span className="text-on-surface-variant font-normal">{bills} receipts</span>
              </div>
            </div>
          </div>

          {/* Card 2: Expenses */}
          <div
            onClick={() => onNavigate('expenses')}
            className="bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm border border-surface-container cursor-pointer hover:border-primary/40 transition-colors min-h-[135px]"
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">Today's Expenses</span>
                <span className="text-[11px] text-secondary font-medium">Outflows</span>
              </div>
              <span className="w-8 h-8 rounded-lg bg-surface-container-high text-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              </span>
            </div>
            <div className="flex flex-col mt-2">
              <span className="font-amount-display text-amount-display text-on-surface tracking-tight">
                ₹{expenses.toLocaleString('en-IN')}
              </span>
              <div className="flex items-center justify-between mt-1 font-label-sm text-xs text-on-surface-variant">
                <span className="truncate">Freight, Utilities & Tea</span>
                <span className="font-bold">{expensesCount} entries</span>
              </div>
            </div>
          </div>

          {/* Card 3: Est. Gross Profit */}
          <div
            onClick={() => onNavigate('history')}
            className="bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm border border-surface-container cursor-pointer hover:border-primary/40 transition-colors min-h-[135px]"
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">Gross Profit</span>
                <span className="text-[11px] text-secondary font-medium">Estimated Margin</span>
              </div>
              <span className="w-8 h-8 rounded-lg bg-tertiary-container text-on-tertiary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">savings</span>
              </span>
            </div>
            <div className="flex flex-col mt-2">
              <span className="font-amount-display text-amount-display text-tertiary tracking-tight">
                ₹{grossProfit.toLocaleString('en-IN')}
              </span>
              <div className="flex items-center justify-between mt-1 font-label-sm text-xs">
                <span className="px-1.5 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-bold">
                  {margin}% margin
                </span>
                <span className="text-on-surface-variant">Net of direct costs</span>
              </div>
            </div>
          </div>

          {/* Card 4: Udhaar */}
          <div
            onClick={() => onNavigate('udhaar')}
            className="bg-surface-container-lowest rounded-2xl p-space-md flex flex-col justify-between shadow-sm border border-surface-container cursor-pointer hover:border-primary/40 transition-colors min-h-[135px]"
          >
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-bold">Total Credit Due</span>
                <span className="text-[11px] text-secondary font-medium">Customer Ledger</span>
              </div>
              <span className="w-8 h-8 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">menu_book</span>
              </span>
            </div>
            <div className="flex flex-col mt-2">
              <span className="font-amount-display text-amount-display text-error tracking-tight">
                ₹{udhaar.toLocaleString('en-IN')}
              </span>
              <div className="flex items-center justify-between mt-1 text-on-surface-variant font-label-sm text-xs">
                <span className="font-bold text-error">{udhaarCustomers} customers</span>
                <span className="text-tertiary font-bold">+₹{metrics?.today_credit_collected ?? 0} collected</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout for Desktop: Recent Activity & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-md">
        {/* Left 2 Cols: Recent Transactions */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container flex flex-col gap-space-sm">
          <div className="flex items-center justify-between pb-2 border-b border-surface-container">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">history</span>
              <h3 className="font-headline-sm text-base text-on-surface font-bold">
                Recent Transactions
              </h3>
            </div>
            <span className="font-label-sm text-xs text-on-surface-variant">
              Live DB Sync
            </span>
          </div>

          <div className="space-y-2 divide-y divide-surface-container">
            {metrics?.recent_transactions && metrics.recent_transactions.length > 0 ? (
              metrics.recent_transactions.map((tx) => (
                <div key={tx.id} className="pt-2 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.is_positive
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {tx.type === 'SALE' ? 'point_of_sale' : tx.type === 'EXPENSE' ? 'shopping_bag' : 'menu_book'}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-label-md text-sm text-on-surface font-bold leading-tight">
                        {tx.title}
                      </h4>
                      <p className="text-xs text-on-surface-variant">{tx.subtitle}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`font-amount-display text-base font-bold ${
                        tx.is_positive ? 'text-tertiary' : 'text-error'
                      }`}
                    >
                      {tx.is_positive ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                    </span>
                    <span className="block text-[11px] text-on-surface-variant">{tx.time}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-on-surface-variant py-4 text-center">
                No recent transactions found.
              </p>
            )}
          </div>
        </div>

        {/* Right 1 Col: Low Stock Alerts */}
        <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-error text-[20px]">warning</span>
                <h3 className="font-headline-sm text-base text-on-surface font-bold">
                  Low Stock Alerts
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-xs font-bold">
                {lowStockCount} items low
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {metrics?.low_stock_products?.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-error-container/30 border border-error-container flex items-center justify-between"
                >
                  <div>
                    <span className="font-label-md text-xs font-bold text-on-surface block">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-error font-semibold">
                      Stock: {item.stock} {item.unit} (Min: {item.threshold})
                    </span>
                  </div>
                  <button
                    onClick={() => onOpenVoice(`Add 10 packets of ${item.name} to inventory`)}
                    className="h-8 px-2.5 rounded-lg bg-primary text-on-primary text-xs font-bold flex items-center gap-1 active:scale-95"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    Add Stock
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-surface-container mt-4">
            <button
              onClick={() => onNavigate('inventory')}
              className="w-full h-10 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-bold flex items-center justify-center gap-1"
            >
              <span>View Full Inventory ({metrics?.total_products_count ?? 0} items)</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
