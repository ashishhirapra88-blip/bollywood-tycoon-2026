import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Crown,
  Landmark,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import type { GameState } from '../types';
import { formatMoney, getMonogram } from '../engine/gameEngine';
import {
  calculateWealthBreakdown,
  getPlayerWealthRank,
  getStudioBaseValuation,
  IPO_BASE_SHARES,
} from '../engine/expansionEngine';

interface StockMarketTabProps {
  state: GameState;
  onBuyStock: (stockId: string, shares: number) => void;
  onSellStock: (stockId: string, shares: number) => void;
  onLaunchIPO: (sellPct: number, ticker?: string) => void;
  onBuybackIPO: (pct: number) => void;
  onGoToStudio: () => void;
}

const Sparkline: React.FC<{ data: number[]; positive: boolean }> = ({ data, positive }) => {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = Math.max(0.01, max - min);
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 26 - ((v - min) / range) * 22;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg viewBox="0 0 100 30" className="h-7 w-24 shrink-0">
      <polyline
        fill="none"
        stroke={positive ? '#36B37E' : '#DC5353'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
};

export const StockMarketTab: React.FC<StockMarketTabProps> = ({
  state,
  onBuyStock,
  onSellStock,
  onLaunchIPO,
  onBuybackIPO,
  onGoToStudio,
}) => {
  const mode = state.currencyMode ?? 'USD';
  const [subTab, setSubTab] = useState<'market' | 'wealth'>('market');
  const [ipoPct, setIpoPct] = useState(25);
  const [ipoTicker, setIpoTicker] = useState(`${getMonogram(state.studio.name)}FS`);
  const [wealthFilter, setWealthFilter] = useState<'all' | 'Indian Billionaire' | 'Bollywood Boss' | 'Global Mogul'>('all');

  const sm = state.stockMarket!;
  const ipo = sm.studioIpo;
  const wealth = useMemo(() => calculateWealthBreakdown(state), [state]);
  const playerRank = useMemo(() => getPlayerWealthRank(state), [state]);
  const studioEstVal = useMemo(() => getStudioBaseValuation(state), [state]);
  const ipoEstPrice = studioEstVal / IPO_BASE_SHARES;
  const ipoEstCash = Math.round(IPO_BASE_SHARES * (ipoPct / 100) * ipoEstPrice * 0.96);

  const leaderboard = useMemo(() => {
    const playerEntry = {
      id: 'player',
      name: `${state.character.name} (You)`,
      title: state.studio.owned ? `Founder & CEO, ${state.studio.name}` : 'Film Industry Mogul',
      category: 'Global Mogul' as const,
      netWorth: wealth.total,
      isPlayer: true,
    };
    const rivals = (state.billionaires ?? []).map((b) => ({ ...b, isPlayer: false }));
    return [playerEntry, ...rivals].sort((a, b) => b.netWorth - a.netWorth);
  }, [state, wealth.total]);

  const filteredBoard = leaderboard.filter(
    (entry) => entry.isPlayer || wealthFilter === 'all' || entry.category === wealthFilter
  );

  return (
    <div className="space-y-6">
      {/* Real-Time Total Net Worth Formula Header */}
      <section className="rounded-xl border border-[#D4A853]/35 bg-[#121417] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#D4A853]">
              <Crown className="h-3.5 w-3.5" /> Global Wealth Rank #{playerRank}
            </div>
            <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#F2EFE9]">
              {formatMoney(wealth.total, mode)}
            </div>
            <p className="mt-1 text-xs text-[#8D95A5]">
              Live Total Net Worth = Cash + Studio Shares + Rival Stocks + Cinema Chain Valuation
            </p>
          </div>

          <div className="flex gap-1.5 rounded-lg border border-[#282D36] bg-[#0F1115] p-1">
            <button
              onClick={() => setSubTab('market')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                subTab === 'market' ? 'bg-[#D4A853] text-[#0B0C0E]' : 'text-[#8D95A5] hover:text-[#F2EFE9]'
              }`}
            >
              Stock Market &amp; IPO
            </button>
            <button
              onClick={() => setSubTab('wealth')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                subTab === 'wealth' ? 'bg-[#D4A853] text-[#0B0C0E]' : 'text-[#8D95A5] hover:text-[#F2EFE9]'
              }`}
            >
              Billionaire Ranking
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono text-xs">
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="text-[10px] uppercase text-[#8D95A5]">Cash Balance</div>
            <div className="mt-0.5 font-semibold text-[#36B37E]">{formatMoney(wealth.cash, mode)}</div>
          </div>
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="text-[10px] uppercase text-[#8D95A5]">Studio Equity</div>
            <div className="mt-0.5 font-semibold text-[#D4A853]">
              {formatMoney(wealth.studioEquity, mode)}
            </div>
          </div>
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="text-[10px] uppercase text-[#8D95A5]">Rival Stocks</div>
            <div className="mt-0.5 font-semibold text-[#F2EFE9]">
              {formatMoney(wealth.rivalStocks, mode)}
            </div>
          </div>
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="text-[10px] uppercase text-[#8D95A5]">Cinema Valuation</div>
            <div className="mt-0.5 font-semibold text-[#F2EFE9]">
              {formatMoney(wealth.cinemaValuation, mode)}
            </div>
          </div>
        </div>
      </section>

      {subTab === 'market' ? (
        <>
          {/* Take Your Studio Public (IPO) Desk */}
          <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Landmark className="h-5 w-5 text-[#D4A853]" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#F2EFE9]">
                    {ipo.isPublic
                      ? `${state.studio.name} (${ipo.ticker}) — Publicly Listed`
                      : 'Take Your Studio Public (IPO)'}
                  </h2>
                  <p className="text-xs text-[#8D95A5]">
                    {ipo.isPublic
                      ? ipo.lastMoveReason
                      : 'Sell 10%–49% of studio shares publicly for instant cash while keeping majority control.'}
                  </p>
                </div>
              </div>
              {ipo.isPublic && (
                <span className="rounded bg-[#36B37E]/15 px-2.5 py-1 font-mono text-xs font-semibold text-[#36B37E]">
                  Market Cap {formatMoney(ipo.marketCap, mode)}
                </span>
              )}
            </div>

            {!state.studio.owned ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-[#282D36] bg-[#0F1115] p-4 text-sm text-[#8D95A5]">
                <span>Found or acquire your studio first before ringing the IPO bell.</span>
                <button
                  onClick={onGoToStudio}
                  className="rounded-md bg-[#D4A853] px-3.5 py-2 text-xs font-semibold text-[#0B0C0E] hover:bg-[#E3BE73]"
                >
                  Go to My Studio
                </button>
              </div>
            ) : !ipo.isPublic ? (
              <div className="grid gap-4 md:grid-cols-[1.5fr_1fr]">
                <div className="space-y-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-[#8D95A5]">Stock Ticker</label>
                      <input
                        value={ipoTicker}
                        onChange={(e) => setIpoTicker(e.target.value.toUpperCase().slice(0, 5))}
                        className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 font-mono text-sm uppercase text-[#F2EFE9]"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-[#8D95A5]">Public Float Sold</span>
                        <span className="font-mono font-semibold text-[#D4A853]">
                          {ipoPct}% (Keep {100 - ipoPct}%)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={49}
                        step={1}
                        value={ipoPct}
                        onChange={(e) => setIpoPct(Number(e.target.value))}
                        className="mt-2 w-full accent-[#D4A853]"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[10, 20, 30, 40, 49].map((p) => (
                      <button
                        key={p}
                        onClick={() => setIpoPct(p)}
                        className={`rounded border px-2 py-1 font-mono text-[11px] ${
                          ipoPct === p
                            ? 'border-[#D4A853] bg-[#D4A853]/15 text-[#D4A853]'
                            : 'border-[#282D36] bg-[#181B20] text-[#B8BEC9]'
                        }`}
                      >
                        {p}% Float
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4 font-mono text-xs">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[#8D95A5]">
                      <span>Est. Valuation</span>
                      <span className="text-[#F2EFE9]">{formatMoney(studioEstVal, mode)}</span>
                    </div>
                    <div className="flex justify-between text-[#8D95A5]">
                      <span>IPO Share Price</span>
                      <span className="text-[#F2EFE9]">${ipoEstPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#282D36] pt-2 text-sm font-semibold">
                      <span className="text-[#F2EFE9]">Instant Cash Raised</span>
                      <span className="text-[#36B37E]">{formatMoney(ipoEstCash, mode)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onLaunchIPO(ipoPct, ipoTicker)}
                    className="w-full rounded-lg bg-[#D4A853] py-2.5 font-sans text-xs font-semibold text-[#0B0C0E] hover:bg-[#E3BE73]"
                  >
                    Launch {ipoTicker || 'BTFS'} IPO
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const diffPct = ipo.prevSharePrice
                  ? ((ipo.sharePrice - ipo.prevSharePrice) / ipo.prevSharePrice) * 100
                  : 0;
                const up = diffPct >= 0;
                const buybackCost = Math.round(ipo.totalShares * 0.05 * ipo.sharePrice);
                return (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#22262E] bg-[#0F1115] p-4">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="font-mono text-2xl font-semibold text-[#F2EFE9]">
                          ${ipo.sharePrice.toFixed(2)}
                        </div>
                        <div
                          className={`inline-flex items-center gap-0.5 font-mono text-xs ${
                            up ? 'text-[#36B37E]' : 'text-[#DC5353]'
                          }`}
                        >
                          {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                          {up ? '+' : ''}
                          {diffPct.toFixed(2)}% wk
                        </div>
                      </div>
                      <Sparkline data={ipo.priceHistory} positive={up} />
                    </div>

                    <div className="grid grid-cols-3 gap-4 font-mono text-xs">
                      <div>
                        <div className="text-[10px] text-[#8D95A5]">Your Stake</div>
                        <div className="font-semibold text-[#D4A853]">
                          {((ipo.playerOwnedShares / ipo.totalShares) * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#8D95A5]">Public Float</div>
                        <div className="font-semibold text-[#F2EFE9]">{ipo.publicFloatPct.toFixed(1)}%</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#8D95A5]">Raised</div>
                        <div className="font-semibold text-[#36B37E]">
                          {formatMoney(ipo.cashRaised, mode)}
                        </div>
                      </div>
                    </div>

                    {ipo.publicFloatPct > 0 && (
                      <button
                        disabled={state.balance < buybackCost}
                        onClick={() => onBuybackIPO(5)}
                        className="rounded-md border border-[#D4A853]/50 bg-[#D4A853]/10 px-3 py-2 font-mono text-xs font-semibold text-[#D4A853] hover:bg-[#D4A853] hover:text-[#0B0C0E] disabled:opacity-40"
                      >
                        Buyback 5% · {formatMoney(buybackCost, mode)}
                      </button>
                    )}
                  </div>
                );
              })()
            )}
          </section>

          {/* Rival Bollywood, Hollywood & Streaming Stocks */}
          <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#D4A853]" />
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
                    Entertainment Stock Exchange
                  </h3>
                  <p className="text-xs text-[#8D95A5]">
                    Prices react weekly to actual box office hits &amp; flops. Dividends pay every quarter.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 font-mono text-xs text-[#8D95A5]">
                <span>
                  Realized P&amp;L:{' '}
                  <strong className={sm.realizedProfit >= 0 ? 'text-[#36B37E]' : 'text-[#DC5353]'}>
                    {formatMoney(sm.realizedProfit, mode)}
                  </strong>
                </span>
                <span>
                  Dividends: <strong className="text-[#36B37E]">{formatMoney(sm.dividendsEarned, mode)}</strong>
                </span>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {sm.listings.map((stk) => {
                const diffPct = stk.prevPrice ? ((stk.price - stk.prevPrice) / stk.prevPrice) * 100 : 0;
                const up = diffPct >= 0;
                const holdingVal = stk.ownedShares * stk.price;
                const unreal = stk.ownedShares > 0 ? (stk.price - stk.avgCost) * stk.ownedShares : 0;
                const maxBuy = Math.floor(state.balance / stk.price);
                return (
                  <div
                    key={stk.id}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-[#22262E] bg-[#0F1115] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#D4A853]">
                            {stk.ticker}
                          </span>
                          <h4 className="truncate text-sm font-semibold text-[#F2EFE9]">{stk.name}</h4>
                          <span className="hidden rounded bg-[#181B20] px-1.5 py-0.5 text-[10px] text-[#8D95A5] sm:inline">
                            {stk.category}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#8D95A5]">{stk.lastMoveReason}</p>
                      </div>
                      <Sparkline data={stk.priceHistory} positive={up} />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-semibold text-[#F2EFE9]">
                          ${stk.price.toFixed(2)}
                        </span>
                        <span className={up ? 'text-[#36B37E]' : 'text-[#DC5353]'}>
                          {up ? '+' : ''}
                          {diffPct.toFixed(2)}%
                        </span>
                        <span className="text-[10px] text-[#8D95A5]">
                          MCap {formatMoney(stk.price * stk.totalShares, mode)}
                        </span>
                      </div>
                      {stk.ownedShares > 0 && (
                        <div className="text-right text-[11px]">
                          <span className="text-[#F2EFE9]">
                            {stk.ownedShares.toLocaleString()} sh ({formatMoney(holdingVal, mode)})
                          </span>{' '}
                          <span className={unreal >= 0 ? 'text-[#36B37E]' : 'text-[#DC5353]'}>
                            {unreal >= 0 ? '+' : ''}
                            {formatMoney(unreal, mode)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 font-mono text-[11px]">
                      {[10_000, 100_000, 1_000_000].map((qty) => (
                        <button
                          key={qty}
                          disabled={maxBuy < qty}
                          onClick={() => onBuyStock(stk.id, qty)}
                          className="rounded border border-[#282D36] bg-[#181B20] px-2 py-1 text-[#F2EFE9] hover:border-[#36B37E] hover:text-[#36B37E] disabled:opacity-30"
                        >
                          +{qty >= 1_000_000 ? `${qty / 1_000_000}M` : `${qty / 1000}K`}
                        </button>
                      ))}
                      <button
                        disabled={maxBuy <= 0}
                        onClick={() => onBuyStock(stk.id, Math.min(maxBuy, Math.floor(2_000_000_000 / stk.price)))}
                        className="rounded bg-[#36B37E]/20 px-2.5 py-1 font-semibold text-[#36B37E] hover:bg-[#36B37E] hover:text-[#0B0C0E] disabled:opacity-30"
                      >
                        Buy {formatMoney(Math.min(state.balance, 2_000_000_000), mode)}
                      </button>
                      {stk.ownedShares > 0 && (
                        <>
                          <button
                            onClick={() => onSellStock(stk.id, Math.ceil(stk.ownedShares / 2))}
                            className="ml-auto rounded border border-[#DC5353]/40 bg-[#DC5353]/10 px-2 py-1 text-[#DC5353] hover:bg-[#DC5353] hover:text-[#F2EFE9]"
                          >
                            Sell 50%
                          </button>
                          <button
                            onClick={() => onSellStock(stk.id, stk.ownedShares)}
                            className="rounded border border-[#DC5353]/40 bg-[#DC5353]/10 px-2 py-1 text-[#DC5353] hover:bg-[#DC5353] hover:text-[#F2EFE9]"
                          >
                            All
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        /* Real-Time Wealth & Billionaire Ranking Leaderboard */
        <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#D4A853]" />
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F2EFE9]">
                  Global Billionaire &amp; Media Mogul Ranking
                </h2>
                <p className="text-xs text-[#8D95A5]">
                  Live weekly ranking against Indian billionaires, Bollywood bosses &amp; global media titans.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 rounded-lg border border-[#282D36] bg-[#0F1115] p-1 text-xs">
              {(['all', 'Indian Billionaire', 'Bollywood Boss', 'Global Mogul'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setWealthFilter(f)}
                  className={`rounded px-2.5 py-1 font-medium ${
                    wealthFilter === f ? 'bg-[#D4A853] text-[#0B0C0E]' : 'text-[#8D95A5] hover:text-[#F2EFE9]'
                  }`}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredBoard.map((entry) => {
              const rank = leaderboard.findIndex((e) => e.id === entry.id) + 1;
              const maxWorth = leaderboard[0]?.netWorth || 1;
              const barPct = Math.max(2, (entry.netWorth / maxWorth) * 100);
              return (
                <div
                  key={entry.id}
                  className={`rounded-lg border p-3.5 ${
                    entry.isPlayer
                      ? 'border-[#D4A853]/70 bg-[#D4A853]/10'
                      : 'border-[#22262E] bg-[#0F1115]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 shrink-0 font-mono text-sm font-semibold ${
                          rank <= 3 ? 'text-[#D4A853]' : 'text-[#8D95A5]'
                        }`}
                      >
                        #{rank}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[#F2EFE9]">
                            {entry.name}
                          </span>
                          {entry.isPlayer && (
                            <span className="rounded bg-[#D4A853] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0B0C0E]">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#8D95A5]">
                          <Building2 className="h-3 w-3 shrink-0" />
                          <span className="truncate">{entry.title}</span>
                          <span>·</span>
                          <span>{entry.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="font-mono text-sm font-semibold tabular-nums text-[#D4A853]">
                      {formatMoney(entry.netWorth, mode)}
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1F232A]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${barPct}%`,
                        backgroundColor: entry.isPlayer ? '#D4A853' : '#36B37E',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
