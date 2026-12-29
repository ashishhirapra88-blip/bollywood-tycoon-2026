import React, { useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  ChevronRight,
  Download,
  FastForward,
  Film,
  Globe,
  Newspaper,
  Pause,
  Play,
  RotateCcw,
  Share2,
  TrendingUp,
  Tv,
  User,
} from 'lucide-react';
import type { GameState, TabId } from '../types';
import { formatMoney, getTotalScreens, getWeekDateLabel } from '../engine/gameEngine';

interface HeaderBarProps {
  state: GameState;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onAdvanceWeek: () => void;
  onAdvanceMonth: () => void;
  onOpenNews: () => void;
  onReset: () => void;
  onToggleCurrency: () => void;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
}

const TABS: Array<{
  id: TabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'profile', label: 'Profile & Skills', shortLabel: 'Profile', icon: User },
  { id: 'production', label: 'Movie Production', shortLabel: 'Movies', icon: Film },
  { id: 'studio', label: 'My Studio', shortLabel: 'Studio', icon: Building2 },
  { id: 'distribution', label: 'Chains & Dist', shortLabel: 'Chains', icon: Globe },
  { id: 'social', label: 'Social Media', shortLabel: 'Social', icon: Share2 },
  { id: 'boxoffice', label: 'Box Office & Rivals', shortLabel: 'Box Off.', icon: Award },
  { id: 'stocks', label: 'Stock Market & Wealth', shortLabel: 'Stocks', icon: TrendingUp },
  { id: 'ott', label: 'OTT Streaming', shortLabel: 'OTT App', icon: Tv },
];

export const HeaderBar: React.FC<HeaderBarProps> = ({
  state,
  activeTab,
  onTabChange,
  onAdvanceWeek,
  onAdvanceMonth,
  onOpenNews,
  onReset,
  onToggleCurrency,
  canInstallPwa = false,
  onInstallPwa,
}) => {
  const [tickerPaused, setTickerPaused] = useState(false);
  const tickerItems = state.news.slice(0, 10);
  const doubled = [...tickerItems, ...tickerItems];
  const activeFilms = state.movies.filter((m) => m.isPlayerMovie && m.stage !== 'library').length;
  const screens = getTotalScreens(state);
  const mode = state.currencyMode ?? 'USD';

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#282D36] bg-[#0B0C0E]/95 backdrop-blur-md safe-top">
        {/* Live Industry News & Box Office Ticker */}
        <div className="flex items-center border-b border-[#22262E] bg-[#0F1115] text-xs">
          <button
            onClick={onOpenNews}
            className="flex shrink-0 items-center gap-1.5 border-r border-[#22262E] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#D4A853] hover:bg-[#181B20]"
          >
            <Newspaper className="h-3.5 w-3.5" />
            <span>Trade Wire</span>
          </button>
          <div className="relative flex-1 overflow-hidden py-1.5">
            <div className={`ticker-track gap-8 ${tickerPaused ? 'ticker-paused' : ''}`}>
              {doubled.map((item, idx) => (
                <button
                  key={`${item.id}-${idx}`}
                  onClick={onOpenNews}
                  className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[#B8BEC9] transition-colors hover:text-[#F2EFE9]"
                >
                  <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-[#D4A853]">
                    {item.category}
                  </span>
                  <span>{item.headline}</span>
                  <span className="text-[#3C4350]">•</span>
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => setTickerPaused((p) => !p)}
            title={tickerPaused ? 'Resume ticker' : 'Pause ticker'}
            className="shrink-0 border-l border-[#22262E] px-2.5 py-1.5 text-[#8D95A5] hover:text-[#F2EFE9]"
          >
            {tickerPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Main Executive Bar */}
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#D4A853]/40 bg-[#181B20] font-display text-sm font-semibold text-[#D4A853]">
              {state.studio.owned ? state.studio.monogram : 'BT'}
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-semibold tracking-tight text-[#F2EFE9] sm:text-lg">
                {state.studio.owned ? state.studio.name : 'Bollywood Tycoon 2026'}
              </h1>
              <div className="flex items-center gap-2 text-xs text-[#8D95A5]">
                <span className="inline-flex items-center gap-1 font-mono text-[#D4A853]">
                  <Calendar className="h-3 w-3" />
                  {getWeekDateLabel(state.currentWeek)}
                </span>
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline">{screens.toLocaleString()} Screens</span>
                <span className="hidden md:inline">·</span>
                <span className="hidden md:inline">{activeFilms} Active</span>
              </div>
            </div>
          </div>

          {/* KPIs & Time Controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-3 rounded-md border border-[#282D36] bg-[#121417] px-2.5 py-1.5 sm:gap-4 sm:px-3">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#8D95A5]">Treasury</div>
                <div className="font-mono text-xs font-semibold tabular-nums text-[#36B37E] sm:text-sm">
                  {formatMoney(state.balance, mode)}
                </div>
              </div>
              <div className="h-6 w-px bg-[#282D36]" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#8D95A5]">Rank</div>
                <div className="font-mono text-xs font-semibold tabular-nums text-[#D4A853] sm:text-sm">
                  #{state.prevWealthRank ?? '-'}
                </div>
              </div>
            </div>

            <button
              onClick={onToggleCurrency}
              title="Toggle currency display between USD ($) and INR Crore (₹)"
              className="rounded-md border border-[#282D36] bg-[#181B20] px-2.5 py-2 font-mono text-[11px] font-semibold text-[#D4A853] transition-colors hover:border-[#D4A853]/60"
            >
              {mode === 'USD' ? '$ USD' : '₹ Cr'}
            </button>

            {canInstallPwa && onInstallPwa && (
              <button
                onClick={onInstallPwa}
                className="flex items-center gap-1 rounded-md border border-[#36B37E]/50 bg-[#36B37E]/15 px-2.5 py-2 text-xs font-semibold text-[#36B37E] hover:bg-[#36B37E]/25"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            <div className="flex items-center gap-1.5">
              <button
                onClick={onAdvanceWeek}
                className="flex items-center gap-1 rounded-md bg-[#D4A853] px-3 py-2 text-xs font-semibold text-[#0B0C0E] transition-colors hover:bg-[#E3BE73] sm:px-3.5"
              >
                <span>Next Week</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={onAdvanceMonth}
                title="Advance 4 weeks (1 month)"
                className="flex items-center gap-1 rounded-md border border-[#282D36] bg-[#181B20] px-2.5 py-2 text-xs font-medium text-[#F2EFE9] transition-colors hover:border-[#D4A853]/50 hover:text-[#D4A853]"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">+1 Mo</span>
              </button>
              <button
                onClick={onReset}
                title="New Game / Reset Save"
                className="rounded-md border border-[#282D36] bg-[#181B20] p-2 text-[#8D95A5] transition-colors hover:border-[#DC5353]/50 hover:text-[#DC5353]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop / Tablet Top Navigation Tabs */}
        <nav className="hidden border-t border-[#22262E] bg-[#0F1115]/70 sm:block">
          <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto no-scrollbar px-4 sm:px-6">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#D4A853] text-[#F2EFE9]'
                      : 'border-transparent text-[#8D95A5] hover:text-[#F2EFE9]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#D4A853]' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Mobile Native Horizontally Scrollable Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#282D36] bg-[#0B0C0E]/95 backdrop-blur-md safe-bottom sm:hidden">
        <div className="flex overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex min-w-[66px] flex-1 shrink-0 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors ${
                  active ? 'text-[#D4A853]' : 'text-[#8D95A5]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
