import React from 'react';

export type NavView = 'dashboard' | 'voice' | 'udhaar' | 'inventory' | 'sales' | 'expenses' | 'history' | 'settings';

interface NavigationProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenVoice: () => void;
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
  shopName?: string;
  ownerName?: string;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentView,
  onNavigate,
  onOpenVoice,
  currentLanguage: _currentLanguage = 'en',
  onLanguageChange: _onLanguageChange,
  shopName = "Sharma General Store",
  ownerName = "Rakesh Sharma"
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Main Dashboard', sublabel: 'Live Store Overview', icon: 'grid_view' },
    { id: 'voice', label: 'Live Voice Assistant', sublabel: 'Speak to Enter AI', icon: 'mic', highlight: true },
    { id: 'udhaar', label: 'Customer Credit Ledger', sublabel: 'Credit Accounts', icon: 'menu_book' },
    { id: 'inventory', label: 'Store Stock & Inventory', sublabel: 'Stock Alert & Catalog', icon: 'inventory_2' },
    { id: 'sales', label: 'Sales & Receipts', sublabel: 'Invoices & Billing', icon: 'point_of_sale' },
    { id: 'expenses', label: 'Store Expenses', sublabel: 'Daily Outflows', icon: 'receipt_long' },
    { id: 'history', label: 'Daily P&L & Summary', sublabel: 'Daily Financial Summary', icon: 'analytics' },
    { id: 'settings', label: 'Settings & Data', sublabel: 'Store Profile & Config', icon: 'settings' },
  ];

  return (
    <>
      {/* DESKTOP SIDEBAR (hidden on mobile, visible lg:) */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-72 bg-surface-container-low z-40 flex-col justify-between py-space-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-r border-surface-container-high">
        <div className="flex flex-col">
          {/* Logo & Brand */}
          <div className="px-space-md pb-space-md flex items-center gap-space-sm">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm">
              <span className="material-symbols-outlined text-[24px]">record_voice_over</span>
            </div>
            <div className="flex flex-col">
              <div className="font-headline-sm text-headline-sm text-primary leading-tight tracking-tight">
                Dukaan<span className="text-on-surface">Voice</span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Smart Store Assistant
              </span>
            </div>
          </div>

          {/* Shop Card */}
          <div className="px-space-md mb-space-sm">
            <div className="bg-surface-container-lowest rounded-xl p-space-sm shadow-[0_1px_4px_rgba(0,0,0,0.03)] border border-surface-container flex flex-col gap-space-xs">
              <div className="flex items-center gap-space-xs">
                <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                <span className="font-label-sm text-label-sm text-tertiary font-bold">Cloud Sync Active</span>
              </div>
              <div className="font-label-md text-label-md text-on-surface font-semibold truncate">
                {shopName}
              </div>
              <div className="font-body-sm text-body-sm text-on-surface-variant truncate">
                Karol Bagh, New Delhi
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-1 px-space-sm mt-space-xs">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'voice') {
                      onOpenVoice();
                    } else {
                      onNavigate(item.id as NavView);
                    }
                  }}
                  className={`flex items-center gap-space-sm px-space-md py-2.5 rounded-xl transition-all text-left ${
                    isActive
                      ? 'bg-primary text-on-primary font-bold shadow-sm'
                      : item.highlight
                      ? 'bg-primary-fixed/40 text-primary hover:bg-primary-fixed/70 font-semibold'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md leading-tight">{item.label}</span>
                    <span className="text-[11px] opacity-75">{item.sublabel}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Support Card */}
        <div className="px-space-md flex flex-col gap-space-sm">
          <div className="bg-tertiary-container text-on-tertiary-container rounded-xl p-space-sm flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-[20px]">support_agent</span>
              <div>
                <div className="font-label-sm text-label-sm">Customer Support (Toll-Free)</div>
                <div className="font-label-md text-label-md font-bold">1800-VOICE-DUKAAN</div>
              </div>
            </div>
            <button className="w-8 h-8 rounded-lg bg-surface-container-lowest text-tertiary flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">call</span>
            </button>
          </div>
          <div className="text-center font-body-sm text-body-sm text-on-surface-variant">
            © 2026 DukaanVoice • India Runs on Voice
          </div>
        </div>
      </aside>

      {/* DESKTOP TOP HEADER (hidden on mobile, visible lg:) */}
      <header className="hidden lg:flex fixed top-0 left-72 right-0 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-surface-container z-30 items-center justify-between px-space-lg">
        <div className="flex items-center gap-space-md">
          <div className="flex items-center gap-space-xs bg-surface-container px-space-sm py-1 rounded-full">
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse"></span>
            <span className="font-label-sm text-label-sm text-tertiary font-bold">
              Store Open • Active Session
            </span>
          </div>
          <div className="flex items-center gap-space-xs text-on-surface-variant font-label-md text-label-md">
            <span className="material-symbols-outlined text-[18px]">calendar_today</span>
            <span>Today's Business</span>
          </div>
        </div>

        <div className="flex items-center gap-space-md">
          {/* Language Indicator */}
          <div className="flex items-center bg-surface-container rounded-lg px-2.5 py-1 text-on-surface font-label-sm text-label-sm font-semibold">
            <span className="material-symbols-outlined text-[16px] mr-1 text-primary">language</span>
            <span>English (en-IN)</span>
          </div>

          {/* Hero Speak CTA */}
          <button
            onClick={onOpenVoice}
            className="flex items-center gap-space-xs bg-primary text-on-primary px-space-md py-2 rounded-xl shadow-[0_4px_12px_rgba(141,75,0,0.25)] hover:bg-primary-container transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">mic</span>
            <span className="font-label-lg text-label-lg font-bold">Speak to Enter</span>
          </button>

          <div className="h-6 w-px bg-outline-variant"></div>

          {/* User Profile */}
          <div className="flex items-center gap-space-sm pl-space-xs">
            <div className="text-right">
              <div className="font-label-lg text-label-lg text-on-surface font-bold leading-tight">
                {ownerName}
              </div>
              <div className="font-body-sm text-body-sm text-on-surface-variant leading-tight">
                Store Owner
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined text-[20px]">storefront</span>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE TOP APPBAR (visible on mobile < lg:) */}
      <header className="lg:hidden fixed top-0 w-full z-40 h-16 bg-surface/90 backdrop-blur-xl shadow-xs border-b border-surface-container flex items-center justify-between px-4">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary">
            <span className="material-symbols-outlined text-[20px]">record_voice_over</span>
          </div>
          <div className="flex flex-col min-w-0 leading-tight">
            <span className="font-headline-sm text-base text-on-surface font-bold truncate">
              Dukaan<span className="text-primary">Voice</span>
            </span>
            <span className="font-label-sm text-[11px] text-on-surface-variant truncate">
              {shopName}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenVoice}
            className="h-8 px-2.5 rounded-full bg-primary text-on-primary flex items-center gap-1 font-label-sm text-xs font-bold active:scale-95 shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px]">mic</span>
            <span>Speak</span>
          </button>
          <button
            onClick={() => onNavigate('settings')}
            className="w-8 h-8 rounded-full bg-primary-fixed/40 flex items-center justify-center text-primary"
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
          </button>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION DOCK WITH HERO MIC (visible on mobile < lg:) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-18 bg-surface-container-lowest/95 backdrop-blur-xl border-t border-surface-container shadow-[0_-2px_10px_rgba(0,0,0,0.06)] z-40 flex items-center justify-around px-2 pb-safe">
        <button
          onClick={() => onNavigate('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            currentView === 'dashboard' ? 'text-primary font-bold' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">grid_view</span>
          <span className="text-[10px] mt-0.5">Dashboard</span>
        </button>

        <button
          onClick={() => onNavigate('udhaar')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            currentView === 'udhaar' ? 'text-primary font-bold' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">menu_book</span>
          <span className="text-[10px] mt-0.5">Credit</span>
        </button>

        {/* HERO MIC BUTTON IN CENTER DOCK */}
        <div className="relative -top-5 flex flex-col items-center justify-center px-1">
          <button
            onClick={onOpenVoice}
            className="w-16 h-16 rounded-full bg-primary text-on-primary flex flex-col items-center justify-center shadow-[0_8px_20px_rgba(141,75,0,0.35)] active:scale-90 transition-transform ring-4 ring-surface"
          >
            <span className="material-symbols-outlined text-[30px]">mic</span>
            <span className="text-[10px] font-bold text-primary-fixed -mt-1 uppercase">Speak</span>
          </button>
        </div>

        <button
          onClick={() => onNavigate('inventory')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            currentView === 'inventory' ? 'text-primary font-bold' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">inventory_2</span>
          <span className="text-[10px] mt-0.5">Stock</span>
        </button>

        <button
          onClick={() => onNavigate('history')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            currentView === 'history' ? 'text-primary font-bold' : 'text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">analytics</span>
          <span className="text-[10px] mt-0.5">P&L</span>
        </button>
      </nav>
    </>
  );
};
