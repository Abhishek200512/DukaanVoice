import React, { useState, useEffect } from 'react';
import type { Sale } from '../types';
import { api } from '../services/api';

interface SalesViewProps {
  onOpenVoice: (prompt?: string) => void;
  refreshTrigger?: number;
}

export const SalesView: React.FC<SalesViewProps> = ({
  onOpenVoice,
  refreshTrigger = 0,
}) => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isNewSaleModalOpen, setIsNewSaleModalOpen] = useState<boolean>(false);
  const [amount, setAmount] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<string>('CASH');
  const [customerName, setCustomerName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    loadSales();
  }, [refreshTrigger]);

  const loadSales = async () => {
    try {
      const data = await api.getSales();
      setSales(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    try {
      await api.createSale({
        total_amount: Number(amount),
        payment_mode: paymentMode,
        customer_name: customerName || undefined,
        notes: notes || 'Manual Bill',
        items: [
          {
            product_name: notes || 'Grocery Provisions',
            quantity: 1,
            unit_price: Number(amount),
            subtotal: Number(amount),
          },
        ],
      });
      setIsNewSaleModalOpen(false);
      setAmount('');
      setCustomerName('');
      setNotes('');
      loadSales();
    } catch (err) {
      console.error(err);
    }
  };

  const totalSalesAmount = sales.reduce((sum, s) => sum + s.total_amount, 0);
  const cashSales = sales.filter((s) => s.payment_mode === 'CASH').reduce((sum, s) => sum + s.total_amount, 0);
  const upiSales = sales.filter((s) => s.payment_mode === 'UPI').reduce((sum, s) => sum + s.total_amount, 0);

  return (
    <div className="space-y-space-md">
      {/* Top Banner */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm">
        <div>
          <span className="font-label-sm text-xs text-on-surface-variant font-bold uppercase">
            Sales Management & Invoices
          </span>
          <h2 className="font-headline-md text-2xl text-on-surface font-extrabold mt-0.5">
            Total Sales: ₹{totalSalesAmount.toLocaleString('en-IN')}
          </h2>
          <div className="flex items-center gap-3 text-xs text-on-surface-variant mt-1">
            <span className="text-tertiary font-bold">Cash: ₹{cashSales.toLocaleString('en-IN')}</span>
            <span>•</span>
            <span className="text-primary font-bold">UPI / Digital: ₹{upiSales.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            onClick={() => onOpenVoice('Record a sale of 500 rupees')}
            className="flex-1 md:flex-initial h-11 px-4 rounded-xl bg-primary-fixed text-on-primary-fixed text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">mic</span>
            <span>Speak Sale</span>
          </button>
          <button
            onClick={() => setIsNewSaleModalOpen(true)}
            className="flex-1 md:flex-initial h-11 px-4 rounded-xl bg-primary text-on-primary text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>New Invoice</span>
          </button>
        </div>
      </div>

      {/* Sales Invoices List */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container space-y-space-sm">
        <div className="flex items-center justify-between pb-2 border-b border-surface-container">
          <h3 className="font-headline-sm text-base text-on-surface font-bold">
            Sales Invoices ({sales.length})
          </h3>
          <span className="text-xs text-on-surface-variant">Real-Time Sync</span>
        </div>

        <div className="space-y-2.5">
          {sales.map((sale) => (
            <div
              key={sale.id}
              className="p-3 rounded-xl bg-surface-container-low border border-surface-container flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[20px]">receipt</span>
                </div>
                <div>
                  <h4 className="font-label-md text-sm text-on-surface font-bold">
                    {sale.customer_name || 'Walk-in Cash Customer'}
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    {sale.invoice_number} • {sale.notes || 'Grocery items'}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="font-amount-display text-lg text-tertiary font-bold block">
                  +₹{sale.total_amount.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-surface-container text-on-surface">
                  {sale.payment_mode}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Sale Creation Modal */}
      {isNewSaleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-surface-container p-6 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <h3 className="font-headline-sm text-base font-bold text-on-surface">
                Record Sales Invoice
              </h3>
              <button
                onClick={() => setIsNewSaleModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateSale} className="space-y-3">
              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Total Amount (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="₹500"
                  className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-surface-container text-base font-bold text-on-surface focus:outline-none focus:border-primary"
                  autoFocus
                />
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Payment Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['CASH', 'UPI', 'CREDIT'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`h-9 rounded-xl text-xs font-bold border transition-colors ${
                        paymentMode === mode
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-surface-container hover:bg-surface-container'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Customer Name (Optional)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Notes / Items Description
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Oil, flour and biscuits"
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewSaleModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-sm active:scale-95"
                >
                  Save Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
