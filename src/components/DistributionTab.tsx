import React, { useState } from 'react';
import { Building, Gavel, Globe2, MonitorPlay, TrendingUp } from 'lucide-react';
import type { GameState, RegionId } from '../types';
import { GENRES } from '../data/industry';
import {
  formatMoney,
  getTotalImaxScreens,
  getTotalScreens,
  getWeekDateLabel,
} from '../engine/gameEngine';

interface DistributionTabProps {
  state: GameState;
  onExpandRegion: (regionId: RegionId, count: number) => void;
  onUpgradeImax: (regionId: RegionId, count: number) => void;
  onPlaceBid: (bidId: string, amount: number) => void;
}

export const DistributionTab: React.FC<DistributionTabProps> = ({
  state,
  onExpandRegion,
  onUpgradeImax,
  onPlaceBid,
}) => {
  const [marketFilter, setMarketFilter] = useState<'all' | 'India' | 'International'>('all');
  const regions = Object.values(state.cinemaRegions).filter(
    (r) => marketFilter === 'all' || r.market === marketFilter
  );
  const totalScreens = getTotalScreens(state);
  const totalImax = getTotalImaxScreens(state);
  const totalWeeklyRev = Object.values(state.cinemaRegions).reduce((s, r) => s + r.weeklyRevenue, 0);

  const openBids = state.distributionBids.filter((b) => b.status === 'open');
  const activeOrDoneBids = state.distributionBids.filter((b) => b.status !== 'open');

  return (
    <div className="space-y-6">
      {/* Empire Overview */}
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#8D95A5]">
            <Building className="h-3.5 w-3.5 text-[#D4A853]" /> Total Screens Owned
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F2EFE9]">
            {totalScreens.toLocaleString()}
          </div>
          <div className="mt-0.5 text-[11px] text-[#8D95A5]">
            Across 4 India &amp; 4 International territories
          </div>
        </div>
        <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#8D95A5]">
            <MonitorPlay className="h-3.5 w-3.5 text-[#D4A853]" /> IMAX &amp; Dolby PLF Screens
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F2EFE9]">
            {totalImax.toLocaleString()}
          </div>
          <div className="mt-0.5 text-[11px] text-[#8D95A5]">
            Higher ARPU surcharge on global tentpoles
          </div>
        </div>
        <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#8D95A5]">
            <TrendingUp className="h-3.5 w-3.5 text-[#36B37E]" /> Weekly Exhibition Margin
          </div>
          <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#36B37E]">
            {formatMoney(totalWeeklyRev, state.currencyMode ?? 'USD')}
          </div>
          <div className="mt-0.5 text-[11px] text-[#8D95A5]">
            Self-distributed films keep 100% net revenue
          </div>
        </div>
      </section>

      {/* Multiplex Chains */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F2EFE9]">
              Global Cinema Chains &amp; Multiplex Expansion
            </h2>
            <p className="text-xs text-[#8D95A5]">
              Expand screens across Mumbai, Delhi NCR, South India, Tier-2 hubs &amp; overseas markets.
            </p>
          </div>
          <div className="flex gap-1 rounded-lg border border-[#282D36] bg-[#0F1115] p-1">
            {(['all', 'India', 'International'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setMarketFilter(f)}
                className={`rounded px-2.5 py-1 text-xs font-medium ${
                  marketFilter === f
                    ? 'bg-[#D4A853] text-[#0B0C0E]'
                    : 'text-[#8D95A5] hover:text-[#F2EFE9]'
                }`}
              >
                {f === 'all' ? 'All Markets' : f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {regions.map((r) => {
            const sharePct = Math.min(100, (r.screensOwned / r.maxScreens) * 100);
            const canAdd10 = r.screensOwned + 10 <= r.maxScreens && state.balance >= r.costPerScreen * 10;
            const canAdd50 = r.screensOwned + 50 <= r.maxScreens && state.balance >= r.costPerScreen * 50;
            const canImax = r.imaxScreens < r.screensOwned && state.balance >= r.imaxUpgradeCost;
            return (
              <div
                key={r.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Globe2 className="h-3.5 w-3.5 text-[#D4A853]" />
                        <h3 className="text-sm font-semibold text-[#F2EFE9]">{r.name}</h3>
                        <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono text-[10px] text-[#8D95A5]">
                          {r.market}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#8D95A5]">{r.hubCities}</p>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <div className="font-semibold text-[#36B37E]">{formatMoney(r.weeklyRevenue, state.currencyMode ?? 'USD')}/wk</div>
                      <div className="text-[10px] text-[#8D95A5]">Avg ${r.avgTicketPrice.toFixed(1)} tkt</div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between font-mono text-xs">
                    <span className="text-[#F2EFE9]">
                      {r.screensOwned} / {r.maxScreens} screens{' '}
                      <span className="text-[#D4A853]">({r.imaxScreens} IMAX)</span>
                    </span>
                    <span className="text-[#8D95A5]">{sharePct.toFixed(1)}% share</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#1F232A]">
                    <div className="h-full bg-[#D4A853]" style={{ width: `${sharePct}%` }} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    disabled={!canAdd10}
                    onClick={() => onExpandRegion(r.id, 10)}
                    className="rounded border border-[#282D36] bg-[#181B20] px-2.5 py-1 font-mono text-[11px] text-[#F2EFE9] hover:border-[#D4A853] hover:text-[#D4A853] disabled:opacity-35"
                  >
                    +10 · {formatMoney(r.costPerScreen * 10, state.currencyMode ?? 'USD')}
                  </button>
                  <button
                    disabled={!canAdd50}
                    onClick={() => onExpandRegion(r.id, 50)}
                    className="rounded bg-[#D4A853] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-35"
                  >
                    +50 · {formatMoney(r.costPerScreen * 50, state.currencyMode ?? 'USD')}
                  </button>
                  <button
                    disabled={!canImax}
                    onClick={() => onUpgradeImax(r.id, 1)}
                    className="ml-auto rounded border border-[#D4A853]/40 bg-[#D4A853]/10 px-2.5 py-1 font-mono text-[11px] text-[#D4A853] hover:bg-[#D4A853] hover:text-[#0B0C0E] disabled:opacity-35"
                  >
                    +1 IMAX · {formatMoney(r.imaxUpgradeCost, state.currencyMode ?? 'USD')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Distribution Rights Bidding Market */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Gavel className="h-5 w-5 text-[#D4A853]" />
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
              Rival Film Distribution Rights Auction
            </h3>
            <p className="text-xs text-[#8D95A5]">
              Bid to distribute upcoming Bollywood &amp; Hollywood tentpoles and collect 14%–23% global distribution fees.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {openBids.map((b) => {
            const aggBid = Math.round(b.minimumGuarantee * 1.25);
            return (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-semibold text-[#F2EFE9]">{b.title}</h4>
                      <p className="text-xs text-[#8D95A5]">
                        {b.studioName} ({b.origin}) · {GENRES[b.genre].name}
                      </p>
                    </div>
                    <span className="rounded bg-[#D4A853]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#D4A853]">
                      {b.feePercent}% Fee
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 rounded bg-[#121417] p-2 font-mono text-[11px]">
                    <div>
                      <span className="block text-[10px] text-[#8D95A5]">Est. Gross</span>
                      <span className="text-[#F2EFE9]">{formatMoney(b.projectedWorldwide, state.currencyMode ?? 'USD')}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#8D95A5]">Min Guarantee</span>
                      <span className="text-[#F2EFE9]">{formatMoney(b.minimumGuarantee, state.currencyMode ?? 'USD')}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#8D95A5]">Release</span>
                      <span className="text-[#D4A853]">{getWeekDateLabel(b.releaseWeek)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={state.balance < b.minimumGuarantee}
                    onClick={() => onPlaceBid(b.id, b.minimumGuarantee)}
                    className="flex-1 rounded border border-[#282D36] bg-[#181B20] py-1.5 font-mono text-[11px] text-[#F2EFE9] hover:border-[#D4A853]"
                  >
                    Bid MG · {formatMoney(b.minimumGuarantee, state.currencyMode ?? 'USD')}
                  </button>
                  <button
                    disabled={state.balance < aggBid}
                    onClick={() => onPlaceBid(b.id, aggBid)}
                    className="flex-1 rounded bg-[#D4A853] py-1.5 font-mono text-[11px] font-semibold text-[#0B0C0E] hover:bg-[#E3BE73]"
                  >
                    Strong Bid · {formatMoney(aggBid, state.currencyMode ?? 'USD')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {activeOrDoneBids.length > 0 && (
          <div className="mt-5 border-t border-[#22262E] pt-4">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8D95A5]">
              Distribution Deals Ledger
            </h4>
            <div className="space-y-1.5">
              {activeOrDoneBids.slice(0, 8).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded bg-[#0F1115] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#F2EFE9]">{b.title}</span>
                    <span className="ml-2 text-[#8D95A5]">({b.studioName})</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    {b.status === 'won' && (
                      <span className="text-[#D4A853]">Won · Releases {getWeekDateLabel(b.releaseWeek)}</span>
                    )}
                    {b.status === 'lost' && <span className="text-[#DC5353]">Outbid</span>}
                    {b.status === 'released' && (
                      <span className="text-[#36B37E]">
                        Earned {formatMoney(b.commissionEarned ?? 0, state.currencyMode ?? 'USD')} on {formatMoney(b.actualWorldwide ?? 0, state.currencyMode ?? 'USD')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
