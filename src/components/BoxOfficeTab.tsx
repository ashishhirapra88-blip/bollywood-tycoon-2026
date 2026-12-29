import React, { useMemo, useState } from 'react';
import { Award, Building2, Check, Trophy } from 'lucide-react';
import type { GameState } from '../types';
import { GENRES } from '../data/industry';
import { formatMoney } from '../engine/gameEngine';

interface BoxOfficeTabProps {
  state: GameState;
  onInspectMovie: (movieId: string) => void;
  onAcquireRival: (rivalId: string) => void;
}

type SortKey = 'worldwideGross' | 'domesticGross' | 'overseasGross' | 'criticScore';

export const BoxOfficeTab: React.FC<BoxOfficeTabProps> = ({
  state,
  onInspectMovie,
  onAcquireRival,
}) => {
  const mode = state.currencyMode ?? 'USD';
  const [originFilter, setOriginFilter] = useState<'all' | 'player' | 'Bollywood' | 'Hollywood'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('worldwideGross');

  const releasedMovies = useMemo(() => {
    return state.movies
      .filter((m) => m.worldwideGross > 0)
      .filter((m) => {
        if (originFilter === 'player') return m.isPlayerMovie;
        if (originFilter === 'all') return true;
        return m.origin === originFilter;
      })
      .sort((a, b) => b[sortBy] - a[sortBy]);
  }, [state.movies, originFilter, sortBy]);

  const studioBoard = useMemo(() => {
    const playerBO = state.movies
      .filter((m) => m.isPlayerMovie)
      .reduce((s, m) => s + m.worldwideGross, 0);
    const playerEntry = {
      id: 'player',
      name: `${state.studio.owned ? state.studio.name : state.character.name + ' Films'} (You)`,
      origin: 'Global' as const,
      netWorth: state.balance + state.studio.valuation,
      prestige: state.studio.prestige,
      totalBoxOffice: playerBO,
      filmsReleased: state.movies.filter((m) => m.isPlayerMovie && m.worldwideGross > 0).length,
      isPlayer: true,
      acquiredByPlayer: false,
      flagshipFranchise: 'Your Slate',
    };
    const rivals = state.rivals.map((r) => ({ ...r, isPlayer: false }));
    return [playerEntry, ...rivals].sort((a, b) => b.totalBoxOffice - a.totalBoxOffice);
  }, [state]);

  return (
    <div className="space-y-6">
      {/* Worldwide Box Office Leaderboard */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#D4A853]" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F2EFE9]">
                Worldwide Box Office Leaderboard
              </h2>
              <p className="text-xs text-[#8D95A5]">
                Live comparison tracking Domestic (India) Net, Overseas Gross &amp; Worldwide Total.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 rounded-lg border border-[#282D36] bg-[#0F1115] p-1 text-xs">
              {(['all', 'player', 'Bollywood', 'Hollywood'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setOriginFilter(f)}
                  className={`rounded px-2.5 py-1 font-medium ${
                    originFilter === f
                      ? 'bg-[#D4A853] text-[#0B0C0E]'
                      : 'text-[#8D95A5] hover:text-[#F2EFE9]'
                  }`}
                >
                  {f === 'all' ? 'All' : f === 'player' ? 'My Films' : f}
                </button>
              ))}
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="rounded-lg border border-[#282D36] bg-[#0F1115] px-2.5 py-1.5 text-xs text-[#F2EFE9]"
            >
              <option value="worldwideGross">Sort: Worldwide Total</option>
              <option value="domesticGross">Sort: India Net</option>
              <option value="overseasGross">Sort: Overseas Gross</option>
              <option value="criticScore">Sort: Critic Score</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#282D36] text-[11px] uppercase tracking-wider text-[#8D95A5]">
              <tr>
                <th className="py-2 pr-3">#</th>
                <th className="py-2 pr-3">Film</th>
                <th className="py-2 pr-3">Studio</th>
                <th className="py-2 pr-3">Genre</th>
                <th className="py-2 pr-3 text-right">India Net</th>
                <th className="py-2 pr-3 text-right">Overseas</th>
                <th className="py-2 pr-3 text-right">Worldwide</th>
                <th className="py-2 pr-3 text-right">Critic</th>
                <th className="py-2">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#22262E] font-mono tabular-nums">
              {releasedMovies.map((m, idx) => (
                <tr
                  key={m.id}
                  onClick={() => onInspectMovie(m.id)}
                  className={`cursor-pointer transition-colors hover:bg-[#181B20] ${
                    m.isPlayerMovie ? 'bg-[#D4A853]/5' : ''
                  }`}
                >
                  <td className="py-2.5 pr-3 text-[#8D95A5]">{idx + 1}</td>
                  <td className="py-2.5 pr-3 font-sans font-semibold text-[#F2EFE9]">
                    {m.title}
                    {m.isPlayerMovie && (
                      <span className="ml-1.5 rounded bg-[#D4A853]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#D4A853]">
                        YOU
                      </span>
                    )}
                    {m.festiveLabel && (
                      <span className="ml-1.5 rounded bg-[#36B37E]/15 px-1.5 py-0.5 font-sans text-[10px] text-[#36B37E]">
                        {m.festiveLabel}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 font-sans text-[#B8BEC9]">{m.studioName}</td>
                  <td className="py-2.5 pr-3 font-sans text-[#8D95A5]">{GENRES[m.genre].name}</td>
                  <td className="py-2.5 pr-3 text-right">{formatMoney(m.domesticGross, mode)}</td>
                  <td className="py-2.5 pr-3 text-right">{formatMoney(m.overseasGross, mode)}</td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-[#D4A853]">
                    {formatMoney(m.worldwideGross, mode)}
                  </td>
                  <td className="py-2.5 pr-3 text-right">{m.criticScore}</td>
                  <td className="py-2.5 font-sans">
                    <span className="rounded bg-[#1F232A] px-2 py-0.5 text-[11px] text-[#F2EFE9]">
                      {m.verdict || 'In Run'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rival Bollywood & Hollywood Studio Power Rankings + M&A Buyouts */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-[#D4A853]" />
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
              Global Studio Power Rankings &amp; M&amp;A Takeovers
            </h3>
            <p className="text-xs text-[#8D95A5]">
              Put your $100B war chest to work: acquire Bollywood banners &amp; Hollywood giants for weekly subsidiary dividends and IP prestige.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {studioBoard.map((s, idx) => {
            const buyoutCost = Math.round(s.netWorth * 1.15);
            return (
              <div
                key={s.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 ${
                  s.isPlayer
                    ? 'border-[#D4A853]/60 bg-[#D4A853]/10'
                    : s.acquiredByPlayer
                    ? 'border-[#36B37E]/50 bg-[#36B37E]/10'
                    : 'border-[#22262E] bg-[#0F1115]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 shrink-0 font-mono text-sm font-semibold text-[#8D95A5]">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#F2EFE9]">{s.name}</div>
                    <div className="text-[11px] text-[#8D95A5]">
                      {s.origin} · Prestige {s.prestige} · {s.filmsReleased} films · {s.flagshipFranchise}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <div className="text-right font-mono text-xs">
                    <div className="font-semibold text-[#D4A853]">
                      {formatMoney(s.totalBoxOffice, mode)}
                    </div>
                    <div className="flex items-center justify-end gap-1 text-[10px] text-[#8D95A5]">
                      <Award className="h-3 w-3" /> NW {formatMoney(s.netWorth, mode)}
                    </div>
                  </div>
                  {!s.isPlayer &&
                    (s.acquiredByPlayer ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[#36B37E]/20 px-2 py-1 font-mono text-[10px] font-semibold text-[#36B37E]">
                        <Check className="h-3 w-3" /> OWNED
                      </span>
                    ) : (
                      <button
                        disabled={state.balance < buyoutCost}
                        onClick={() => onAcquireRival(s.id)}
                        className="rounded border border-[#D4A853]/50 bg-[#181B20] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#D4A853] hover:bg-[#D4A853] hover:text-[#0B0C0E] disabled:opacity-35"
                      >
                        Buy {formatMoney(buyoutCost, mode)}
                      </button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
