import React, { useState, useEffect, useCallback } from 'react';
import { Navigation } from './components/Navigation';
import type { NavView } from './components/Navigation';
import { VoiceModal } from './components/VoiceModal';
import { DashboardView } from './views/DashboardView';
import { UdhaarKhataView } from './views/UdhaarKhataView';
import { InventoryView } from './views/InventoryView';
import { SalesView } from './views/SalesView';
import { ExpensesView } from './views/ExpensesView';
import { DailyHisaabView } from './views/DailyHisaabView';
import { SettingsView } from './views/SettingsView';
import { api } from './services/api';
import { speechService } from './services/speech';
import type { DashboardMetrics, UserProfile } from './types';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isVoiceOpen, setIsVoiceOpen] = useState<boolean>(false);
  const [voicePrompt, setVoicePrompt] = useState<string | undefined>(undefined);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [language, setLanguage] = useState<string>('en');

  const fetchMetrics = useCallback(async () => {
    try {
      const data = await api.getDashboardMetrics();
      setMetrics(data);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await api.getSettings();
      setProfile(data);
      if (data.language) setLanguage(data.language);
      speechService.setAutoTts(data.auto_tts ?? true);
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
    fetchProfile();
  }, [fetchMetrics, fetchProfile, refreshTrigger]);

  // Spacebar quick shortcut to activate Bol-ke-likho Voice
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If typing in an input/textarea/select, don't trigger voice
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        return;
      }
      if (e.code === 'Space' && !isVoiceOpen) {
        e.preventDefault();
        handleOpenVoice();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVoiceOpen]);

  const handleOpenVoice = (prompt?: string) => {
    setVoicePrompt(prompt);
    setIsVoiceOpen(true);
  };

  const handleCloseVoice = () => {
    setIsVoiceOpen(false);
    setVoicePrompt(undefined);
  };

  const handleTransactionSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-surface font-body text-on-surface antialiased flex flex-col selection:bg-primary-fixed">
      {/* Navigation Bars (Desktop Sidebar + Desktop Header + Mobile AppBar + Mobile Dock) */}
      <Navigation
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onOpenVoice={() => handleOpenVoice()}
        currentLanguage={language}
        onLanguageChange={(lang) => setLanguage(lang)}
        shopName={profile?.shop_name || 'Sharma General Store'}
        ownerName={profile?.name || 'Rakesh Sharma'}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full lg:pl-72 pt-16 pb-28 lg:pb-12 bg-surface">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full">
          {currentView === 'dashboard' && (
            <DashboardView
              metrics={metrics}
              onOpenVoice={handleOpenVoice}
              onNavigate={(view) => setCurrentView(view)}
              shopkeeperName={profile?.name || 'Rakesh Sharma'}
            />
          )}

          {currentView === 'udhaar' && (
            <UdhaarKhataView
              onOpenVoice={handleOpenVoice}
              refreshTrigger={refreshTrigger}
              todayCollected={metrics?.today_credit_collected}
            />
          )}

          {currentView === 'inventory' && (
            <InventoryView
              onOpenVoice={handleOpenVoice}
              refreshTrigger={refreshTrigger}
            />
          )}

          {currentView === 'sales' && (
            <SalesView
              onOpenVoice={handleOpenVoice}
              refreshTrigger={refreshTrigger}
            />
          )}

          {currentView === 'expenses' && (
            <ExpensesView
              onOpenVoice={handleOpenVoice}
              refreshTrigger={refreshTrigger}
            />
          )}

          {currentView === 'history' && (
            <DailyHisaabView
              onOpenVoice={handleOpenVoice}
              refreshTrigger={refreshTrigger}
              creditCustomersCount={metrics?.credit_customers_count}
            />
          )}

          {currentView === 'settings' && (
            <SettingsView
              onLanguageChange={(lang) => setLanguage(lang)}
              onRefreshAll={() => setRefreshTrigger((prev) => prev + 1)}
              onOpenVoice={handleOpenVoice}
            />
          )}
        </div>
      </main>

      {/* Global Bol-Ke-Likho Interactive Voice Assistant Modal */}
      <VoiceModal
        isOpen={isVoiceOpen}
        onClose={handleCloseVoice}
        onSuccessTransaction={handleTransactionSuccess}
        initialPrompt={voicePrompt}
      />
    </div>
  );
};

export default App;
