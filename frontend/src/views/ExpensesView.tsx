import React, { useState, useEffect } from 'react';
import type { Expense } from '../types';
import { api } from '../services/api';

interface ExpensesViewProps {
  onOpenVoice: (prompt?: string) => void;
  refreshTrigger?: number;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  onOpenVoice,
  refreshTrigger = 0,
}) => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('Refreshments & Tea');
  const [description, setDescription] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<string>('CASH');

  const categories = [
    'Refreshments & Tea',
    'Freight / Transport',
    'Electricity / Utilities',
    'Shop Rent',
    'Staff Salary',
    'Shop Maintenance',
  ];

  useEffect(() => {
    loadExpenses();
  }, [refreshTrigger]);

  const loadExpenses = async () => {
    try {
      const data = await api.getExpenses();
      setExpenses(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    try {
      await api.createExpense({
        category,
        description: description || category,
        amount: Number(amount),
        payment_mode: paymentMode,
      });
      setIsModalOpen(false);
      setAmount('');
      setDescription('');
      loadExpenses();
    } catch (err) {
      console.error(err);
    }
  };

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-space-md">
      {/* Top Banner */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm">
        <div>
          <span className="font-label-sm text-xs text-on-surface-variant font-bold uppercase">
            Store Expenses (Daily Outflows)
          </span>
          <h2 className="font-headline-md text-2xl text-error font-extrabold mt-0.5">
            Total Expenses: ₹{totalExpense.toLocaleString('en-IN')}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Tea, electricity, freight transport and daily shop upkeep
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            onClick={() => onOpenVoice('Record 30 rupees expense for tea')}
            className="flex-1 md:flex-initial h-11 px-4 rounded-xl bg-primary-fixed text-on-primary-fixed text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">mic</span>
            <span>Speak Expense</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex-1 md:flex-initial h-11 px-4 rounded-xl bg-error text-on-error text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Expense Vouchers List */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container space-y-space-sm">
        <div className="flex items-center justify-between pb-2 border-b border-surface-container">
          <h3 className="font-headline-sm text-base text-on-surface font-bold">
            Expense Vouchers ({expenses.length})
          </h3>
          <span className="text-xs text-on-surface-variant">Real-Time Sync</span>
        </div>

        <div className="space-y-2.5">
          {expenses.map((exp) => (
            <div
              key={exp.id}
              className="p-3 rounded-xl bg-surface-container-low border border-surface-container flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-error-container text-on-error-container flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                </div>
                <div>
                  <h4 className="font-label-md text-sm text-on-surface font-bold">
                    {exp.description}
                  </h4>
                  <p className="text-xs text-on-surface-variant">
                    {exp.category} • {exp.payment_mode}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="font-amount-display text-lg text-error font-bold block">
                  -₹{exp.amount.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-on-surface-variant">
                  {new Date(exp.created_at).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-surface-container p-6 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <h3 className="font-headline-sm text-base font-bold text-on-surface">
                Record Store Expense
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-3">
              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Expense Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="₹150"
                  className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-surface-container text-base font-bold text-on-surface focus:outline-none focus:border-primary"
                  autoFocus
                />
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Description / Item
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Tempo freight, morning tea and snacks"
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Paid Via
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['CASH', 'UPI'].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`h-9 rounded-xl text-xs font-bold border transition-colors ${
                        paymentMode === mode
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-surface-container'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-error text-on-error font-bold text-xs shadow-sm active:scale-95"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
