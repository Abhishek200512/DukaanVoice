import React, { useState, useEffect } from 'react';
import type { Customer, CreditTransaction } from '../types';
import { api } from '../services/api';

interface UdhaarKhataViewProps {
  onOpenVoice: (prompt?: string) => void;
  refreshTrigger?: number;
  todayCollected?: number;
}

export const UdhaarKhataView: React.FC<UdhaarKhataViewProps> = ({
  onOpenVoice,
  refreshTrigger = 0,
  todayCollected,
}) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<string>('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerTransactions, setCustomerTransactions] = useState<CreditTransaction[]>([]);
  const [isTxModalOpen, setIsTxModalOpen] = useState<boolean>(false);
  const [txType, setTxType] = useState<'GIVE_CREDIT' | 'RECEIVE_PAYMENT'>('RECEIVE_PAYMENT');
  const [txAmount, setTxAmount] = useState<string>('');
  const [txDesc, setTxDesc] = useState<string>('');
  const [, setLoading] = useState<boolean>(false);

  useEffect(() => {
    loadCustomers();
  }, [refreshTrigger, search]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const data = await api.getCustomers(search);
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCustomer = async (cust: Customer) => {
    setSelectedCustomer(cust);
    try {
      const txs = await api.getCustomerTransactions(cust.id);
      setCustomerTransactions(txs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRecordTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer || !txAmount || Number(txAmount) <= 0) return;

    try {
      await api.recordCreditTransaction(selectedCustomer.id, {
        customer_id: selectedCustomer.id,
        transaction_type: txType,
        amount: Number(txAmount),
        description: txDesc || (txType === 'GIVE_CREDIT' ? 'Credit Given' : 'Payment Received'),
      });
      setIsTxModalOpen(false);
      setTxAmount('');
      setTxDesc('');
      loadCustomers();
      // Reload customer transactions
      const txs = await api.getCustomerTransactions(selectedCustomer.id);
      setCustomerTransactions(txs);
      // Update selected customer balance
      const updatedCust = await api.getCustomers();
      const curr = updatedCust.find((c) => c.id === selectedCustomer.id);
      if (curr) setSelectedCustomer(curr);
    } catch (err) {
      console.error(err);
    }
  };

  const totalDue = customers.reduce((sum, c) => sum + (c.total_credit_due || 0), 0);

  const getFilteredCustomers = () => {
    if (filter === 'overdue') {
      return customers.filter((c) => c.trust_score === 'Overdue');
    }
    if (filter === 'high') {
      return [...customers].sort((a, b) => b.total_credit_due - a.total_credit_due);
    }
    if (filter === 'reliable') {
      return customers.filter((c) => c.trust_score === 'Reliable');
    }
    return customers;
  };

  const generateWhatsAppLink = (cust: Customer) => {
    const phone = (cust.phone || '').replace(/[^0-9]/g, '');
    const msg = `Hello ${cust.name || 'Customer'}, this is a reminder from Sharma General Store regarding your pending credit balance of ₹${(
      cust.total_credit_due || 0
    ).toLocaleString('en-IN')}. Please settle at your convenience. Thank you!`;
    return `https://wa.me/${phone.startsWith('91') ? phone : `91${phone}`}?text=${encodeURIComponent(
      msg
    )}`;
  };

  return (
    <div className="space-y-space-md">
      {/* Top Hero Summary: Traditional Ledger Vibe Re-imagined */}
      <div className="relative overflow-hidden rounded-2xl bg-surface-container p-space-md shadow-sm border border-surface-container-high">
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary-fixed/30 pointer-events-none blur-2xl"></div>
        <div className="absolute -left-8 -bottom-8 w-24 h-24 rounded-full bg-tertiary-fixed/30 pointer-events-none blur-xl"></div>

        <div className="relative z-10 flex flex-col space-y-space-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary text-on-primary">
                <span className="material-symbols-outlined text-[16px]">auto_stories</span>
              </span>
              <span className="font-headline-sm text-base text-on-surface font-bold tracking-tight">
                Customer Credit Ledger
              </span>
            </div>
            <span className="font-label-sm text-xs px-2.5 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-bold">
              Active Ledger
            </span>
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <div>
              <span className="font-label-sm text-xs text-error uppercase tracking-wider block font-bold">
                Total Outstanding Credit (Due)
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-amount-display text-3xl text-error font-extrabold tracking-tight">
                  ₹{totalDue.toLocaleString('en-IN')}
                </span>
                <span className="font-label-sm text-sm text-on-surface-variant">
                  / {customers.length} Customers
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end text-right">
              <span className="font-label-sm text-xs text-tertiary uppercase tracking-wider block font-bold">
                Today's Collections
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[18px] text-tertiary">arrow_downward</span>
                <span className="font-headline-sm text-xl text-tertiary font-bold">+₹{(todayCollected ?? 0).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Live Voice Prompter Capsule */}
          <div className="mt-space-xs p-2.5 rounded-xl bg-surface-container-lowest shadow-xs flex items-center justify-between gap-2 border border-surface-container">
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative flex items-center justify-center w-7 h-7 rounded-full bg-primary-fixed text-primary shrink-0">
                <span className="material-symbols-outlined text-[18px]">record_voice_over</span>
              </div>
              <p className="font-label-sm text-xs text-on-surface truncate">
                <span className="font-bold text-primary">Try Saying:</span> "Give 200 credit to Ramesh" or "Ramesh paid 300 rupees"
              </p>
            </div>
            <button
              onClick={() => onOpenVoice("Give 200 credit to Ramesh")}
              className="h-7 px-2.5 rounded-lg bg-primary text-on-primary text-xs font-bold shrink-0 flex items-center gap-1 active:scale-95"
            >
              <span className="material-symbols-outlined text-[14px]">mic</span>
              Speak
            </button>
          </div>
        </div>
      </div>

      {/* Voice Entry & Search Toolbar */}
      <div className="flex flex-col space-y-space-xs">
        <div className="flex items-center gap-space-xs">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">search</span>
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers by name or phone..."
              className="w-full h-12 pl-10 pr-10 rounded-xl bg-surface-container-lowest text-on-surface font-body-md text-sm placeholder:text-on-surface-variant/70 shadow-sm border border-surface-container focus:outline-none focus:border-primary"
            />
            <button
              onClick={() => onOpenVoice("Ramesh Kumar account")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-primary hover:opacity-80"
            >
              <span className="material-symbols-outlined text-[20px]">mic</span>
            </button>
          </div>

          <button
            onClick={() => onOpenVoice("Give 200 credit to Ramesh")}
            className="h-12 px-4 rounded-xl bg-primary text-on-primary flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">mic</span>
            <span className="font-label-md text-sm font-bold whitespace-nowrap">Speak Credit</span>
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          {[
            { id: 'all', label: `All (${customers.length})` },
            { id: 'overdue', label: 'Overdue (>15 days)' },
            { id: 'high', label: 'Highest Due' },
            { id: 'reliable', label: 'Reliable Customers' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs shrink-0 whitespace-nowrap transition-colors ${
                filter === f.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Ledger Grid / Master-Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-md">
        {/* Customer Cards Column */}
        <div className="lg:col-span-2 space-y-space-sm">
          <div className="flex items-center justify-between px-1">
            <span className="font-headline-sm text-sm font-bold text-on-surface">
              Customer Accounts ({getFilteredCustomers().length})
            </span>
            <span className="text-xs text-on-surface-variant">Click card to view statement</span>
          </div>

          <div className="space-y-2.5">
            {getFilteredCustomers().map((cust) => {
              const isSelected = selectedCustomer?.id === cust.id;
              return (
                <div
                  key={cust.id}
                  onClick={() => handleSelectCustomer(cust)}
                  className={`p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border transition-all cursor-pointer flex flex-col space-y-3 ${
                    isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-surface-container hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-space-sm min-w-0">
                      <div className="relative">
                        {cust.avatar_url ? (
                          <img
                            src={cust.avatar_url}
                            alt={cust.name}
                            className="w-12 h-12 rounded-full object-cover shrink-0 shadow-xs"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed font-bold text-lg">
                            {cust.name.charAt(0)}
                          </div>
                        )}
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-primary ring-2 ring-surface-container-lowest"></span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-headline-sm text-base font-bold text-on-surface truncate">
                          {cust.name}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-on-surface-variant mt-0.5">
                          <span>{cust.phone || '+91 98765 00000'}</span>
                          <span>•</span>
                          <span
                            className={`font-bold ${
                              cust.trust_score === 'Overdue'
                                ? 'text-error'
                                : cust.trust_score === 'Moderate'
                                ? 'text-primary'
                                : 'text-tertiary'
                            }`}
                          >
                            {cust.trust_score}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-label-sm text-[11px] text-error font-bold block uppercase tracking-wider">
                        Balance Due
                      </span>
                      <span className="font-amount-display text-xl text-error font-extrabold">
                        ₹{(cust.total_credit_due || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Action Bar for Customer */}
                  <div className="pt-2 border-t border-surface-container flex items-center justify-between gap-2">
                    <a
                      href={generateWhatsAppLink(cust)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-tertiary text-xs font-bold flex items-center gap-1 border border-emerald-200 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat</span>
                      <span>WhatsApp Reminder</span>
                    </a>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCustomer(cust);
                          setTxType('RECEIVE_PAYMENT');
                          setIsTxModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold hover:bg-tertiary-fixed-dim transition-colors"
                      >
                        + Receive Payment
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCustomer(cust);
                          setTxType('GIVE_CREDIT');
                          setIsTxModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-error-container text-on-error-container text-xs font-bold hover:bg-error-container/80 transition-colors"
                      >
                        - Give Credit
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Customer Ledger Statement Detail Panel (Right Column) */}
        <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm border border-surface-container flex flex-col justify-between h-fit sticky top-20">
          {selectedCustomer ? (
            <div className="space-y-4">
              <div className="pb-3 border-b border-surface-container flex items-start justify-between">
                <div>
                  <h3 className="font-headline-sm text-lg font-bold text-on-surface">
                    {selectedCustomer.name}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {selectedCustomer.phone} • {selectedCustomer.address}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-error font-bold uppercase block">Total Due</span>
                  <span className="font-amount-display text-2xl text-error font-extrabold">
                    ₹{(selectedCustomer.total_credit_due || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Transactions History List */}
              <div className="space-y-2">
                <span className="font-label-sm text-xs font-bold text-on-surface-variant uppercase">
                  Ledger Statement
                </span>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {customerTransactions.length > 0 ? (
                    customerTransactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="p-2.5 rounded-xl bg-surface-container-low flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-on-surface block">
                            {tx.description || (tx.transaction_type === 'GIVE_CREDIT' ? 'Credit' : 'Payment')}
                          </span>
                          <span className="text-[11px] text-on-surface-variant">
                            {new Date(tx.created_at).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div className="text-right">
                          <span
                            className={`font-bold text-sm ${
                              tx.transaction_type === 'GIVE_CREDIT' ? 'text-error' : 'text-tertiary'
                            }`}
                          >
                            {tx.transaction_type === 'GIVE_CREDIT' ? '-' : '+'}₹
                            {tx.amount.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-on-surface-variant block">
                            Balance: ₹{tx.remaining_balance.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-on-surface-variant text-center py-4">
                      No previous transactions found for this customer.
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-3 border-t border-surface-container grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setTxType('RECEIVE_PAYMENT');
                    setIsTxModalOpen(true);
                  }}
                  className="h-10 rounded-xl bg-tertiary text-on-tertiary font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
                  Receive Payment
                </button>
                <button
                  onClick={() => {
                    setTxType('GIVE_CREDIT');
                    setIsTxModalOpen(true);
                  }}
                  className="h-10 rounded-xl bg-primary text-on-primary font-bold text-xs flex items-center justify-center gap-1 active:scale-95"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
                  Give Credit
                </button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-on-surface-variant space-y-2">
              <span className="material-symbols-outlined text-[40px] text-outline">menu_book</span>
              <p className="font-label-md text-sm">
                Click any customer card to view their complete credit ledger statement.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Manual / Quick Credit Transaction Modal */}
      {isTxModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-surface-container p-6 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <div>
                <h3 className="font-headline-sm text-base font-bold text-on-surface">
                  {txType === 'GIVE_CREDIT' ? 'Record Credit Given' : 'Record Payment Received'}
                </h3>
                <span className="text-xs text-primary font-bold">{selectedCustomer.name}</span>
              </div>
              <button
                onClick={() => setIsTxModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleRecordTransaction} className="space-y-3">
              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="e.g. 200"
                  className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-surface-container text-base font-bold text-on-surface focus:outline-none focus:border-primary"
                  autoFocus
                />
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Notes / Description
                </label>
                <input
                  type="text"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  placeholder="e.g. Grocery items, cash payment"
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTxModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl font-bold text-xs shadow-sm active:scale-95 ${
                    txType === 'GIVE_CREDIT' ? 'bg-error text-on-error' : 'bg-tertiary text-on-tertiary'
                  }`}
                >
                  Save to Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
