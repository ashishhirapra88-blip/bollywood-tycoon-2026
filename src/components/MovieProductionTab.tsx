import React, { useMemo, useState } from 'react';
import { Calendar, Clapperboard, Film, Flame, Music, Sparkles, Star, Wand2 } from 'lucide-react';
import type { CertificationId, GameState, GenreId, LanguageId, ReleaseStrategyId } from '../types';
import {
  CERTIFICATIONS,
  GENRES,
  PLAYER_TITLE_IDEAS,
  RELEASE_STRATEGIES,
  TALENT_ROSTER,
} from '../data/industry';
import type { CreateMovieInput } from '../engine/gameEngine';
import {
  formatMoney,
  getFestiveWindow,
  getMaxConcurrentMovies,
  getSocialOpeningMultiplier,
  getWeekDateLabel,
} from '../engine/gameEngine';

interface MovieProductionTabProps {
  state: GameState;
  onLaunchMovie: (input: CreateMovieInput) => void;
  onResolveDecision: (movieId: string, optionId: string) => void;
  onShiftRelease: (movieId: string, addWeeks: number) => void;
  onInspectMovie: (movieId: string) => void;
}

const LANGUAGES: LanguageId[] = [
  'Pan-India Multilingual',
  'Hindi',
  'English',
  'Telugu',
  'Tamil',
];

const BUDGET_PRESETS = [5_000_000, 25_000_000, 75_000_000, 180_000_000, 320_000_000];

