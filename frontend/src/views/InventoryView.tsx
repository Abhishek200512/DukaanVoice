import React, { useState, useEffect } from 'react';
import type { Product } from '../types';
import { api } from '../services/api';

interface InventoryViewProps {
  onOpenVoice: (prompt?: string) => void;
  refreshTrigger?: number;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  onOpenVoice,
  refreshTrigger = 0,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'Spices & Oils',
    price: '',
    cost_price: '',
    stock_quantity: '',
    unit: 'packet',
    min_stock_threshold: '5',
  });

  const categories = [
    'All',
    'Spices & Oils',
    'Flour & Grains',
    'Pulses',
    'Snacks & Biscuits',
    'Store Essentials',
  ];

  useEffect(() => {
    loadProducts();
  }, [category, search, refreshTrigger]);

  const loadProducts = async () => {
    try {
      const data = await api.getProducts(category === 'All' ? undefined : category, search);
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickAdjust = async (product: Product, change: number) => {
    try {
      await api.adjustStock(product.id, change, 'Quick Counter Adjustment');
      loadProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price) return;

    try {
      await api.createProduct({
        name: newProd.name,
        category: newProd.category,
        price: Number(newProd.price),
        cost_price: Number(newProd.cost_price || '0'),
        stock_quantity: Number(newProd.stock_quantity || '0'),
        unit: newProd.unit,
        min_stock_threshold: Number(newProd.min_stock_threshold || '5'),
      });
      setIsAddModalOpen(false);
      setNewProd({
        name: '',
        category: 'Spices & Oils',
        price: '',
        cost_price: '',
        stock_quantity: '',
        unit: 'packet',
        min_stock_threshold: '5',
      });
      loadProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const lowStockCount = products.filter((p) => p.stock_quantity <= p.min_stock_threshold).length;
  const totalStockValue = products.reduce((sum, p) => sum + p.price * p.stock_quantity, 0);

  return (
    <div className="space-y-space-md">
      {/* Voice Prompt Assistant Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-fixed via-surface-container-high to-secondary-fixed p-space-md shadow-sm border border-surface-container-high">
        <div className="flex items-start gap-space-sm relative z-10">
          <div className="flex-shrink-0 w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-on-primary shadow-md">
            <span className="material-symbols-outlined text-[24px]">graphic_eq</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/20 text-primary font-label-sm text-xs font-bold uppercase tracking-wider">
                Voice Assistant Active
              </span>
              <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
            </div>
            <p className="font-headline-sm text-base text-on-surface font-bold leading-tight">
              Speak to Check or Update Stock
            </p>
            <p className="font-body-sm text-xs text-on-surface-variant mt-1">
              e.g. Try Saying:{' '}
              <span className="font-bold text-primary">"Add 10 packets of rice to inventory"</span> or{' '}
              <span className="font-bold text-primary">"Check stock of rice"</span>
            </p>
          </div>
        </div>

        {/* Suggestion Chips */}
        <div className="mt-space-sm pt-space-xs flex items-center gap-space-xs overflow-x-auto no-scrollbar">
          <button
            onClick={() => onOpenVoice('Check stock of oil')}
            className="flex-shrink-0 px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface text-xs font-semibold flex items-center gap-1.5 shadow-xs active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-primary text-[16px]">mic</span>
            <span>"Check Oil Stock"</span>
          </button>
          <button
            onClick={() => onOpenVoice('Add 10 packets of rice to inventory')}
            className="flex-shrink-0 px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface text-xs font-semibold flex items-center gap-1.5 shadow-xs active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-primary text-[16px]">add_circle</span>
            <span>"+ 10 Packets Rice"</span>
          </button>
          <button
            onClick={() => onOpenVoice('Tell me today\'s business summary')}
            className="flex-shrink-0 px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface text-xs font-semibold flex items-center gap-1.5 shadow-xs active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-tertiary text-[16px]">analytics</span>
            <span>"Daily Summary"</span>
          </button>
        </div>
      </div>

      {/* Quick Inventory Metrics Bento Cards */}
      <div className="grid grid-cols-3 gap-space-sm">
        {/* Card 1: Total Items */}
        <div className="bg-surface-container-lowest rounded-2xl p-space-sm shadow-sm border border-surface-container flex flex-col justify-between">
          <div className="flex items-center justify-between text-secondary">
            <span className="material-symbols-outlined text-[20px]">inventory_2</span>
            <span className="font-label-sm text-xs text-secondary font-bold">Catalog</span>
          </div>
          <div className="mt-2">
            <span className="font-amount-display text-2xl lg:text-3xl text-on-surface font-extrabold leading-none">
              {products.length}
            </span>
            <span className="block font-label-sm text-[11px] text-on-surface-variant font-medium mt-0.5">
              Active Products
            </span>
          </div>
        </div>

        {/* Card 2: Low Stock Warning */}
        <div className="bg-error-container rounded-2xl p-space-sm shadow-sm flex flex-col justify-between border border-error/20">
          <div className="flex items-center justify-between text-on-error-container">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span className="font-label-sm text-xs font-bold text-on-error-container">Low Stock</span>
          </div>
          <div className="mt-2">
            <span className="font-amount-display text-2xl lg:text-3xl text-on-error-container font-extrabold leading-none">
              {String(lowStockCount).padStart(2, '0')}
            </span>
            <span className="block font-label-sm text-[11px] text-on-error-container font-bold mt-0.5">
              Items Below Threshold
            </span>
          </div>
        </div>

        {/* Card 3: Stock Valuation */}
        <div className="bg-surface-container-lowest rounded-2xl p-space-sm shadow-sm border border-surface-container flex flex-col justify-between">
          <div className="flex items-center justify-between text-tertiary">
            <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
            <span className="font-label-sm text-xs text-secondary font-bold">Stock Value</span>
          </div>
          <div className="mt-2">
            <span className="font-headline-md text-xl lg:text-2xl text-tertiary font-extrabold leading-none">
              ₹{(totalStockValue / 1000).toFixed(1)}k
            </span>
            <span className="block font-label-sm text-[11px] text-on-surface-variant font-medium mt-0.5">
              Total Inventory Value
            </span>
          </div>
        </div>
      </div>

      {/* Search & Voice Dictation Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3.5 top-3 text-secondary text-[22px]">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products (e.g. oil, rice, tea, noodles)..."
            className="w-full h-12 pl-11 pr-24 rounded-xl bg-surface-container-lowest text-on-surface text-sm placeholder:text-secondary focus:outline-none focus:border-primary border border-surface-container shadow-xs"
          />
          <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
            <button
              onClick={() => onOpenVoice('Check stock of rice')}
              className="h-9 px-3 rounded-lg bg-primary text-on-primary font-label-sm text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[16px]">mic</span>
              <span>Speak</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="h-12 px-4 rounded-xl bg-primary text-on-primary text-xs font-bold flex items-center gap-1 shrink-0 shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Product</span>
        </button>
      </div>

      {/* Category Filter Pill Bar */}
      <div className="flex items-center gap-space-xs overflow-x-auto no-scrollbar py-0.5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs whitespace-nowrap transition-colors focus:outline-none focus:ring-0 ${
              category === cat
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            {cat === 'All' ? 'All Products' : cat}
          </button>
        ))}
      </div>

      {/* Inventory Items List */}
      <div className="space-y-space-sm">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="font-headline-sm text-base text-on-surface font-bold">
              Inventory Catalog ({products.length})
            </h2>
            {lowStockCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-xs font-bold animate-pulse">
                {lowStockCount} Low Stock
              </span>
            )}
          </div>
          <span className="text-xs text-on-surface-variant">Price / Stock Level</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-sm">
          {products.map((item) => {
            const isLow = item.stock_quantity <= item.min_stock_threshold;
            return (
              <div
                key={item.id}
                className={`p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border flex flex-col justify-between space-y-3 ${
                  isLow ? 'border-error/40 bg-error-container/10' : 'border-surface-container'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isLow
                          ? 'bg-error-container text-on-error-container font-bold'
                          : 'bg-surface-container text-secondary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[24px]">
                        {isLow ? 'warning' : 'inventory_2'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-headline-sm text-sm font-bold text-on-surface truncate">
                        {item.name}
                      </h3>
                      <span className="inline-block mt-0.5 text-[10px] text-secondary font-semibold bg-surface-container-high px-2 py-0.5 rounded">
                        {item.category} • SKU: {item.sku || 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-amount-display text-base text-on-surface font-extrabold block">
                      ₹{item.price}
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      Cost: ₹{item.cost_price || 0}
                    </span>
                  </div>
                </div>

                {/* Stock Quantity Status & Buttons */}
                <div className="pt-2 border-t border-surface-container flex items-center justify-between">
                  <div>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isLow
                          ? 'bg-error text-on-error'
                          : 'bg-tertiary-fixed text-on-tertiary-fixed'
                      }`}
                    >
                      Stock: {item.stock_quantity} {item.unit}
                    </span>
                    {isLow && (
                      <span className="text-[11px] text-error font-bold block mt-0.5">
                        Alert: Below min {item.min_stock_threshold}!
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleQuickAdjust(item, -1)}
                      className="w-8 h-8 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-bold flex items-center justify-center text-sm active:scale-95"
                      title="Decrease by 1"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => handleQuickAdjust(item, 5)}
                      className="h-8 px-2.5 rounded-lg bg-primary text-on-primary font-bold text-xs flex items-center gap-0.5 active:scale-95"
                      title="Add 5"
                    >
                      <span className="material-symbols-outlined text-[14px]">add</span>
                      5 {item.unit}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-surface rounded-2xl shadow-xl border border-surface-container p-6 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-surface-container">
              <h3 className="font-headline-sm text-base font-bold text-on-surface">
                Add New Inventory Product
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleAddProduct} className="space-y-3">
              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="e.g. Tata Tea Gold 500g"
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                  Category
                </label>
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="Spices & Oils">Spices & Oils</option>
                  <option value="Flour & Grains">Flour & Grains</option>
                  <option value="Pulses">Pulses</option>
                  <option value="Snacks & Biscuits">Snacks & Biscuits</option>
                  <option value="Store Essentials">Store Essentials</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newProd.price}
                    onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                    placeholder="₹150"
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                    Cost Price (₹)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newProd.cost_price}
                    onChange={(e) => setNewProd({ ...newProd, cost_price: e.target.value })}
                    placeholder="₹120"
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                    Initial Stock
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newProd.stock_quantity}
                    onChange={(e) => setNewProd({ ...newProd, stock_quantity: e.target.value })}
                    placeholder="10"
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
                    Unit
                  </label>
                  <select
                    value={newProd.unit}
                    onChange={(e) => setNewProd({ ...newProd, unit: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="packet">Packet</option>
                    <option value="bag">Bag</option>
                    <option value="kg">Kg</option>
                    <option value="litre">Litre</option>
                    <option value="piece">Piece</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-on-surface-variant hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-sm active:scale-95"
                >
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
