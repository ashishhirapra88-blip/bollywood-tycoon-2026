import React, { useState } from 'react';
import {
  Check,
  Film,
  Gavel,
  Server,
  Smartphone,
  Tv,
  Users,
  Zap,
} from 'lucide-react';
import type { GameState } from '../types';
import { GENRES } from '../data/industry';
import { formatCount, formatMoney } from '../engine/gameEngine';
import {
  getOTTServerCapacity,
  getOTTUpgradeCost,
  OTT_LAUNCH_COST,
} from '../engine/expansionEngine';

interface OTTStreamingTabProps {
  state: GameState;
  onLaunchOTT: (name: string, tagline: string, monthlyPrice: number) => void;
  onSetOTTPrice: (price: number) => void;
  onUpgradeOTT: (kind: 'server' | 'ui') => void;
  onBidOTTRights: (bidId: string, amount: number) => void;
}

export const OTTStreamingTab: React.FC<OTTStreamingTabProps> = ({
  state,
  onLaunchOTT,
  onSetOTTPrice,
  onUpgradeOTT,
  onBidOTTRights,
}) => {
  const mode = state.currencyMode ?? 'USD';
  const ott = state.ott!;
  const [appName, setAppName] = useState(ott.name || 'Marquee+');
  const [tagline, setTagline] = useState(ott.tagline || 'Bollywood Blockbusters & Global Originals');
  const [launchPrice, setLaunchPrice] = useState(6.99);
  const [subView, setSubView] = useState<'overview' | 'marketplace' | 'wars'>('overview');

  if (!ott.launched) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#D4A853]/40 bg-[#121417] p-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4A853]/40 bg-[#181B20] text-[#D4A853]">
              <Tv className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F2EFE9]">
                Launch Your Own OTT Streaming Platform
              </h2>
              <p className="text-xs text-[#8D95A5]">
                Compete head-to-head against Netflix, Amazon Prime Video, JioHotstar, SonyLIV &amp; ZEE5.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[#8D95A5]">Streaming App Name</label>
                <input
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="e.g., Marquee+, BharatStream, CineVerse"
                  className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#8D95A5]">Tagline</label>
                <input
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                />
              </div>
              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8D95A5]">Monthly Subscription Price</span>
                  <span className="font-mono font-semibold text-[#D4A853]">${launchPrice.toFixed(2)} / mo</span>
                </div>
                <input
                  type="range"
                  min={2.99}
                  max={19.99}
                  step={0.5}
                  value={launchPrice}
                  onChange={(e) => setLaunchPrice(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D4A853]"
                />
                <p className="mt-1 text-[11px] text-[#8D95A5]">
                  Lower pricing accelerates subscriber sign-ups; higher pricing maximizes MRR.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#22262E] bg-[#0F1115] p-5">
              <div className="space-y-2 text-xs text-[#B8BEC9]">
                <div className="font-semibold uppercase tracking-wider text-[#D4A853]">Launch Package</div>
                <p>• Automatically streams all your completed studio movies as exclusive Originals.</p>
                <p>• Starts with 1.8M+ baseline subscribers + 12% of your Social Media followers.</p>
                <p>• Unlocks the live Streaming Rights Marketplace to outbid Netflix &amp; Prime Video.</p>
                <div className="border-t border-[#282D36] pt-3 font-mono text-sm font-semibold text-[#F2EFE9]">
                  Launch Cost: <span className="text-[#D4A853]">{formatMoney(OTT_LAUNCH_COST, mode)}</span>
                </div>
              </div>
              <button
                disabled={state.balance < OTT_LAUNCH_COST}
                onClick={() => onLaunchOTT(appName, tagline, launchPrice)}
                className="w-full rounded-lg bg-[#D4A853] py-3 text-sm font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-40"
              >
                Launch "{appName || 'Marquee+'}" · {formatMoney(OTT_LAUNCH_COST, mode)}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const capacity = getOTTServerCapacity(ott.serverLevel);
  const utilPct = Math.min(100, (ott.subscribers / Math.max(1, capacity)) * 100);
  const overCap = ott.subscribers > capacity;
  const serverCost = getOTTUpgradeCost(ott.serverLevel);
  const uiCost = getOTTUpgradeCost(ott.uiLevel);
  const openBids = ott.rightsBids.filter((b) => b.status === 'open');
  const pastBids = ott.rightsBids.filter((b) => b.status !== 'open');

  const allPlatforms = [
    {
      id: 'player',
      name: `${ott.name} (You)`,
      subscribers: ott.subscribers,
      monthlyPrice: ott.monthlyPrice,
      contentScore: ott.contentScore,
      mrr: ott.mrr,
      origin: 'Global',
      isPlayer: true,
    },
    ...ott.rivals.map((r) => ({ ...r, isPlayer: false })),
  ].sort((a, b) => b.subscribers - a.subscribers);
  const totalMarketSubs = allPlatforms.reduce((s, p) => s + p.subscribers, 0);

  return (
    <div className="space-y-6">
      {/* KPI Header */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4A853]/40 bg-[#181B20] text-[#D4A853]">
              <Tv className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[#F2EFE9]">{ott.name}</h2>
              <p className="text-xs text-[#8D95A5]">{ott.tagline}</p>
            </div>
          </div>

          <div className="flex gap-1 rounded-lg border border-[#282D36] bg-[#0F1115] p-1 text-xs">
            {(
              [
                ['overview', 'My App'],
                ['marketplace', 'Rights Market'],
                ['wars', 'OTT Wars'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setSubView(id)}
                className={`rounded-md px-3 py-1.5 font-semibold ${
                  subView === id ? 'bg-[#D4A853] text-[#0B0C0E]' : 'text-[#8D95A5] hover:text-[#F2EFE9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono">
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="flex items-center gap-1 text-[10px] uppercase text-[#8D95A5]">
              <Users className="h-3 w-3 text-[#D4A853]" /> Subscribers
            </div>
            <div className="mt-1 text-lg font-semibold text-[#F2EFE9]">
              {formatCount(ott.subscribers)}
            </div>
            <div className="text-[10px] text-[#36B37E]">
              {ott.subscribers >= ott.prevSubscribers ? '+' : ''}
              {formatCount(ott.subscribers - ott.prevSubscribers)} / wk
            </div>
          </div>
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="flex items-center gap-1 text-[10px] uppercase text-[#8D95A5]">
              <Zap className="h-3 w-3 text-[#36B37E]" /> Monthly MRR
            </div>
            <div className="mt-1 text-lg font-semibold text-[#36B37E]">{formatMoney(ott.mrr, mode)}</div>
            <div className="text-[10px] text-[#8D95A5]">
              {formatMoney(Math.round(ott.mrr / 4), mode)} / wk cash
            </div>
          </div>
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="text-[10px] uppercase text-[#8D95A5]">Content Score</div>
            <div className="mt-1 text-lg font-semibold text-[#D4A853]">{ott.contentScore}/100</div>
            <div className="text-[10px] text-[#8D95A5]">{ott.library.length} titles streaming</div>
          </div>
          <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
            <div className="text-[10px] uppercase text-[#8D95A5]">Monthly Churn</div>
            <div
              className={`mt-1 text-lg font-semibold ${
                ott.churnRate > 7 ? 'text-[#DC5353]' : 'text-[#F2EFE9]'
              }`}
            >
              {ott.churnRate}%
            </div>
            <div className="text-[10px] text-[#8D95A5]">Price ${ott.monthlyPrice.toFixed(2)}/mo</div>
          </div>
        </div>
      </section>

      {subView === 'overview' && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {/* Pricing Slider */}
            <div className="rounded-xl border border-[#282D36] bg-[#121417] p-4">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#F2EFE9]">Subscription Price</span>
                <span className="font-mono font-semibold text-[#D4A853]">
                  ${ott.monthlyPrice.toFixed(2)}/mo
                </span>
              </div>
              <input
                type="range"
                min={2.99}
                max={19.99}
                step={0.5}
                value={ott.monthlyPrice}
                onChange={(e) => onSetOTTPrice(Number(e.target.value))}
                className="mt-3 w-full accent-[#D4A853]"
              />
              <p className="mt-2 text-[11px] text-[#8D95A5]">
                Lifetime OTT Revenue:{' '}
                <strong className="font-mono text-[#36B37E]">{formatMoney(ott.lifetimeRevenue, mode)}</strong>
              </p>
            </div>

            {/* Server Capacity */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#282D36] bg-[#121417] p-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[#F2EFE9]">
                    <Server className="h-3.5 w-3.5 text-[#D4A853]" /> Server Capacity
                  </span>
                  <span className="font-mono text-[#D4A853]">Lv {ott.serverLevel}/10</span>
                </div>
                <div className="mt-2 flex justify-between font-mono text-[11px] text-[#8D95A5]">
                  <span>{formatCount(ott.subscribers)} active</span>
                  <span>Cap {formatCount(capacity)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#1F232A]">
                  <div
                    className={`h-full ${overCap ? 'bg-[#DC5353]' : utilPct > 80 ? 'bg-[#E09F3E]' : 'bg-[#36B37E]'}`}
                    style={{ width: `${utilPct}%` }}
                  />
                </div>
              </div>
              {ott.serverLevel >= 10 ? (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#36B37E]">
                  <Check className="h-3.5 w-3.5" /> MAX CAPACITY
                </span>
              ) : (
                <button
                  disabled={state.balance < serverCost}
                  onClick={() => onUpgradeOTT('server')}
                  className="w-full rounded-md bg-[#D4A853] py-1.5 font-mono text-xs font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-40"
                >
                  Upgrade · {formatMoney(serverCost, mode)}
                </button>
              )}
            </div>

            {/* App UI & Recommendation Algorithm */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#282D36] bg-[#121417] p-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[#F2EFE9]">
                    <Smartphone className="h-3.5 w-3.5 text-[#D4A853]" /> App UI &amp; AI Feed
                  </span>
                  <span className="font-mono text-[#D4A853]">Lv {ott.uiLevel}/10</span>
                </div>
                <p className="mt-2 text-[11px] text-[#8D95A5]">
                  Cuts monthly churn, improves discovery &amp; boosts content score automatically.
                </p>
                <div className="mt-2 flex gap-1">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-sm ${i < ott.uiLevel ? 'bg-[#D4A853]' : 'bg-[#1F232A]'}`}
                    />
                  ))}
                </div>
              </div>
              {ott.uiLevel >= 10 ? (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#36B37E]">
                  <Check className="h-3.5 w-3.5" /> MAX UI LEVEL
                </span>
              ) : (
                <button
                  disabled={state.balance < uiCost}
                  onClick={() => onUpgradeOTT('ui')}
                  className="w-full rounded-md bg-[#D4A853] py-1.5 font-mono text-xs font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-40"
                >
                  Upgrade · {formatMoney(uiCost, mode)}
                </button>
              )}
            </div>
          </div>

          {/* Subscriber Growth Sparkline + Library */}
          <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Film className="h-4 w-4 text-[#D4A853]" />
              <h3 className="font-display text-base font-semibold text-[#F2EFE9]">
                Streaming Catalog ({ott.library.length} Titles)
              </h3>
            </div>
            {ott.library.length === 0 ? (
              <p className="text-xs text-[#8D95A5]">
                No titles yet. Bid for Bollywood &amp; Hollywood movies in the Rights Market or release your own films!
              </p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {ott.library.slice(0, 12).map((item) => (
                  <div key={item.id} className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-[#F2EFE9]">{item.title}</span>
                      <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono text-[10px] text-[#D4A853]">
                        {item.origin}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between font-mono text-[11px] text-[#8D95A5]">
                      <span>{GENRES[item.genre].name} · Q{item.qualityScore}</span>
                      <span className="text-[#36B37E]">{item.streamsMillions}M streams</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {subView === 'marketplace' && (
        <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
          <div className="mb-4 flex items-center gap-2">
            <Gavel className="h-5 w-5 text-[#D4A853]" />
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
                Streaming Rights Marketplace
              </h3>
              <p className="text-xs text-[#8D95A5]">
                Bid directly against Netflix, Prime Video, JioHotstar, SonyLIV &amp; ZEE5 for post-theatrical movie rights.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {openBids.map((b) => {
              const strongBid = Math.round(b.rivalBidAmount * 1.18);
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
                          {b.studioName} ({b.origin}) · {GENRES[b.genre].name} · Critic {b.qualityScore}
                        </p>
                      </div>
                      <span className="rounded bg-[#36B37E]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#36B37E]">
                        +{formatCount(b.estSubscriberGain)} subs
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-2 rounded bg-[#121417] p-2.5 font-mono text-[11px]">
                      <div>
                        <span className="block text-[10px] text-[#8D95A5]">Asking Price</span>
                        <span>{formatMoney(b.askingPrice, mode)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-[#8D95A5]">Competing: {b.rivalBidder}</span>
                        <span className="text-[#E09F3E]">{formatMoney(b.rivalBidAmount, mode)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      disabled={state.balance < b.askingPrice}
                      onClick={() => onBidOTTRights(b.id, b.askingPrice)}
                      className="flex-1 rounded border border-[#282D36] bg-[#181B20] py-1.5 font-mono text-[11px] text-[#F2EFE9] hover:border-[#D4A853] disabled:opacity-40"
                    >
                      Ask · {formatMoney(b.askingPrice, mode)}
                    </button>
                    <button
                      disabled={state.balance < strongBid}
                      onClick={() => onBidOTTRights(b.id, strongBid)}
                      className="flex-1 rounded bg-[#D4A853] py-1.5 font-mono text-[11px] font-semibold text-[#0B0C0E] hover:bg-[#E3BE73] disabled:opacity-40"
                    >
                      Lock Deal · {formatMoney(strongBid, mode)}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {pastBids.length > 0 && (
            <div className="mt-4 space-y-1.5 border-t border-[#22262E] pt-3">
              {pastBids.slice(0, 6).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap justify-between gap-2 rounded bg-[#0F1115] px-3 py-2 text-xs"
                >
                  <span>
                    <strong>{b.title}</strong> <span className="text-[#8D95A5]">vs {b.rivalBidder}</span>
                  </span>
                  <span className={`font-mono ${b.status === 'won' ? 'text-[#36B37E]' : 'text-[#DC5353]'}`}>
                    {b.status === 'won' ? 'WON — Added to Library' : 'Lost to Rival'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {subView === 'wars' && (
        <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
          <h3 className="mb-1 font-display text-lg font-semibold text-[#F2EFE9]">
            Real-Time OTT Platform Wars
          </h3>
          <p className="mb-4 text-xs text-[#8D95A5]">
            Global &amp; Indian streaming market share by active subscribers and MRR.
          </p>
          <div className="space-y-2.5">
            {allPlatforms.map((p, idx) => {
              const share = (p.subscribers / Math.max(1, totalMarketSubs)) * 100;
              return (
                <div
                  key={p.id}
                  className={`rounded-lg border p-3.5 ${
                    p.isPlayer ? 'border-[#D4A853]/70 bg-[#D4A853]/10' : 'border-[#22262E] bg-[#0F1115]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-6 font-mono text-sm font-semibold text-[#8D95A5]">#{idx + 1}</span>
                      <div>
                        <div className="text-sm font-semibold text-[#F2EFE9]">{p.name}</div>
                        <div className="text-[11px] text-[#8D95A5]">
                          {p.origin} · ${p.monthlyPrice.toFixed(2)}/mo · Content {p.contentScore}/100
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs">
                      <div className="font-semibold text-[#D4A853]">{formatCount(p.subscribers)} subs</div>
                      <div className="text-[10px] text-[#36B37E]">
                        MRR {formatMoney(p.mrr, mode)} · {share.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#1F232A]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(2, share)}%`,
                        backgroundColor: p.isPlayer ? '#D4A853' : '#36B37E',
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