export const MovieProductionTab: React.FC<MovieProductionTabProps> = ({
  state,
  onLaunchMovie,
  onResolveDecision,
  onShiftRelease,
  onInspectMovie,
}) => {
  const mode = state.currencyMode ?? 'USD';
  const [title, setTitle] = useState('Surya Orbital');
  const [logline, setLogline] = useState(
    'A high-stakes Indo-global spectacle engineered for IMAX screens and chartbuster soundtracks.'
  );
  const [genre, setGenre] = useState<GenreId>('sci_fi');
  const [language, setLanguage] = useState<LanguageId>('Pan-India Multilingual');
  const [budget, setBudget] = useState(75_000_000);
  const [marketingSpend, setMarketingSpend] = useState(20_000_000);
  const [leadActorId, setLeadActorId] = useState('player');
  const [directorId, setDirectorId] = useState('player');
  const [releaseStrategy, setReleaseStrategy] = useState<ReleaseStrategyId>('imax_event');
  const [certification, setCertification] = useState<CertificationId>('UA');
  const [runtimeMins, setRuntimeMins] = useState(148);
  const [franchiseName, setFranchiseName] = useState<string | undefined>(undefined);
  const [franchisePart, setFranchisePart] = useState<number | undefined>(undefined);
  const [selfDistributed, setSelfDistributed] = useState(true);
  const [musicAlbumLaunch, setMusicAlbumLaunch] = useState(true);
  const [premiereBlitz, setPremiereBlitz] = useState(true);

  const actors = TALENT_ROSTER.filter((t) => t.role === 'actor');
  const directors = TALENT_ROSTER.filter((t) => t.role === 'director');

  const activeMovies = state.movies.filter((m) => m.isPlayerMovie && m.stage !== 'library');
  const archivedMovies = state.movies.filter((m) => m.isPlayerMovie && m.stage === 'library');
  const maxSlots = getMaxConcurrentMovies(state);
  const canGreenlight = activeMovies.length < maxSlots;

  const costBreakdown = useMemo(() => {
    const setsLvl = state.studio.owned ? state.studio.departments.sets.level : 1;
    const castingLvl = state.studio.owned ? state.studio.departments.casting.level : 1;
    const talentDiscount = 1 - (castingLvl - 1) * 0.06;
    const leadTalent = actors.find((a) => a.id === leadActorId);
    const dirTalent = directors.find((d) => d.id === directorId);
    const effectiveBudget = Math.round(budget * (1 - (setsLvl - 1) * 0.04));
    const leadFee = leadActorId === 'player' ? 0 : Math.round((leadTalent?.fee ?? 0) * talentDiscount);
    const dirFee = directorId === 'player' ? 0 : Math.round((dirTalent?.fee ?? 0) * talentDiscount);
    const stratCost = RELEASE_STRATEGIES[releaseStrategy].cost;
    const albumCost = musicAlbumLaunch ? Math.round(Math.max(2_000_000, budget * 0.05)) : 0;
    const blitzCost = premiereBlitz ? 8_000_000 : 0;
    const total = effectiveBudget + marketingSpend + leadFee + dirFee + stratCost + albumCost + blitzCost;
    return { effectiveBudget, leadFee, dirFee, stratCost, albumCost, blitzCost, total };
  }, [
    state.studio,
    budget,
    marketingSpend,
    leadActorId,
    directorId,
    releaseStrategy,
    musicAlbumLaunch,
    premiereBlitz,
    actors,
    directors,
  ]);

  const rollTitle = () => {
    const pool = PLAYER_TITLE_IDEAS[genre];
    setTitle(pool[Math.floor(Math.random() * pool.length)]);
    setFranchiseName(undefined);
    setFranchisePart(undefined);
  };

  const prepSequel = (movieId: string) => {
    const orig = archivedMovies.find((m) => m.id === movieId);
    if (!orig) return;
    const fName = orig.franchiseName || orig.title.replace(/\s+\d+$/, '');
    const nextPart = (orig.franchisePart ?? 1) + 1;
    setTitle(`${fName} ${nextPart}`);
    setLogline(`The eagerly awaited Chapter ${nextPart} of the blockbuster ${fName} franchise.`);
    setGenre(orig.genre);
    setLanguage(orig.language);
    setBudget(Math.min(400_000_000, Math.round(orig.budget * 1.25)));
    setMarketingSpend(Math.min(120_000_000, Math.round(Math.max(15_000_000, orig.budget * 0.35))));
    setReleaseStrategy(orig.releaseStrategy);
    setCertification(orig.certification ?? 'UA');
    setFranchiseName(fName);
    setFranchisePart(nextPart);
    window.scrollTo({ top: 380, behavior: 'smooth' });
  };

  const handleLaunch = () => {
    if (!canGreenlight || state.balance < costBreakdown.total) return;
    onLaunchMovie({
      title,
      logline,
      language,
      genre,
      budget,
      marketingSpend,
      leadActorId,
      directorId,
      releaseStrategy,
      selfDistributed,
      musicAlbumLaunch,
      premiereBlitz,
      certification,
      runtimeMins,
      franchiseName,
      franchisePart,
    });
    const pool = PLAYER_TITLE_IDEAS[genre];
    setTitle(pool[Math.floor(Math.random() * pool.length)]);
    setFranchiseName(undefined);
    setFranchisePart(undefined);
  };

  const openBoost = getSocialOpeningMultiplier(state.character.skills.socialMedia, state.social.hype);

  // Upcoming 12-week clash & festive calendar
  const calendarWeeks = Array.from({ length: 12 }, (_, idx) => {
    const wk = state.currentWeek + idx + 1;
    const fest = getFestiveWindow(wk);
    const rivals = (state.upcomingRivals ?? []).filter((r) => r.week === wk);
    const yours = activeMovies.filter((m) => m.releaseWeek === wk);
    return { wk, label: getWeekDateLabel(wk), fest, rivals, yours };
  }).filter((w) => w.fest || w.rivals.length > 0 || w.yours.length > 0);

  return (
    <div className="space-y-6">
      {/* Active Production Slate */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F2EFE9]">
              Active Slate &amp; Theatrical Run
            </h2>
            <p className="text-xs text-[#8D95A5]">
              Slots used: <span className="font-mono text-[#D4A853]">{activeMovies.length}/{maxSlots}</span>
              {' · '}Shift unreleased films (+1w/+2w) to dodge clashes or hit Diwali/Eid.
            </p>
          </div>
          <span className="rounded border border-[#282D36] bg-[#0F1115] px-2.5 py-1 font-mono text-xs text-[#8D95A5]">
            Social Opening Mult: <strong className="text-[#D4A853]">{openBoost.toFixed(2)}×</strong>
          </span>
        </div>

        {activeMovies.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#282D36] bg-[#0F1115] p-6 text-center text-sm text-[#8D95A5]">
            No active movies in production right now. Greenlight your next 2026 event film below!
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {activeMovies.map((m) => {
              const stageLabel: Record<string, string> = {
                pre_production: 'Pre-Production',
                shooting: 'Principal Photography',
                post_production: 'Post-Production & VFX',
                theatrical: `In Theaters · Wk ${m.theatricalWeek}/8`,
              };
              const pct =
                m.stage === 'theatrical'
                  ? Math.min(100, (m.theatricalWeek / 8) * 100)
                  : Math.min(100, (m.stageWeeksDone / Math.max(1, m.stageWeeksTotal)) * 100);
              const clashWarning =
                m.stage !== 'theatrical' &&
                (state.upcomingRivals ?? []).find((r) => r.week === m.releaseWeek);
              const targetFest = m.stage !== 'theatrical' ? getFestiveWindow(m.releaseWeek) : null;
              return (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#282D36] bg-[#0F1115] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="font-display text-base font-semibold text-[#F2EFE9]">{m.title}</h4>
                        <span className="rounded bg-[#D4A853]/15 px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#D4A853]">
                          {GENRES[m.genre].name}
                        </span>
                        {m.certification && (
                          <span className="rounded bg-[#1F232A] px-1.5 py-0.5 font-mono text-[10px] text-[#B8BEC9]">
                            {m.certification}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#8D95A5]">
                        {m.leadActorName} · Dir: {m.directorName} · {m.studioName}
                      </p>
                    </div>
                    <button
                      onClick={() => onInspectMovie(m.id)}
                      className="rounded border border-[#282D36] px-2 py-1 text-[11px] text-[#8D95A5] hover:border-[#D4A853]/50 hover:text-[#F2EFE9]"
                    >
                      Details
                    </button>
                  </div>

                  <div>
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-xs">
                      <span className="font-medium text-[#D4A853]">{stageLabel[m.stage]}</span>
                      <span className="font-mono text-[#8D95A5]">
                        Hype {m.hype} ·{' '}
                        {m.stage === 'theatrical'
                          ? `WW ${formatMoney(m.worldwideGross, mode)}`
                          : `Release ${getWeekDateLabel(m.releaseWeek)}`}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#1F232A]">
                      <div className="h-full bg-[#D4A853] transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  {m.stage !== 'theatrical' && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap gap-1.5">
                        {targetFest && (
                          <span className="rounded bg-[#36B37E]/15 px-2 py-0.5 text-[#36B37E]">
                            {targetFest.label} (+{Math.round((targetFest.boost - 1) * 100)}%)
                          </span>
                        )}
                        {clashWarning && (
                          <span className="rounded bg-[#DC5353]/15 px-2 py-0.5 text-[#DC5353]">
                            Clash vs {clashWarning.title}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => onShiftRelease(m.id, 1)}
                          className="rounded border border-[#282D36] bg-[#181B20] px-2 py-0.5 font-mono text-[#B8BEC9] hover:border-[#D4A853] hover:text-[#D4A853]"
                        >
                          Delay +1w
                        </button>
                        <button
                          onClick={() => onShiftRelease(m.id, 2)}
                          className="rounded border border-[#282D36] bg-[#181B20] px-2 py-0.5 font-mono text-[#B8BEC9] hover:border-[#D4A853] hover:text-[#D4A853]"
                        >
                          +2w
                        </button>
                      </div>
                    </div>
                  )}

                  {m.stage === 'theatrical' && (
                    <div className="grid grid-cols-3 gap-2 rounded border border-[#22262E] bg-[#121417] p-2.5 text-center font-mono text-xs">
                      <div>
                        <div className="text-[10px] text-[#8D95A5]">India Net</div>
                        <div className="text-[#F2EFE9]">{formatMoney(m.domesticGross, mode)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#8D95A5]">Overseas</div>
                        <div className="text-[#F2EFE9]">{formatMoney(m.overseasGross, mode)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#8D95A5]">Profit</div>
                        <div className={m.netProfit >= 0 ? 'text-[#36B37E]' : 'text-[#DC5353]'}>
                          {formatMoney(m.netProfit, mode)}
                        </div>
                      </div>
                    </div>
                  )}

                  {m.pendingDecision && (
                    <div className="rounded-lg border border-[#E09F3E]/50 bg-[#E09F3E]/10 p-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E09F3E]">
                        <Sparkles className="h-3.5 w-3.5" /> Decision: {m.pendingDecision.title}
                      </div>
                      <p className="mt-1 text-xs text-[#E4E1DA]">{m.pendingDecision.summary}</p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {m.pendingDecision.options.map((opt) => (
                          <button
                            key={opt.id}
                            disabled={opt.cost > state.balance}
                            onClick={() => onResolveDecision(m.id, opt.id)}
                            className="rounded border border-[#E09F3E]/60 bg-[#0B0C0E] px-2.5 py-1.5 text-left text-[11px] font-medium text-[#F2EFE9] hover:bg-[#E09F3E] hover:text-[#0B0C0E] disabled:opacity-40"
                          >
                            {opt.label}
                            {opt.cost > 0 ? ` (${formatMoney(opt.cost, mode)})` : ''}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upcoming 12-Week Festive & Rival Release Calendar */}
      {calendarWeeks.length > 0 && (
        <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
          <div className="mb-3 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#D4A853]" />
            <h3 className="font-display text-base font-semibold text-[#F2EFE9]">
              Upcoming Release Calendar &amp; Festive Windows (Next 12 Weeks)
            </h3>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {calendarWeeks.map((item) => (
              <div
                key={item.wk}
                className="min-w-[190px] shrink-0 rounded-lg border border-[#22262E] bg-[#0F1115] p-3 text-xs"
              >
                <div className="font-mono text-[11px] font-semibold text-[#D4A853]">{item.label}</div>
                {item.fest && (
                  <div className="mt-1 inline-flex items-center gap-1 rounded bg-[#36B37E]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#36B37E]">
                    <Flame className="h-3 w-3" /> {item.fest.label} +{Math.round((item.fest.boost - 1) * 100)}%
                  </div>
                )}
                {item.yours.map((m) => (
                  <div key={m.id} className="mt-1.5 rounded bg-[#D4A853]/15 px-2 py-1 text-[11px] text-[#F2EFE9]">
                    ★ {m.title}
                  </div>
                ))}
                {item.rivals.map((r) => (
                  <div key={r.id} className="mt-1.5 text-[11px] text-[#B8BEC9]">
                    <span className="font-semibold text-[#F2EFE9]">{r.title}</span>
                    <span className="block text-[10px] text-[#8D95A5]">
                      {r.studioName} · {GENRES[r.genre].name}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Make a Movie Greenlight Wizard */}
      <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clapperboard className="h-5 w-5 text-[#D4A853]" />
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F2EFE9]">
                {franchisePart ? `Greenlight Sequel: ${title}` : 'Greenlight a New Movie'}
              </h3>
              <p className="text-xs text-[#8D95A5]">
                Star or direct yourself for $0 fee, or hire Bollywood, South Pan-India &amp; Hollywood icons.
              </p>
            </div>
          </div>
          {franchisePart && (
            <span className="rounded-full border border-[#D4A853]/40 bg-[#D4A853]/15 px-3 py-1 font-mono text-xs text-[#D4A853]">
              Franchise Part {franchisePart} · +{Math.min(72, (franchisePart - 1) * 18)}% BO Bonus
            </span>
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#8D95A5]">Movie Title</label>
                <div className="flex gap-1.5">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={rollTitle}
                    title="Generate title"
                    className="rounded-md border border-[#282D36] bg-[#181B20] px-2.5 text-[#D4A853] hover:border-[#D4A853]"
                  >
                    <Wand2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#8D95A5]">Language / Format</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageId)}
                  className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#8D95A5]">Logline</label>
              <input
                value={logline}
                onChange={(e) => setLogline(e.target.value)}
                className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
              />
            </div>

            {/* Genre Trend Radar grid */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium text-[#8D95A5]">Genre &amp; Live Market Trend Radar</label>
                <span className="font-mono text-[10px] text-[#8D95A5]">Refreshes every quarter</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(GENRES) as GenreId[]).map((gid) => {
                  const trend = state.genreTrends?.[gid];
                  const trendColor =
                    trend?.label === 'Booming'
                      ? 'text-[#36B37E]'
                      : trend?.label === 'Rising'
                      ? 'text-[#D4A853]'
                      : trend?.label === 'Cooling'
                      ? 'text-[#DC5353]'
                      : 'text-[#8D95A5]';
                  return (
                    <button
                      key={gid}
                      onClick={() => setGenre(gid)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        genre === gid
                          ? 'border-[#D4A853] bg-[#D4A853]/15 text-[#D4A853]'
                          : 'border-[#282D36] bg-[#0F1115] text-[#B8BEC9] hover:text-[#F2EFE9]'
                      }`}
                    >
                      {GENRES[gid].name}{' '}
                      {trend && trend.label !== 'Steady' && (
                        <span className={`ml-1 font-mono text-[10px] ${trendColor}`}>
                          {trend.multiplier > 1 ? `+${Math.round((trend.multiplier - 1) * 100)}%` : `${Math.round((trend.multiplier - 1) * 100)}%`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cast & Director */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#8D95A5]">Lead Cast</label>
                <select
                  value={leadActorId}
                  onChange={(e) => setLeadActorId(e.target.value)}
                  className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                >
                  <option value="player">
                    ★ {state.character.name} (Yourself — {formatMoney(0, mode)}, Act {state.character.skills.acting})
                  </option>
                  {actors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.origin} · Star {a.starPower} · {formatMoney(a.fee, mode)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#8D95A5]">Director</label>
                <select
                  value={directorId}
                  onChange={(e) => setDirectorId(e.target.value)}
                  className="w-full rounded-md border border-[#282D36] bg-[#0B0C0E] px-3 py-2 text-sm text-[#F2EFE9] focus:border-[#D4A853] focus:outline-none"
                >
                  <option value="player">
                    ★ {state.character.name} (Yourself — {formatMoney(0, mode)}, Dir {state.character.skills.directing})
                  </option>
                  {directors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.origin} · Craft {d.craftScore} · {formatMoney(d.fee, mode)})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Certification & Runtime */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#8D95A5]">CBFC / MPAA Rating</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {CERTIFICATIONS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCertification(c.id)}
                      className={`rounded-md border px-2 py-1.5 text-center text-[11px] font-medium ${
                        certification === c.id
                          ? 'border-[#D4A853] bg-[#D4A853]/15 text-[#D4A853]'
                          : 'border-[#282D36] bg-[#0F1115] text-[#B8BEC9]'
                      }`}
                    >
                      <div>{c.id}</div>
                      <div className="text-[9px] text-[#8D95A5]">{c.globalTag}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-2.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8D95A5]">Runtime</span>
                  <span className="font-mono text-[#F2EFE9]">{runtimeMins} mins</span>
                </div>
                <input
                  type="range"
                  min={105}
                  max={195}
                  step={5}
                  value={runtimeMins}
                  onChange={(e) => setRuntimeMins(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D4A853]"
                />
              </div>
            </div>

            {/* Budget & Marketing Sliders */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8D95A5]">Production Budget</span>
                  <span className="font-mono font-semibold text-[#F2EFE9]">
                    {formatMoney(budget, mode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={2_000_000}
                  max={400_000_000}
                  step={1_000_000}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D4A853]"
                />
                <div className="mt-2 flex flex-wrap gap-1">
                  {BUDGET_PRESETS.map((p) => (
                    <button
                      key={p}
                      onClick={() => setBudget(p)}
                      className="rounded border border-[#282D36] bg-[#181B20] px-1.5 py-0.5 font-mono text-[10px] text-[#B8BEC9] hover:text-[#D4A853]"
                    >
                      {formatMoney(p, mode)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#22262E] bg-[#0F1115] p-3">
                <div className="flex justify-between text-xs">
                  <span className="text-[#8D95A5]">Marketing &amp; P&amp;A</span>
                  <span className="font-mono font-semibold text-[#F2EFE9]">
                    {formatMoney(marketingSpend, mode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1_000_000}
                  max={120_000_000}
                  step={1_000_000}
                  value={marketingSpend}
                  onChange={(e) => setMarketingSpend(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D4A853]"
                />
                <p className="mt-2 text-[11px] text-[#8D95A5]">
                  Multiplied by Marketing Dept Lv {state.studio.owned ? state.studio.departments.marketing.level : 1}.
                </p>
              </div>
            </div>

            {/* Release Strategy */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#8D95A5]">Release Strategy</label>
              <div className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(RELEASE_STRATEGIES) as ReleaseStrategyId[]).map((sid) => {
                  const s = RELEASE_STRATEGIES[sid];
                  const active = releaseStrategy === sid;
                  return (
                    <button
                      key={sid}
                      onClick={() => setReleaseStrategy(sid)}
                      className={`rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#D4A853] bg-[#D4A853]/10'
                          : 'border-[#282D36] bg-[#0F1115] hover:border-[#3A414E]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className={active ? 'text-[#D4A853]' : 'text-[#F2EFE9]'}>{s.name}</span>
                        <span className="font-mono text-[#8D95A5]">{formatMoney(s.cost, mode)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#8D95A5]">{s.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#282D36] bg-[#0F1115] p-4">
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#D4A853]">
                Deal Sheet &amp; Options
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#22262E] bg-[#121417] p-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={selfDistributed}
                  onChange={(e) => setSelfDistributed(e.target.checked)}
                  className="mt-0.5 accent-[#D4A853]"
                />
                <span>
                  <strong className="block text-[#F2EFE9]">Self-Distribute (Keep 100% Net Revenue)</strong>
                  <span className="text-[#8D95A5]">Use your own cinema chains vs. 20% external partner fee.</span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#22262E] bg-[#121417] p-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={musicAlbumLaunch}
                  onChange={(e) => setMusicAlbumLaunch(e.target.checked)}
                  className="mt-0.5 accent-[#D4A853]"
                />
                <span>
                  <strong className="flex items-center gap-1 text-[#F2EFE9]">
                    <Music className="h-3 w-3 text-[#D4A853]" /> Chartbuster Soundtrack Album
                  </strong>
                  <span className="text-[#8D95A5]">
                    Released via your Music Label (Lv {state.studio.owned ? state.studio.departments.sound.level : 1}).
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#22262E] bg-[#121417] p-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={premiereBlitz}
                  onChange={(e) => setPremiereBlitz(e.target.checked)}
                  className="mt-0.5 accent-[#D4A853]"
                />
                <span>
                  <strong className="flex items-center gap-1 text-[#F2EFE9]">
                    <Star className="h-3 w-3 text-[#D4A853]" /> Global World Premiere Blitz ({formatMoney(8_000_000, mode)})
                  </strong>
                  <span className="text-[#8D95A5]">Mumbai, Dubai &amp; London red-carpet premiere (+14 Hype).</span>
                </span>
              </label>

              <div className="space-y-1.5 border-t border-[#22262E] pt-3 font-mono text-xs">
                <div className="flex justify-between text-[#8D95A5]">
                  <span>Production (after Set Lot disc.)</span>
                  <span className="text-[#F2EFE9]">{formatMoney(costBreakdown.effectiveBudget, mode)}</span>
                </div>
                <div className="flex justify-between text-[#8D95A5]">
                  <span>Talent &amp; Director Fees</span>
                  <span className="text-[#F2EFE9]">
                    {formatMoney(costBreakdown.leadFee + costBreakdown.dirFee, mode)}
                  </span>
                </div>
                <div className="flex justify-between text-[#8D95A5]">
                  <span>P&amp;A / Strategy / Album / Blitz</span>
                  <span className="text-[#F2EFE9]">
                    {formatMoney(
                      marketingSpend +
                        costBreakdown.stratCost +
                        costBreakdown.albumCost +
                        costBreakdown.blitzCost,
                      mode
                    )}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#282D36] pt-2 text-sm font-semibold">
                  <span className="text-[#F2EFE9]">Total Upfront</span>
                  <span className="text-[#D4A853]">{formatMoney(costBreakdown.total, mode)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleLaunch}
              disabled={!canGreenlight || state.balance < costBreakdown.total}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4A853] py-3 text-sm font-semibold text-[#0B0C0E] transition-colors hover:bg-[#E3BE73] disabled:opacity-40"
            >
              <Film className="h-4 w-4" />
              {canGreenlight ? `Greenlight "${title || 'Movie'}"` : 'Slate Full — Advance Time'}
            </button>
          </div>
        </div>
      </section>

      {/* Player Filmography Archive + Sequel Launcher */}
      {archivedMovies.length > 0 && (
        <section className="rounded-xl border border-[#282D36] bg-[#121417] p-5">
          <h3 className="mb-3 font-display text-lg font-semibold text-[#F2EFE9]">
            Completed Filmography ({archivedMovies.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#282D36] text-[11px] uppercase tracking-wider text-[#8D95A5]">
                <tr>
                  <th className="py-2 pr-3">Title</th>
                  <th className="py-2 pr-3">Genre</th>
                  <th className="py-2 pr-3 text-right">India Net</th>
                  <th className="py-2 pr-3 text-right">Overseas</th>
                  <th className="py-2 pr-3 text-right">Worldwide</th>
                  <th className="py-2 pr-3 text-right">Net Profit</th>
                  <th className="py-2 pr-3">Verdict</th>
                  <th className="py-2 text-right">Franchise</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#22262E] font-mono tabular-nums">
                {archivedMovies.map((m) => {
                  const canSequel =
                    m.verdict === 'Hit' ||
                    m.verdict === 'Super Hit' ||
                    m.verdict === 'Blockbuster' ||
                    m.verdict === 'All-Time Blockbuster';
                  return (
                    <tr
                      key={m.id}
                      onClick={() => onInspectMovie(m.id)}
                      className="cursor-pointer hover:bg-[#181B20]"
                    >
                      <td className="py-2.5 pr-3 font-sans font-semibold text-[#F2EFE9]">{m.title}</td>
                      <td className="py-2.5 pr-3 font-sans text-[#8D95A5]">{GENRES[m.genre].name}</td>
                      <td className="py-2.5 pr-3 text-right">{formatMoney(m.domesticGross, mode)}</td>
                      <td className="py-2.5 pr-3 text-right">{formatMoney(m.overseasGross, mode)}</td>
                      <td className="py-2.5 pr-3 text-right font-semibold text-[#D4A853]">
                        {formatMoney(m.worldwideGross, mode)}
                      </td>
                      <td
                        className={`py-2.5 pr-3 text-right font-semibold ${
                          m.netProfit >= 0 ? 'text-[#36B37E]' : 'text-[#DC5353]'
                        }`}
                      >
                        {formatMoney(m.netProfit, mode)}
                      </td>
                      <td className="py-2.5 pr-3 font-sans">
                        <span className="rounded bg-[#1F232A] px-2 py-0.5 text-[11px] text-[#F2EFE9]">
                          {m.verdict}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-sans">
                        {canSequel && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              prepSequel(m.id);
                            }}
                            className="rounded border border-[#D4A853]/50 bg-[#D4A853]/10 px-2 py-1 text-[11px] font-semibold text-[#D4A853] hover:bg-[#D4A853] hover:text-[#0B0C0E]"
                          >
                            Make Sequel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
