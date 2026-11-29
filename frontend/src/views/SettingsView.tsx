import React, { useState, useEffect } from 'react';
import type { UserProfile } from '../types';
import { api } from '../services/api';
import { speechService } from '../services/speech';

interface SettingsViewProps {
  onLanguageChange: (lang: string) => void;
  onRefreshAll: () => void;
  onOpenVoice: (prompt?: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  onLanguageChange,
  onRefreshAll,
  onOpenVoice,
}) => {
  const [, setProfile] = useState<UserProfile | null>(null);
  const [shopName, setShopName] = useState<string>('');
  const [ownerName, setOwnerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [autoTts, setAutoTts] = useState<boolean>(true);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [resetSuccess, setResetSuccess] = useState<boolean>(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await api.getSettings();
      setProfile(data);
      setShopName(data.shop_name);
      setOwnerName(data.name);
      setPhone(data.phone);
      setAddress(data.address);
      setAutoTts(data.auto_tts ?? true);
      speechService.setAutoTts(data.auto_tts ?? true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await api.updateSettings({
        name: ownerName,
        shop_name: shopName,
        phone,
        address,
        language: 'en',
        auto_tts: autoTts,
      });
      setProfile(updated);
      onLanguageChange('en');
      speechService.setAutoTts(autoTts);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      onRefreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetSeed = async () => {
    if (window.confirm('Are you sure you want to reset the database and restore default sample data?')) {
      try {
        await api.resetSeedData();
        setResetSuccess(true);
        setTimeout(() => setResetSuccess(false), 3000);
        onRefreshAll();
        loadSettings();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-space-md max-w-2xl mx-auto">
      {/* Settings Header */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-on-primary shadow-sm">
            <span className="material-symbols-outlined text-[24px]">settings</span>
          </div>
          <div>
            <h2 className="font-headline-sm text-lg font-bold text-on-surface">
              Settings & Preferences
            </h2>
            <p className="text-xs text-on-surface-variant">
              Store profile, English language configuration, and voice settings
            </p>
          </div>
        </div>

        <button
          onClick={() => onOpenVoice("Tell me today's business summary")}
          className="h-9 px-3 rounded-xl bg-primary-fixed text-on-primary-fixed text-xs font-bold flex items-center gap-1 active:scale-95"
        >
          <span className="material-symbols-outlined text-[16px]">mic</span>
          Voice Test
        </button>
      </div>

      {/* Notifications */}
      {saveSuccess && (
        <div className="p-3 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed text-xs font-bold flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
          <span>Settings saved successfully!</span>
        </div>
      )}

      {resetSuccess && (
        <div className="p-3 rounded-xl bg-primary-fixed text-on-primary-fixed text-xs font-bold flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">refresh</span>
          <span>Database reset and re-seeded successfully with clean English catalog!</span>
        </div>
      )}

      {/* Language & Voice Settings */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container space-y-4">
        <h3 className="font-headline-sm text-base font-bold text-on-surface pb-2 border-b border-surface-container">
          Voice & Language Preferences
        </h3>

        <div>
          <label className="font-label-sm text-xs font-bold text-on-surface block mb-2">
            Application Language
          </label>
          <div className="p-3 rounded-xl border border-primary bg-primary-fixed/20 flex items-center justify-between">
            <div>
              <span className="font-bold text-xs text-on-surface block">English (India)</span>
              <span className="text-[11px] text-on-surface-variant">en-IN • Primary Speech Recognition & Synthesis</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary text-xs font-bold">
              Active
            </span>
          </div>
        </div>

        {/* Voice Audio Feedback Toggle */}
        <div className="pt-2 flex items-center justify-between">
          <div>
            <span className="font-label-md text-sm font-bold text-on-surface block">
              Spoken Audio Feedback (Speech Synthesis)
            </span>
            <span className="text-xs text-on-surface-variant">
              Confirm transactions and spoken summaries aloud using Web SpeechSynthesis
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAutoTts(!autoTts)}
            className={`w-12 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
              autoTts ? 'bg-primary justify-end' : 'bg-surface-container-high justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-surface-container-lowest shadow-xs"></span>
          </button>
        </div>
      </div>

      {/* Shop & Shopkeeper Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container space-y-4"
      >
        <h3 className="font-headline-sm text-base font-bold text-on-surface pb-2 border-b border-surface-container">
          Store Information (Shop Profile)
        </h3>

        <div>
          <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
            Shop Name *
          </label>
          <input
            type="text"
            required
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
              Owner Name *
            </label>
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="font-label-sm text-xs font-bold text-on-surface block mb-1">
            Store Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-surface-container text-xs font-semibold text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-primary text-on-primary font-bold text-xs shadow-sm active:scale-95 transition-transform"
          >
            Save Settings
          </button>
        </div>
      </form>

      {/* Database Reset Action */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm border border-surface-container flex items-center justify-between">
        <div>
          <span className="font-label-md text-sm font-bold text-on-surface block">
            Reset Demo Database
          </span>
          <span className="text-xs text-on-surface-variant">
            Reload original benchmark figures (₹14,850 sales) and clean English store inventory
          </span>
        </div>
        <button
          type="button"
          onClick={handleResetSeed}
          className="h-9 px-4 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-primary font-bold text-xs flex items-center gap-1 active:scale-95"
        >
          <span className="material-symbols-outlined text-[16px]">restart_alt</span>
          Reset Data
        </button>
      </div>

      {/* Hackathon Badge Card */}
      <div className="p-space-md rounded-2xl bg-gradient-to-r from-primary-fixed/40 to-tertiary-fixed/30 border border-primary-fixed text-center space-y-1">
        <span className="font-bold text-xs text-primary uppercase tracking-wider block">
          India Runs on Voice Hackathon • Round 2
        </span>
        <p className="font-headline-sm text-sm font-bold text-on-surface">
          DukaanVoice: Your Shop. Your Voice. Your Language.
        </p>
        <p className="text-xs text-on-surface-variant">
          Built for neighborhood retail stores with real browser speech recognition, audio synthesis, and SQLite financial persistence.
        </p>
      </div>
    </div>
  );
};
