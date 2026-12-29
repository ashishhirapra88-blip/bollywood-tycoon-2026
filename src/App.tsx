import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Crown, Download, Music, Upload, X } from 'lucide-react';
import type { DepartmentId, GameState, RegionId, RoleId, SkillId, TabId } from './types';
import { GENRES, RELEASE_STRATEGIES } from './data/industry';
import type { CreateMovieInput } from './engine/gameEngine';
import {
  acquireRivalStudio,
  acquireStudio,
  advanceWeeks,
  boostHashtag,
  createInitialGameState,
  expandCinemaRegion,
  formatMoney,
  launchMovieProduction,
  loadGameState,
  placeDistributionBid,
  resolveMovieDecision,
  runPRCampaign,
  saveGameState,
  shiftMovieRelease,
  toggleCurrencyMode,
  unlockOrUpgradeRole,
  upgradeDepartment,
  upgradeImaxRegion,
  upgradeSkillPoints,
} from './engine/gameEngine';
import {
  bidOnOTTRights,
  buybackStudioShares,
  buyStock,
  launchOTTApp,
  launchStudioIPO,
  sellStock,
  setOTTMonthlyPrice,
  upgradeOTTInfrastructure,
} from './engine/expansionEngine';
import { HeaderBar } from './components/HeaderBar';
import { ProfileSkillsTab } from './components/ProfileSkillsTab';
import { MovieProductionTab } from './components/MovieProductionTab';
import { StudioDepartmentsTab } from './components/StudioDepartmentsTab';
import { DistributionTab } from './components/DistributionTab';
import { SocialMediaTab } from './components/SocialMediaTab';
import { BoxOfficeTab } from './components/BoxOfficeTab';
import { StockMarketTab } from './components/StockMarketTab';
import { OTTStreamingTab } from './components/OTTStreamingTab';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [activeTab, setActiveTab] = useState<TabId>('profile');
  const [inspectMovieId, setInspectMovieId] = useState<string | null>(null);
  const [newsOpen, setNewsOpen] = useState(false);
  const [showWeekBanner, setShowWeekBanner] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const mode = state.currencyMode ?? 'USD';

  // Automatic localStorage persistence on every state update
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // Capture Android Chrome PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Surface completed-film modal automatically
  useEffect(() => {
    if (state.pendingModalMovieId) {
      setInspectMovieId(state.pendingModalMovieId);
      setState((prev) => ({ ...prev, pendingModalMovieId: null }));
    }
  }, [state.pendingModalMovieId]);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const handleAdvance = (weeks: number) => {
    setState((prev) => advanceWeeks(prev, weeks));
    setShowWeekBanner(true);
  };

  const handleReset = () => {
    if (!window.confirm('Start a new game from January 2026 with $100B? Current progress will be cleared.')) {
      return;
    }
    const fresh = createInitialGameState();
    setState(fresh);
    setActiveTab('profile');
    setShowWeekBanner(false);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bollywood-tycoon-2026-wk${state.currentWeek}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as GameState;
        if (parsed && typeof parsed.balance === 'number' && parsed.character) {
          localStorage.setItem('marquee_empire_tycoon_v1', JSON.stringify(parsed));
          setState(loadGameState());
        }
      } catch {
        alert('Invalid save file.');
      }
    };
    reader.readAsText(file);
  };

  const inspectedMovie = inspectMovieId
    ? state.movies.find((m) => m.id === inspectMovieId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-[#0B0C0E] pb-20 text-[#F2EFE9] sm:pb-0">
      <HeaderBar
        state={state}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAdvanceWeek={() => handleAdvance(1)}
        onAdvanceMonth={() => handleAdvance(4)}
        onOpenNews={() => setNewsOpen(true)}
        onReset={handleReset}
        onToggleCurrency={() => setState((prev) => toggleCurrencyMode(prev))}
        canInstallPwa={Boolean(installPrompt)}
        onInstallPwa={handleInstallPwa}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6">
        {/* Billionaire Overtake Celebration Banner */}
        {state.overtakenNotice && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-[#D4A853]/60 bg-[#D4A853]/15 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[#F2EFE9]">
              <Crown className="h-4 w-4 shrink-0 text-[#D4A853]" />
              <span>{state.overtakenNotice}</span>
            </div>
            <button
              onClick={() => setState((prev) => ({ ...prev, overtakenNotice: null }))}
              className="text-[#D4A853] hover:text-[#F2EFE9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Weekly Ledger Feedback Strip */}
        {showWeekBanner && state.lastWeekSummary && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#D4A853]/35 bg-[#121417] px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
              <span className="font-semibold text-[#D4A853]">{state.lastWeekSummary.dateLabel}</span>
              <span className="text-[#36B37E]">
                BO +{formatMoney(state.lastWeekSummary.boxOfficeIn, mode)}
              </span>
              <span className="text-[#36B37E]">
                Chains +{formatMoney(state.lastWeekSummary.exhibitionIn, mode)}
              </span>
              <span className="text-[#36B37E]">
                Music +{formatMoney(state.lastWeekSummary.musicIn, mode)}
              </span>
              <span className="text-[#36B37E]">
                Dist/OTT/Div +{formatMoney(state.lastWeekSummary.distributionIn, mode)}
              </span>
              {state.lastWeekSummary.expensesOut > 0 && (
                <span className="text-[#DC5353]">
                  Overhead -{formatMoney(state.lastWeekSummary.expensesOut, mode)}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowWeekBanner(false)}
              className="text-[#8D95A5] hover:text-[#F2EFE9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'profile' && (
          <ProfileSkillsTab
            state={state}
            onUpgradeSkill={(skillId: SkillId, pts: number) =>
              setState((prev) => upgradeSkillPoints(prev, skillId, pts))
            }
            onUnlockOrUpgradeRole={(roleId: RoleId) =>
              setState((prev) => unlockOrUpgradeRole(prev, roleId))
            }
            onSwitchRole={(roleId: RoleId) =>
              setState((prev) => ({ ...prev, character: { ...prev.character, activeRole: roleId } }))
            }
            onUpdateCharacter={(patch) =>
              setState((prev) => ({ ...prev, character: { ...prev.character, ...patch } }))
            }
          />
        )}

        {activeTab === 'production' && (
          <MovieProductionTab
            state={state}
            onLaunchMovie={(input: CreateMovieInput) =>
              setState((prev) => launchMovieProduction(prev, input))
            }
            onResolveDecision={(movieId: string, optionId: string) =>
              setState((prev) => resolveMovieDecision(prev, movieId, optionId))
            }
            onShiftRelease={(movieId: string, addWeeks: number) =>
              setState((prev) => shiftMovieRelease(prev, movieId, addWeeks))
            }
            onInspectMovie={(id) => setInspectMovieId(id)}
          />
        )}

        {activeTab === 'studio' && (
          <StudioDepartmentsTab
            state={state}
            onAcquireStudio={(optionId, custom) =>
              setState((prev) => acquireStudio(prev, optionId, custom))
            }
            onUpgradeDepartment={(deptId: DepartmentId) =>
              setState((prev) => upgradeDepartment(prev, deptId))
            }
          />
        )}

        {activeTab === 'distribution' && (
          <DistributionTab
            state={state}
            onExpandRegion={(regionId: RegionId, count: number) =>
              setState((prev) => expandCinemaRegion(prev, regionId, count))
            }
            onUpgradeImax={(regionId: RegionId, count: number) =>
              setState((prev) => upgradeImaxRegion(prev, regionId, count))
            }
            onPlaceBid={(bidId: string, amount: number) =>
              setState((prev) => placeDistributionBid(prev, bidId, amount))
            }
          />
        )}

        {activeTab === 'social' && (
          <SocialMediaTab
            state={state}
            onRunCampaign={(cid, tag) => setState((prev) => runPRCampaign(prev, cid, tag))}
            onBoostHashtag={(tid) => setState((prev) => boostHashtag(prev, tid))}
          />
        )}

        {activeTab === 'boxoffice' && (
          <BoxOfficeTab
            state={state}
            onInspectMovie={(id) => setInspectMovieId(id)}
            onAcquireRival={(rivalId) => setState((prev) => acquireRivalStudio(prev, rivalId))}
          />
        )}

        {activeTab === 'stocks' && (
          <StockMarketTab
            state={state}
            onBuyStock={(stockId, shares) => setState((prev) => buyStock(prev, stockId, shares))}
            onSellStock={(stockId, shares) => setState((prev) => sellStock(prev, stockId, shares))}
            onLaunchIPO={(pct, ticker) => setState((prev) => launchStudioIPO(prev, pct, ticker))}
            onBuybackIPO={(pct) => setState((prev) => buybackStudioShares(prev, pct))}
            onGoToStudio={() => setActiveTab('studio')}
          />
        )}

        {activeTab === 'ott' && (
          <OTTStreamingTab
            state={state}
            onLaunchOTT={(name, tag, price) => setState((prev) => launchOTTApp(prev, name, tag, price))}
            onSetOTTPrice={(price) => setState((prev) => setOTTMonthlyPrice(prev, price))}
            onUpgradeOTT={(kind) => setState((prev) => upgradeOTTInfrastructure(prev, kind))}
            onBidOTTRights={(bidId, amount) => setState((prev) => bidOnOTTRights(prev, bidId, amount))}
          />
        )}
      </main>

      {/* Footer with Auto-save indicator & JSON backup */}
      <footer className="mt-8 border-t border-[#22262E] bg-[#0F1115] py-4">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#8D95A5] sm:px-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#36B37E]" />
            <span>Auto-saved to localStorage</span>
            <span>·</span>
            <span className="font-mono text-[11px]">Bollywood Tycoon 2026</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded border border-[#282D36] bg-[#181B20] px-2.5 py-1 hover:border-[#D4A853]/50 hover:text-[#F2EFE9]"
            >
              <Download className="h-3 w-3" /> Export Save
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#282D36] bg-[#181B20] px-2.5 py-1 hover:border-[#D4A853]/50 hover:text-[#F2EFE9]">
              <Upload className="h-3 w-3" /> Import Save
              <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>
      </footer>

      {/* Movie Details Modal with Weekly Box Office SVG Chart */}
      {inspectedMovie && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setInspectMovieId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#282D36] bg-[#121417] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#22262E] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-semibold text-[#F2EFE9]">
                    {inspectedMovie.title}
                  </h3>
                  {inspectedMovie.verdict && (
                    <span className="rounded bg-[#D4A853]/15 px-2 py-0.5 font-mono text-xs text-[#D4A853]">
                      {inspectedMovie.verdict}
                    </span>
                  )}
                  {inspectedMovie.certification && (
                    <span className="rounded bg-[#1F232A] px-2 py-0.5 font-mono text-[11px] text-[#B8BEC9]">
                      {inspectedMovie.certification}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#8D95A5]">
                  {inspectedMovie.studioName} · {GENRES[inspectedMovie.genre].name} ·{' '}
                  {RELEASE_STRATEGIES[inspectedMovie.releaseStrategy].name}
                  {inspectedMovie.runtimeMins ? ` · ${inspectedMovie.runtimeMins}m` : ''}
                  {inspectedMovie.festiveLabel ? ` · ${inspectedMovie.festiveLabel}` : ''}
                </p>
              </div>
              <button
                onClick={() => setInspectMovieId(null)}
                className="rounded p-1 text-[#8D95A5] hover:bg-[#1F232A] hover:text-[#F2EFE9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-[#C7CCD6]">{inspectedMovie.logline}</p>

            <div className="mt-4 grid grid-cols-2 gap-3 font-mono sm:grid-cols-4">
              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
                <div className="text-[10px] text-[#8D95A5]">India Net</div>
                <div className="text-sm font-semibold">{formatMoney(inspectedMovie.domesticGross, mode)}</div>
              </div>
              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
                <div className="text-[10px] text-[#8D95A5]">Overseas</div>
                <div className="text-sm font-semibold">{formatMoney(inspectedMovie.overseasGross, mode)}</div>
              </div>
              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
                <div className="text-[10px] text-[#8D95A5]">Worldwide</div>
                <div className="text-sm font-semibold text-[#D4A853]">
                  {formatMoney(inspectedMovie.worldwideGross, mode)}
                </div>
              </div>
              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
                <div className="text-[10px] text-[#8D95A5]">Net Profit</div>
                <div
                  className={`text-sm font-semibold ${
                    inspectedMovie.netProfit >= 0 ? 'text-[#36B37E]' : 'text-[#DC5353]'
                  }`}
                >
                  {formatMoney(inspectedMovie.netProfit, mode)}
                </div>
              </div>
            </div>

            {/* Weekly Box Office Trajectory Chart */}
            {inspectedMovie.weeklyHistory.length > 0 && (() => {
              const pts = inspectedMovie.weeklyHistory;
              const maxVal = Math.max(1, ...pts.map((p) => p.worldwide));
              return (
                <div className="mt-4 rounded-lg border border-[#22262E] bg-[#0F1115] p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F2EFE9]">Weekly Box Office Run</span>
                    <div className="flex gap-3 text-[10px] text-[#8D95A5]">
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-sm bg-[#D4A853]" /> India Net
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="inline-block h-2 w-2 rounded-sm bg-[#36B37E]" /> Overseas
                      </span>
                    </div>
                  </div>
                  <svg viewBox="0 0 360 110" className="h-28 w-full">
                    {pts.map((pt, i) => {
                      const barW = Math.min(28, 300 / Math.max(1, pts.length) - 8);
                      const gap = (340 - barW * pts.length) / (pts.length + 1);
                      const x = 10 + gap * (i + 1) + barW * i;
                      const hDom = (pt.domestic / maxVal) * 76;
                      const hOv = (pt.overseas / maxVal) * 76;
                      return (
                        <g key={pt.week}>
                          <rect x={x} y={88 - hDom} width={barW} height={hDom} rx="2" fill="#D4A853" />
                          <rect x={x} y={88 - hDom - hOv} width={barW} height={hOv} rx="2" fill="#36B37E" />
                          <text
                            x={x + barW / 2}
                            y={104}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#8D95A5"
                            fontFamily="monospace"
                          >
                            W{pt.week}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              );
            })()}

            <div className="mt-4 grid gap-2 text-xs text-[#B8BEC9] sm:grid-cols-2">
              <div>Lead Cast: <strong className="text-[#F2EFE9]">{inspectedMovie.leadActorName}</strong></div>
              <div>Director: <strong className="text-[#F2EFE9]">{inspectedMovie.directorName}</strong></div>
              <div>Budget: <strong className="font-mono text-[#F2EFE9]">{formatMoney(inspectedMovie.budget, mode)}</strong></div>
              <div>Critics / Audience: <strong className="font-mono text-[#F2EFE9]">{inspectedMovie.criticScore} / {inspectedMovie.audienceScore}</strong></div>
              <div>Music &amp; Streaming: <strong className="font-mono text-[#36B37E]">{formatMoney(inspectedMovie.musicStreamingRevenue + inspectedMovie.ottDealRevenue, mode)}</strong></div>
              <div>Distribution: <strong className="text-[#F2EFE9]">{inspectedMovie.selfDistributed ? 'Self-Distributed (100% Net)' : `External (-${formatMoney(inspectedMovie.distributorFeePaid, mode)} fee)`}</strong></div>
            </div>

            {inspectedMovie.soundtrackPeak && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#22262E] bg-[#0F1115] px-3 py-2 text-xs text-[#D4A853]">
                <Music className="h-3.5 w-3.5 shrink-0" />
                <span>Soundtrack Chart Peak: <strong>{inspectedMovie.soundtrackPeak}</strong></span>
              </div>
            )}

            {inspectedMovie.awards.length > 0 && (
              <div className="mt-3 rounded-lg border border-[#D4A853]/30 bg-[#D4A853]/10 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#D4A853]">
                  <Award className="h-4 w-4" /> Awards Won
                </div>
                <div className="mt-1 text-[#F2EFE9]">{inspectedMovie.awards.join(' · ')}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Trade Wire News Modal */}
      {newsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setNewsOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-[#282D36] bg-[#121417]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#22262E] px-5 py-4">
              <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
                Industry News &amp; Box Office Wire
              </h3>
              <button
                onClick={() => setNewsOpen(false)}
                className="rounded p-1 text-[#8D95A5] hover:bg-[#1F232A] hover:text-[#F2EFE9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 overflow-y-auto p-5">
              {state.news.map((item) => (
                <div key={item.id} className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3.5">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono uppercase text-[#D4A853]">
                      {item.category}
                    </span>
                    <span className="font-mono text-[#8D95A5]">{item.dateLabel}</span>
                  </div>
                  <h4 className="mt-1.5 text-sm font-semibold text-[#F2EFE9]">{item.headline}</h4>
                  <p className="mt-1 text-xs text-[#8D95A5]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
