import React, { useState, useEffect } from 'react';
import type { DailyHisaabSummary } from '../types';
import { api } from '../services/api';
import { speechService } from '../services/speech';

interface DailyHisaabViewProps {
  onOpenVoice: (prompt?: string) => void;
  refreshTrigger?: number;
  creditCustomersCount?: number;
}

export const DailyHisaabView: React.FC<DailyHisaabViewProps> = ({
  onOpenVoice,
  refreshTrigger = 0,
  creditCustomersCount,
}) => {
  const [hisaab, setHisaab] = useState<DailyHisaabSummary | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string>('');

  useEffect(() => {
    loadHisaab();
  }, [refreshTrigger]);

  const loadHisaab = async () => {
    try {
      const data = await api.getDailyHisaab();
      setHisaab(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlayVoiceSummary = () => {
    if (!hisaab) return;
    setAudioError('');
    if (isPlayingAudio) {
      speechService.stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      const started = speechService.speak(
        hisaab.spoken_summary,
        'en-IN',
        () => {
          setIsPlayingAudio(false);
        },
        {
          force: true,
          onError: (msg) => {
            setAudioError(msg);
            setIsPlayingAudio(false);
          },
        }
      );
      if (!started) {
        setIsPlayingAudio(false);
        return;
      }
      setTimeout(() => {
        setIsPlayingAudio(false);
      }, 10000);
    }
  };

  const sales = hisaab?.total_sales ?? 0;
  const expenses = hisaab?.total_expenses ?? 0;
  const profit = hisaab?.estimated_gross_profit ?? 0;
  const margin = hisaab?.gross_margin_percent ?? 0;
  const cogs = hisaab?.cogs ?? 0;
  const inHandCash = hisaab?.in_hand_cash ?? 0;
  const udhaar = hisaab?.total_credit_due ?? 0;
  const recovered = hisaab?.credit_collected_today ?? 0;
  const lowStock = hisaab?.low_stock_count ?? 0;

  return (
    <div className="space-y-space-md">
      {/* Interactive Audio-Response Hero Banner */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm relative overflow-hidden border border-surface-container-high">
        {/* Ambient Golden Glow */}
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-primary-fixed/30 blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col space-y-space-sm">
          {/* Query Display Pill */}
          <div className="flex items-center gap-space-xs self-start px-space-sm py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-xs">
            <span className="material-symbols-outlined text-[16px] text-primary">mic</span>
            <span className="italic text-on-surface font-semibold">
              "Tell me today's store business summary."
            </span>
          </div>

          {/* Spoken Announcement Tile */}
          <div className="rounded-xl bg-surface-container-low p-space-md flex flex-col space-y-space-xs border border-surface-container">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-xs text-primary font-headline-sm text-base font-bold">
                <span className="material-symbols-outlined text-[22px] text-primary">
                  record_voice_over
                </span>
                <span>Daily Store Performance & Financial Summary (P&L)</span>
              </div>

              {/* Dynamic Equalizer Audio Action */}
              <button
                onClick={handlePlayVoiceSummary}
                className={`h-9 px-space-sm rounded-full flex items-center gap-1.5 font-label-sm text-xs font-bold whitespace-nowrap shrink-0 active:scale-95 shadow-sm transition-transform ${
                  isPlayingAudio
                    ? 'bg-tertiary text-on-tertiary animate-pulse'
                    : 'bg-primary text-on-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isPlayingAudio ? 'stop' : 'volume_up'}
                </span>
                <span>{isPlayingAudio ? 'Stop Audio' : 'Listen to Audio'}</span>
              </button>
            </div>

            {/* Equalizer Waveform Display */}
            <div className="flex items-center gap-1.5 py-1.5 h-6 px-2 bg-surface-container rounded-lg">
              <span
                className={`w-1 bg-primary rounded-full transition-all duration-300 ${
                  isPlayingAudio ? 'h-5 animate-pulse' : 'h-2'
                }`}
              ></span>
              <span
                className={`w-1 bg-primary rounded-full transition-all duration-300 ${
                  isPlayingAudio ? 'h-3 animate-bounce' : 'h-4'
                }`}
              ></span>
              <span
                className={`w-1 bg-primary rounded-full transition-all duration-300 ${
                  isPlayingAudio ? 'h-6 animate-pulse' : 'h-3'
                }`}
              ></span>
              <span
                className={`w-1 bg-primary rounded-full transition-all duration-300 ${
                  isPlayingAudio ? 'h-4 animate-bounce' : 'h-2'
                }`}
              ></span>
              <span
                className={`w-1 bg-primary rounded-full transition-all duration-300 ${
                  isPlayingAudio ? 'h-6 animate-pulse' : 'h-5'
                }`}
              ></span>
              <span
                className={`w-1 bg-primary rounded-full transition-all duration-300 ${
                  isPlayingAudio ? 'h-3 animate-bounce' : 'h-2'
                }`}
              ></span>
            </div>

            {/* Voice Text Transcript */}
            <p className="font-body-md text-sm text-on-surface leading-snug mt-1">
              "Today's total sales are <strong className="text-on-surface font-bold">₹{sales.toLocaleString('en-IN')}</strong>, total expenses are{' '}
              <strong className="text-error font-bold">₹{expenses.toLocaleString('en-IN')}</strong>. Estimated gross profit is{' '}
              <span className="text-tertiary font-bold">₹{profit.toLocaleString('en-IN')}</span> ({margin}% Gross Margin). Credit collected today is{' '}
              ₹{recovered.toLocaleString('en-IN')}, and {lowStock} products are running low in stock."
            </p>
            {audioError && (
              <div className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-error-container text-on-error-container">
                {audioError}
              </div>
            )}

            {/* Quick Glance Tags */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-xs font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">check_circle</span>
                Collected: +₹{recovered.toLocaleString('en-IN')}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-xs font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">warning</span>
                {lowStock} Low Stock Items
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-xs font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">groups</span>
                {hisaab?.bills_count ?? 0} Customer Receipts
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* P&L Financial Ledger Highlights Bento */}
      <section className="flex flex-col space-y-space-xs">
        <div className="flex items-center justify-between px-1">
          <span className="font-headline-sm text-sm text-on-surface font-bold">
            Financial Statement (P&L)
          </span>
          <span className="font-label-sm text-xs text-on-surface-variant">
            Date: {hisaab?.date || "Today's Summary"}
          </span>
        </div>

        {/* Primary 2-Column Grid for Core Ledger Stats */}
        <div className="grid grid-cols-2 gap-space-sm">
          {/* Total Sales */}
          <div className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-surface-container flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-xs text-on-surface-variant font-bold">
                Total Sales
              </span>
              <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center text-on-primary-fixed">
                <span className="material-symbols-outlined text-[18px]">payments</span>
              </div>
            </div>
            <div>
              <div className="font-amount-display text-2xl lg:text-3xl text-on-surface tracking-tight font-extrabold">
                ₹{sales.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1 text-xs text-on-surface-variant mt-0.5">
                <span className="material-symbols-outlined text-[14px] text-tertiary">trending_up</span>
                <span>{hisaab?.bills_count ?? 0} customer bills</span>
              </div>
            </div>
          </div>

          {/* Gross Profit */}
          <div className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-surface-container flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-xs text-on-surface-variant font-bold">
                Gross Profit
              </span>
              <div className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed">
                <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
              </div>
            </div>
            <div>
              <div className="font-amount-display text-2xl lg:text-3xl text-tertiary tracking-tight font-extrabold">
                ₹{profit.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-tertiary font-bold mt-0.5">
                {margin}% gross margin
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Ledger Row (COGS, Expenses, Net Flow, Udhaar) */}
        <div className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-surface-container flex flex-col space-y-space-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
            {/* COGS */}
            <div className="flex flex-col">
              <span className="font-label-sm text-xs text-on-surface-variant">Cost of Goods (COGS)</span>
              <span className="font-headline-sm text-lg text-on-surface font-bold">
                ₹{cogs.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-on-surface-variant">~75.5% of sales</span>
            </div>

            {/* Shop Expenses */}
            <div className="flex flex-col">
              <span className="font-label-sm text-xs text-on-surface-variant">Store Expenses</span>
              <span className="font-headline-sm text-lg text-error font-bold">
                -₹{expenses.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-on-surface-variant">Freight, utilities, tea</span>
            </div>

            {/* In-Hand Cash */}
            <div className="flex flex-col">
              <span className="font-label-sm text-xs text-on-surface-variant">Net In-Hand Cash</span>
              <span className="font-headline-sm text-lg text-tertiary font-bold">
                +₹{inHandCash.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-tertiary font-semibold">Cash drawer balance</span>
            </div>

            {/* Udhaar Outstanding */}
            <div className="flex flex-col">
              <span className="font-label-sm text-xs text-on-surface-variant">Credit Outstanding</span>
              <span className="font-headline-sm text-lg text-primary font-bold">
                ₹{udhaar.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-on-surface-variant">{creditCustomersCount ?? 0} customer accounts</span>
            </div>
          </div>

          {/* Footnote */}
          <div className="flex items-center justify-between pt-2 border-t border-surface-container text-xs text-on-surface-variant">
            <div className="flex items-center gap-1 text-tertiary font-semibold">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              <span>Encrypted ledger verified for Sharma General Store</span>
            </div>
            <button
              onClick={() => onOpenVoice("Tell me today's business summary")}
              className="text-primary font-bold hover:underline flex items-center gap-0.5"
            >
              <span className="material-symbols-outlined text-[16px]">mic</span>
              Voice Summary
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
