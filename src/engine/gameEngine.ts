import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  FESTIVE_WINDOWS,
  GENRES,
  INITIAL_DEPARTMENTS,
  INITIAL_HASHTAG_POOL,
  INITIAL_REGIONS,
  INITIAL_RIVALS,
  INR_PER_USD,
  NEWS_2026_TEMPLATES,
  PR_CAMPAIGNS,
  RELEASE_STRATEGIES,
  RIVAL_MOVIE_TITLES,
  RIVAL_SUBTITLES,
  ROLES,
  SOUNDTRACK_PEAKS,
  STARTING_BALANCE,
  STARTING_YEAR,
  STUDIO_ACQUISITIONS,
  TALENT_ROSTER,
} from '../data/industry';
import type {
  AwardRecord,
  BoxOfficeVerdict,
  CertificationId,
  CurrencyMode,
  DepartmentId,
  DistributionBidItem,
  GameState,
  GenreId,
  GenreTrend,
  LanguageId,
  MovieDecisionEvent,
  MovieRecord,
  NewsItem,
  RegionId,
  ReleaseStrategyId,
  RoleId,
  SkillId,
  UpcomingRivalRelease,
} from '../types';
import { ensureExpansionState, stepExpansionWeekly } from './expansionEngine';

export const SAVE_STORAGE_KEY = 'marquee_empire_tycoon_v1';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getWeekDateLabel(weekIndex: number): string {
  const year = STARTING_YEAR + Math.floor(weekIndex / 48);
  const weekOfYear = weekIndex % 48;
  const month = Math.floor(weekOfYear / 4);
  const weekOfMonth = (weekOfYear % 4) + 1;
  return `Wk ${weekOfMonth} · ${MONTHS[month]} ${year}`;
}

export function getYearFromWeek(weekIndex: number): number {
  return STARTING_YEAR + Math.floor(weekIndex / 48);
}

export function formatMoney(
  amount: number,
  modeOrExact: CurrencyMode | boolean = 'USD',
  exactUnderThousand = false
): string {
  const mode: CurrencyMode = typeof modeOrExact === 'string' ? modeOrExact : 'USD';
  const exact = typeof modeOrExact === 'boolean' ? modeOrExact : exactUnderThousand;
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (mode === 'INR') {
    const inr = abs * INR_PER_USD;
    const crores = inr / 10_000_000;
    if (crores >= 100_000) return `${sign}₹${(crores / 100_000).toFixed(2)} Lakh Cr`;
    if (crores >= 1) return `${sign}₹${crores >= 100 ? Math.round(crores).toLocaleString() : crores.toFixed(1)} Cr`;
    if (inr >= 100_000) return `${sign}₹${(inr / 100_000).toFixed(1)}L`;
    return `${sign}₹${Math.round(inr).toLocaleString()}`;
  }
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(exact ? 0 : 1)}K`;
  return `${sign}$${Math.round(abs).toLocaleString()}`;
}

export function getMonogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w && !['the', 'a', 'an', 'of', 'and'].includes(w.toLowerCase()));
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return 'BT';
}

export function getFestiveWindow(weekIndex: number): { label: string; boost: number; market: 'India' | 'Global' } | null {
  const weekOfYear = ((weekIndex % 48) + 48) % 48;
  return FESTIVE_WINDOWS[weekOfYear] ?? null;
}

export function generateGenreTrends(): Record<GenreId, GenreTrend> {
  const keys = Object.keys(GENRES) as GenreId[];
  const out = {} as Record<GenreId, GenreTrend>;
  keys.forEach((k) => {
    const roll = Math.random();
    if (roll > 0.78) out[k] = { genreId: k, multiplier: 1.22, label: 'Booming' };
    else if (roll > 0.5) out[k] = { genreId: k, multiplier: 1.1, label: 'Rising' };
    else if (roll > 0.2) out[k] = { genreId: k, multiplier: 1.0, label: 'Steady' };
    else out[k] = { genreId: k, multiplier: 0.9, label: 'Cooling' };
  });
  return out;
}

export function pickUniqueRivalTitle(studioId: string, existingTitles: Set<string>): string {
  const pool = RIVAL_MOVIE_TITLES[studioId] || ['Untitled Event'];
  for (const base of pool) {
    if (!existingTitles.has(base.toLowerCase())) {
      return base;
    }
  }
  const base = pool[Math.floor(Math.random() * pool.length)];
  const sub = RIVAL_SUBTITLES[Math.floor(Math.random() * RIVAL_SUBTITLES.length)];
  const candidate = base.includes(':') ? `${base.split(':')[0]}: ${sub}` : `${base}: ${sub}`;
  if (!existingTitles.has(candidate.toLowerCase())) return candidate;
  return `${candidate} II`;
}

export function generateUpcomingRivals(
  currentWeek: number,
  existingTitles: Set<string>,
  rivalsList = INITIAL_RIVALS
): UpcomingRivalRelease[] {
  const items: UpcomingRivalRelease[] = [];
  const genres = Object.keys(GENRES) as GenreId[];
  const activeRivals = rivalsList.filter((r) => !r.acquiredByPlayer);
  if (activeRivals.length === 0) return [];
  for (let offset = 2; offset <= 12; offset += 3) {
    const rival = activeRivals[Math.floor(Math.random() * activeRivals.length)];
    const title = pickUniqueRivalTitle(rival.id, existingTitles);
    existingTitles.add(title.toLowerCase());
    items.push({
      id: uid('upr'),
      week: currentWeek + offset,
      title,
      studioId: rival.id,
      studioName: rival.name,
      origin: rival.origin,
      genre: genres[Math.floor(Math.random() * genres.length)],
      hype: 64 + Math.floor(Math.random() * 32),
    });
  }
  return items;
}

export function formatCount(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${Math.round(n)}`;
}

export function getSocialOpeningMultiplier(socialSkill: number, hype: number): number {
  // Higher Social Media Clout boosts opening weekend up to +55%, plus fan hype adds up to +40%
  return 1 + (socialSkill / 100) * 0.55 + (hype / 100) * 0.4;
}

export function getMaxConcurrentMovies(state: GameState): number {
  const headTier = state.character.roles.studio_head.unlocked ? state.character.roles.studio_head.tier : 0;
  const base = state.studio.owned ? 2 : 1;
  return Math.min(6, base + headTier);
}

export function getDepartmentUpgradeCost(state: GameState, deptId: DepartmentId): number {
  const dept = state.studio.departments[deptId];
  const raw = dept.baseUpgradeCost * Math.pow(1.62, dept.level - 1);
  const headTier = state.character.roles.studio_head.unlocked ? state.character.roles.studio_head.tier : 0;
  const discount = headTier * 0.05; // up to 25% off
  return Math.round(raw * (1 - discount));
}

export function getTotalScreens(state: GameState): number {
  return Object.values(state.cinemaRegions).reduce((sum, r) => sum + r.screensOwned, 0);
}

export function getTotalImaxScreens(state: GameState): number {
  return Object.values(state.cinemaRegions).reduce((sum, r) => sum + r.imaxScreens, 0);
}

export function computeVerdict(gross: number, totalCost: number): BoxOfficeVerdict {
  const ratio = gross / Math.max(1, totalCost);
  if (ratio >= 5.0) return 'All-Time Blockbuster';
  if (ratio >= 3.2) return 'Blockbuster';
  if (ratio >= 2.2) return 'Super Hit';
  if (ratio >= 1.55) return 'Hit';
  if (ratio >= 1.0) return 'Average';
  if (ratio >= 0.55) return 'Flop';
  return 'Disaster';
}

export function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

function makeInitialRivalMovies(): MovieRecord[] {
  const seed: Array<{
    studioId: string;
    title: string;
    genre: GenreId;
    origin: 'Bollywood' | 'Hollywood';
    domestic: number;
    overseas: number;
    budget: number;
    critic: number;
    releaseWeek: number;
  }> = [
    { studioId: 'disney', title: 'Avatar: Ash & Sea', genre: 'sci_fi', origin: 'Hollywood', domestic: 95_000_000, overseas: 1_240_000_000, budget: 310_000_000, critic: 83, releaseWeek: -1 },
    { studioId: 'yrf', title: 'Warpath II', genre: 'spy_thriller', origin: 'Bollywood', domestic: 148_000_000, overseas: 92_000_000, budget: 65_000_000, critic: 74, releaseWeek: -2 },
    { studioId: 'warner', title: 'Dune: Messiah Rising', genre: 'sci_fi', origin: 'Hollywood', domestic: 38_000_000, overseas: 742_000_000, budget: 210_000_000, critic: 91, releaseWeek: -3 },
    { studioId: 'red_chillies', title: 'Kingmaker', genre: 'action_masala', origin: 'Bollywood', domestic: 122_000_000, overseas: 86_000_000, budget: 55_000_000, critic: 76, releaseWeek: -1 },
    { studioId: 'maddock', title: 'Stree: The Third Night', genre: 'horror_comedy', origin: 'Bollywood', domestic: 108_000_000, overseas: 34_000_000, budget: 18_000_000, critic: 81, releaseWeek: -2 },
    { studioId: 'a24', title: 'Quiet Hours in Kyoto', genre: 'indie_prestige', origin: 'Hollywood', domestic: 8_000_000, overseas: 64_000_000, budget: 14_000_000, critic: 94, releaseWeek: -2 },
    { studioId: 'tseries', title: 'Animal: Bloodline', genre: 'action_masala', origin: 'Bollywood', domestic: 96_000_000, overseas: 48_000_000, budget: 42_000_000, critic: 68, releaseWeek: -3 },
    { studioId: 'dharma', title: 'Velvet Vows', genre: 'romance_drama', origin: 'Bollywood', domestic: 62_000_000, overseas: 41_000_000, budget: 28_000_000, critic: 79, releaseWeek: -1 },
  ];

  return seed.map((s) => {
    const rival = INITIAL_RIVALS.find((r) => r.id === s.studioId)!;
    const total = s.domestic + s.overseas;
    return {
      id: uid('mv_riv'),
      title: s.title,
      logline: `${rival.name}'s marquee ${GENRES[s.genre].name.toLowerCase()} release opening the 2026 theatrical calendar.`,
      studioId: s.studioId,
      studioName: rival.name,
      isPlayerMovie: false,
      origin: s.origin,
      language: s.origin === 'Bollywood' ? 'Hindi' : 'English',
      genre: s.genre,
      releaseStrategy: s.origin === 'Bollywood' ? 'pan_india' : 'worldwide',
      budget: s.budget,
      marketingSpend: s.budget * 0.25,
      leadActorName: rival.origin === 'Bollywood' ? 'Kabir Khan' : 'Marcus Vance',
      leadIsPlayer: false,
      directorName: rival.origin === 'Bollywood' ? 'Siddharth Nair' : 'Henri Villeneuve',
      directorIsPlayer: false,
      selfDistributed: true,
      musicAlbumLaunch: s.origin === 'Bollywood',
      premiereBlitz: true,
      stage: 'library',
      startWeek: s.releaseWeek - 10,
      releaseWeek: s.releaseWeek,
      stageWeeksTotal: 10,
      stageWeeksDone: 10,
      theatricalWeek: 8,
      qualityScore: s.critic,
      criticScore: s.critic,
      audienceScore: Math.min(96, s.critic + 6),
      hype: 78,
      domesticGross: s.domestic,
      overseasGross: s.overseas,
      worldwideGross: total,
      musicStreamingRevenue: s.origin === 'Bollywood' ? 18_000_000 : 6_000_000,
      ottDealRevenue: s.budget * 0.65,
      distributorFeePaid: 0,
      netProfit: total * 0.48 - s.budget,
      verdict: computeVerdict(total, s.budget * 1.25),
      weeklyHistory: [],
      awards: [],
      yearReleased: 2026,
    };
  });
}

function makeDistributionBids(currentWeek: number, count = 4): DistributionBidItem[] {
  const items: DistributionBidItem[] = [];
  const used = new Set<string>();
  for (let i = 0; i < count; i++) {
    const rival = INITIAL_RIVALS[Math.floor(Math.random() * INITIAL_RIVALS.length)];
    const title = pickUniqueRivalTitle(rival.id, used);
    used.add(title.toLowerCase());
    const genres = Object.keys(GENRES) as GenreId[];
    const genre = genres[Math.floor(Math.random() * genres.length)];
    const isHollywood = rival.origin === 'Hollywood';
    const budget = isHollywood
      ? Math.round((80 + Math.random() * 190) * 1_000_000)
      : Math.round((15 + Math.random() * 65) * 1_000_000);
    const projectedWorldwide = Math.round(budget * (2.2 + Math.random() * 1.8));
    const minimumGuarantee = Math.round(budget * (0.28 + Math.random() * 0.14));
    const feePercent = Math.round(14 + Math.random() * 9);
    items.push({
      id: uid('bid'),
      title,
      studioId: rival.id,
      studioName: rival.name,
      origin: rival.origin,
      genre,
      budget,
      projectedWorldwide,
      releaseWeek: currentWeek + 3 + Math.floor(Math.random() * 7),
      feePercent,
      minimumGuarantee,
      playerBid: 0,
      status: 'open',
      hype: 58 + Math.floor(Math.random() * 34),
    });
  }
  return items;
}

export function createInitialGameState(): GameState {
  const regions = JSON.parse(JSON.stringify(INITIAL_REGIONS)) as Record<RegionId, (typeof INITIAL_REGIONS)[RegionId]>;
  const depts = JSON.parse(JSON.stringify(INITIAL_DEPARTMENTS)) as Record<DepartmentId, (typeof INITIAL_DEPARTMENTS)[DepartmentId]>;
  const rivals = JSON.parse(JSON.stringify(INITIAL_RIVALS));

  const hashtags = INITIAL_HASHTAG_POOL.slice(0, 6).map((h, i) => ({
    id: uid('tag'),
    tag: h.tag,
    category: h.category,
    heat: 62 + ((i * 11) % 34),
    boostedByPlayer: false,
    expiresWeek: 6 + (i % 4),
  }));

  const news: NewsItem[] = [
    {
      id: uid('nw'),
      week: 0,
      dateLabel: getWeekDateLabel(0),
      category: 'Bollywood' as const,
      headline: '2026 Cinema Boom: Global investor enters Mumbai & Hollywood with $100B war chest',
      body: 'Industry insiders buzz as a bold new multi-hyphenate mogul prepares to challenge Yash Raj, Dharma, Red Chillies, Disney & Warner Bros.',
      impact: 'positive' as const,
    },
    {
      id: uid('nw'),
      week: 0,
      dateLabel: getWeekDateLabel(0),
      category: 'Box Office' as const,
      headline: 'Avatar: Ash & Sea and Warpath II ignite January 2026 global box office',
      body: 'IMAX & Pan-India premium formats lead record advance bookings from Mumbai to Dubai and Los Angeles.',
      impact: 'neutral' as const,
    },
    {
      id: uid('nw'),
      week: 0,
      dateLabel: getWeekDateLabel(0),
      category: 'Streaming' as const,
      headline: 'OTT bidding war lifts digital rights ceilings by 22% across Hindi, Tamil & Telugu slates',
      body: 'Chartbuster soundtracks and 8-week theatrical runs remain the strongest multipliers for streaming acquisitions.',
      impact: 'positive' as const,
    },
  ];

  return {
    version: 1,
    initialized: false,
    currentWeek: 0,
    balance: STARTING_BALANCE,
    character: {
      name: 'Aarav Kapoor',
      avatarGender: 'male',
      homeCity: 'Mumbai',
      tagline: 'Visionary Actor · Director · Global Studio Mogul',
      activeRole: 'actor',
      roles: {
        actor: { unlocked: true, tier: 1 },
        director: { unlocked: false, tier: 0 },
        producer: { unlocked: false, tier: 0 },
        studio_head: { unlocked: false, tier: 0 },
        distributor: { unlocked: false, tier: 0 },
      },
      skills: {
        acting: 25,
        directing: 15,
        producing: 20,
        scriptwriting: 15,
        action: 18,
        socialMedia: 22,
      },
      reputation: 48,
      energy: 100,
      awardsCount: 0,
      careerEarnings: 0,
      totalSkillSpent: 0,
    },
    studio: {
      owned: false,
      name: 'Marquee Empire Studios',
      hqCity: 'Mumbai',
      monogram: 'ME',
      tagline: 'Stories Without Borders',
      prestige: 35,
      valuation: 0,
      foundedWeek: 0,
      departments: depts,
      catalogRevenueTotal: 0,
      musicRevenueTotal: 0,
      awards: [],
    },
    cinemaRegions: regions,
    distributionBids: makeDistributionBids(0, 4),
    social: {
      followers: 2_450_000,
      instagramFollowers: 1_350_000,
      xFollowers: 420_000,
      youtubeSubscribers: 540_000,
      fanclubMembers: 140_000,
      hype: 38,
      sentiment: 76,
      hashtags,
      posts: [
        {
          id: uid('pst'),
          week: 0,
          dateLabel: getWeekDateLabel(0),
          title: 'Industry Arrival Announcement',
          platform: 'Instagram',
          body: 'New chapter begins in January 2026. From Mumbai soundstages to global IMAX screens—let’s make unforgettable cinema.',
          followerDelta: 120_000,
          hypeDelta: 8,
          likes: 412_000,
          hashtag: '#PanIndia2026',
          isViral: true,
        },
      ],
      cooldowns: {},
      lifetimeViralHits: 1,
    },
    movies: makeInitialRivalMovies(),
    rivals,
    news,
    financialHistory: [
      {
        week: 0,
        dateLabel: getWeekDateLabel(0),
        boxOfficeIn: 0,
        exhibitionIn: 0,
        musicIn: 0,
        distributionIn: 0,
        expensesOut: 0,
        cashEnd: STARTING_BALANCE,
      },
    ],
    lastSaveTs: Date.now(),
    pendingModalMovieId: null,
    lastAwardsYear: 2025,
    currencyMode: 'USD',
    genreTrends: generateGenreTrends(),
    upcomingRivals: generateUpcomingRivals(
      0,
      new Set(makeInitialRivalMovies().map((m) => m.title.toLowerCase())),
      rivals
    ),
    unlockedAchievements: [],
    revenueBreakdown: { boxOffice: 0, exhibition: 0, music: 0, distribution: 0 },
    sequelDraftId: null,
  };
}

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return ensureExpansionState(createInitialGameState());
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || typeof parsed.balance !== 'number' || !parsed.character) {
      return ensureExpansionState(createInitialGameState());
    }
    const existingTitles = new Set(parsed.movies.map((m) => m.title.toLowerCase()));
    return ensureExpansionState({
      ...parsed,
      currencyMode: parsed.currencyMode ?? 'USD',
      genreTrends: parsed.genreTrends ?? generateGenreTrends(),
      upcomingRivals:
        parsed.upcomingRivals && parsed.upcomingRivals.length > 0
          ? parsed.upcomingRivals
          : generateUpcomingRivals(parsed.currentWeek, existingTitles, parsed.rivals),
      unlockedAchievements: parsed.unlockedAchievements ?? [],
      revenueBreakdown: parsed.revenueBreakdown ?? {
        boxOffice: 0,
        exhibition: Object.values(parsed.cinemaRegions).reduce((s, r) => s + r.totalRevenue, 0),
        music: parsed.studio.musicRevenueTotal + parsed.studio.catalogRevenueTotal,
        distribution: 0,
      },
      sequelDraftId: null,
    });
  } catch {
    return ensureExpansionState(createInitialGameState());
  }
}

export function saveGameState(state: GameState): void {
  try {
    const toSave = { ...state, lastSaveTs: Date.now() };
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function upgradeSkillPoints(state: GameState, skillId: SkillId, points: number): GameState {
  const current = state.character.skills[skillId];
  const actual = Math.max(0, Math.min(points, 100 - current));
  const cost = actual * 1; // EXACTLY $1 per skill point!
  if (actual <= 0 || state.balance < cost) return state;

  return {
    ...state,
    balance: state.balance - cost,
    character: {
      ...state.character,
      totalSkillSpent: state.character.totalSkillSpent + cost,
      skills: {
        ...state.character.skills,
        [skillId]: current + actual,
      },
    },
  };
}

export function unlockOrUpgradeRole(state: GameState, roleId: RoleId): GameState {
  const roleDef = ROLES.find((r) => r.id === roleId)!;
  const cur = state.character.roles[roleId];
  if (!cur.unlocked) {
    if (state.balance < roleDef.unlockCost) return state;
    return {
      ...state,
      balance: state.balance - roleDef.unlockCost,
      character: {
        ...state.character,
        activeRole: roleId,
        roles: {
          ...state.character.roles,
          [roleId]: { unlocked: true, tier: 1 },
        },
      },
      news: [
        {
          id: uid('nw'),
          week: state.currentWeek,
          dateLabel: getWeekDateLabel(state.currentWeek),
          category: 'Player' as const,
          headline: `${state.character.name} officially expands into ${roleDef.name} role`,
          body: `Trade circles applaud the multi-hyphenate move unlocking new studio perks and higher earnings.`,
          impact: 'positive' as const,
        },
        ...state.news,
      ].slice(0, 60),
    };
  }

  if (cur.tier >= 5) return state;
  const cost = roleDef.upgradeCosts[cur.tier - 1];
  if (state.balance < cost) return state;
  return {
    ...state,
    balance: state.balance - cost,
    character: {
      ...state.character,
      roles: {
        ...state.character.roles,
        [roleId]: { unlocked: true, tier: cur.tier + 1 },
      },
    },
  };
}

export function acquireStudio(
  state: GameState,
  optionId: string,
  custom?: { name: string; hqCity: string; monogram: string; tagline: string }
): GameState {
  const opt = STUDIO_ACQUISITIONS.find((o) => o.id === optionId)!;
  if (state.balance < opt.price) return state;

  const newDepts = JSON.parse(JSON.stringify(INITIAL_DEPARTMENTS)) as GameState['studio']['departments'];
  (Object.keys(opt.deptLevels) as DepartmentId[]).forEach((d) => {
    newDepts[d].level = opt.deptLevels[d];
  });

  const studioName = optionId === 'found_custom' && custom?.name.trim() ? custom.name.trim() : opt.name;
  const hqCity = optionId === 'found_custom' && custom?.hqCity.trim() ? custom.hqCity.trim() : opt.hqCity;
  const monogram =
    optionId === 'found_custom' && custom?.monogram.trim()
      ? custom.monogram.trim().toUpperCase().slice(0, 3)
      : optionId === 'found_custom'
      ? getMonogram(studioName)
      : opt.monogram;
  const tagline = optionId === 'found_custom' && custom?.tagline.trim() ? custom.tagline.trim() : opt.tagline;

  const updatedMovies = state.movies.map((m) =>
    m.isPlayerMovie && m.stage !== 'library' ? { ...m, studioName } : m
  );

  return evaluateAchievements({
    ...state,
    balance: state.balance - opt.price,
    movies: updatedMovies,
    studio: {
      ...state.studio,
      owned: true,
      name: studioName,
      hqCity,
      monogram,
      tagline,
      prestige: opt.startPrestige,
      valuation: opt.price * 1.4,
      foundedWeek: state.currentWeek,
      departments: newDepts,
    },
    character: {
      ...state.character,
      roles: {
        ...state.character.roles,
        studio_head: state.character.roles.studio_head.unlocked
          ? state.character.roles.studio_head
          : { unlocked: true, tier: 1 },
      },
    },
    news: [
      {
        id: uid('nw'),
        week: state.currentWeek,
        dateLabel: getWeekDateLabel(state.currentWeek),
        category: 'Player' as const,
        headline: `${studioName} launches in ${hqCity} with ${formatMoney(opt.price, state.currencyMode)} landmark investment`,
        body: `${state.character.name} officially takes the studio lot live—ready to rival legacy Bollywood & Hollywood giants.`,
        impact: 'positive' as const,
      },
      ...state.news,
    ].slice(0, 60),
  });
}

export function upgradeDepartment(state: GameState, deptId: DepartmentId): GameState {
  if (!state.studio.owned) return state;
  const dept = state.studio.departments[deptId];
  if (dept.level >= 10) return state;
  const cost = getDepartmentUpgradeCost(state, deptId);
  if (state.balance < cost) return state;

  return {
    ...state,
    balance: state.balance - cost,
    studio: {
      ...state.studio,
      prestige: Math.min(100, state.studio.prestige + 2),
      valuation: state.studio.valuation + cost * 1.35,
      departments: {
        ...state.studio.departments,
        [deptId]: { ...dept, level: dept.level + 1 },
      },
    },
  };
}

export function expandCinemaRegion(state: GameState, regionId: RegionId, screensToAdd: number): GameState {
  const reg = state.cinemaRegions[regionId];
  const actual = Math.max(0, Math.min(screensToAdd, reg.maxScreens - reg.screensOwned));
  const cost = actual * reg.costPerScreen;
  if (actual <= 0 || state.balance < cost) return state;

  const newScreens = reg.screensOwned + actual;
  return evaluateAchievements({
    ...state,
    balance: state.balance - cost,
    cinemaRegions: {
      ...state.cinemaRegions,
      [regionId]: {
        ...reg,
        screensOwned: newScreens,
        marketShare: Number(((newScreens / reg.maxScreens) * 100).toFixed(1)),
      },
    },
    studio: {
      ...state.studio,
      valuation: state.studio.valuation + cost * 1.15,
    },
  });
}

export function upgradeImaxRegion(state: GameState, regionId: RegionId, count: number): GameState {
  const reg = state.cinemaRegions[regionId];
  const maxAdd = reg.screensOwned - reg.imaxScreens;
  const actual = Math.max(0, Math.min(count, maxAdd));
  const cost = actual * reg.imaxUpgradeCost;
  if (actual <= 0 || state.balance < cost) return state;

  return {
    ...state,
    balance: state.balance - cost,
    cinemaRegions: {
      ...state.cinemaRegions,
      [regionId]: {
        ...reg,
        imaxScreens: reg.imaxScreens + actual,
      },
    },
  };
}

export function placeDistributionBid(state: GameState, bidId: string, bidAmount: number): GameState {
  const item = state.distributionBids.find((b) => b.id === bidId);
  if (!item || item.status !== 'open' || bidAmount < item.minimumGuarantee || state.balance < bidAmount) {
    return state;
  }

  const producingBonus = state.character.skills.producing * 0.25;
  const screenBonus = Math.min(20, getTotalScreens(state) / 100);
  const ratio = bidAmount / item.minimumGuarantee;
  const winChance = Math.min(0.96, 0.35 + (ratio - 1) * 0.9 + (producingBonus + screenBonus) / 100);
  const won = Math.random() < winChance;

  const updated = state.distributionBids.map((b) =>
    b.id === bidId
      ? {
          ...b,
          playerBid: bidAmount,
          status: won ? ('won' as const) : ('lost' as const),
        }
      : b
  );

  return {
    ...state,
    balance: won ? state.balance - bidAmount : state.balance,
    distributionBids: updated,
    news: [
      {
        id: uid('nw'),
        week: state.currentWeek,
        dateLabel: getWeekDateLabel(state.currentWeek),
        category: (won ? 'Player' : 'Box Office') as NewsItem['category'],
        headline: won
          ? `${state.studio.name} wins global distribution rights for ${item.title}!`
          : `${item.studioName} rejects bid for ${item.title}, awards rights to rival distributor`,
        body: won
          ? `Minimum guarantee of ${formatMoney(bidAmount)} secured. Will collect ${item.feePercent}% fee when it hits theaters in ${Math.max(1, item.releaseWeek - state.currentWeek)} wks.`
          : `Higher producing skill, more cinema screens, or a stronger MG bid improves win odds.`,
        impact: (won ? 'positive' : 'negative') as NewsItem['impact'],
      },
      ...state.news,
    ].slice(0, 60),
  };
}

export function runPRCampaign(state: GameState, campaignId: string, selectedTag?: string): GameState {
  const def = PR_CAMPAIGNS.find((c) => c.id === campaignId);
  if (!def) return state;
  const readyWeek = state.social.cooldowns[campaignId] ?? 0;
  if (state.currentWeek < readyWeek) return state;

  const marketingLvl = state.studio.owned ? state.studio.departments.marketing.level : 1;
  const cost = Math.round(def.cost * (1 - (marketingLvl - 1) * 0.05));
  if (state.balance < cost) return state;

  const cloutMult = 1 + (state.character.skills.socialMedia / 100) * 2.1;
  const isViral = Math.random() < 0.22 + (state.character.skills.socialMedia / 100) * 0.28;
  const viralMult = isViral ? 1.85 : 1;
  const tagBoost = selectedTag ? 1.2 : 1;

  const followerGain = Math.round(def.followerGainBase * cloutMult * viralMult * tagBoost);
  const hypeGain = Math.round(def.hypeGainBase * (1 + (marketingLvl - 1) * 0.08) * (isViral ? 1.4 : 1));
  const tagUsed = selectedTag || state.social.hashtags[0]?.tag || '#PanIndia2026';

  const newPost = {
    id: uid('pst'),
    week: state.currentWeek,
    dateLabel: getWeekDateLabel(state.currentWeek),
    title: def.name,
    platform: def.platform,
    body: isViral
      ? `VIRAL HIT! "${def.name}" exploded worldwide on ${tagUsed}, trending #1 across India, Dubai, London & LA.`
      : `"${def.name}" rolled out smoothly on ${def.platform} anchored around ${tagUsed}.`,
    followerDelta: followerGain,
    hypeDelta: hypeGain,
    likes: Math.round(followerGain * (0.4 + Math.random() * 0.45)),
    hashtag: tagUsed,
    isViral,
  };

  // Boost active upcoming player movies' hype too
  const updatedMovies = state.movies.map((m) =>
    m.isPlayerMovie && m.stage !== 'library'
      ? { ...m, hype: Math.min(100, m.hype + Math.round(hypeGain * 0.55)) }
      : m
  );

  return {
    ...state,
    balance: state.balance - cost,
    movies: updatedMovies,
    character: {
      ...state.character,
      reputation: Math.min(100, state.character.reputation + def.reputationGain),
    },
    social: {
      ...state.social,
      followers: state.social.followers + followerGain,
      instagramFollowers: state.social.instagramFollowers + Math.round(followerGain * 0.52),
      xFollowers: state.social.xFollowers + Math.round(followerGain * 0.18),
      youtubeSubscribers: state.social.youtubeSubscribers + Math.round(followerGain * 0.22),
      fanclubMembers: state.social.fanclubMembers + Math.round(followerGain * 0.08),
      hype: Math.min(100, state.social.hype + hypeGain),
      sentiment: Math.min(100, state.social.sentiment + (isViral ? 4 : 1)),
      posts: [newPost, ...state.social.posts].slice(0, 25),
      cooldowns: {
        ...state.social.cooldowns,
        [campaignId]: state.currentWeek + def.cooldownWeeks,
      },
      lifetimeViralHits: state.social.lifetimeViralHits + (isViral ? 1 : 0),
    },
  };
}

export function boostHashtag(state: GameState, tagId: string): GameState {
  const cost = 750_000;
  if (state.balance < cost) return state;
  const target = state.social.hashtags.find((t) => t.id === tagId);
  if (!target || target.boostedByPlayer) return state;

  return {
    ...state,
    balance: state.balance - cost,
    social: {
      ...state.social,
      hype: Math.min(100, state.social.hype + 8),
      followers: state.social.followers + 180_000,
      hashtags: state.social.hashtags.map((t) =>
        t.id === tagId ? { ...t, heat: Math.min(100, t.heat + 22), boostedByPlayer: true } : t
      ),
    },
  };
}

export interface CreateMovieInput {
  title: string;
  logline: string;
  language: LanguageId;
  genre: GenreId;
  budget: number;
  marketingSpend: number;
  leadActorId: string; // 'player' or TalentPerson.id
  directorId: string; // 'player' or TalentPerson.id
  releaseStrategy: ReleaseStrategyId;
  selfDistributed: boolean;
  musicAlbumLaunch: boolean;
  premiereBlitz: boolean;
  certification?: CertificationId;
  runtimeMins?: number;
  franchiseName?: string;
  franchisePart?: number;
}

export function launchMovieProduction(state: GameState, input: CreateMovieInput): GameState {
  const activeCount = state.movies.filter((m) => m.isPlayerMovie && m.stage !== 'library').length;
  if (activeCount >= getMaxConcurrentMovies(state)) return state;

  const genre = GENRES[input.genre];
  const strat = RELEASE_STRATEGIES[input.releaseStrategy];
  const cert = CERTIFICATIONS.find((c) => c.id === (input.certification ?? 'UA')) ?? CERTIFICATIONS[1];
  const setsLvl = state.studio.owned ? state.studio.departments.sets.level : 1;
  const vfxLvl = state.studio.owned ? state.studio.departments.vfx.level : 1;
  const castingLvl = state.studio.owned ? state.studio.departments.casting.level : 1;
  const soundLvl = state.studio.owned ? state.studio.departments.sound.level : 1;

  const leadIsPlayer = input.leadActorId === 'player';
  const directorIsPlayer = input.directorId === 'player';
  const leadTalent = TALENT_ROSTER.find((t) => t.id === input.leadActorId);
  const dirTalent = TALENT_ROSTER.find((t) => t.id === input.directorId);

  const talentDiscount = 1 - (castingLvl - 1) * 0.06;
  const leadFee = leadIsPlayer ? 0 : Math.round((leadTalent?.fee ?? 0) * talentDiscount);
  const dirFee = directorIsPlayer ? 0 : Math.round((dirTalent?.fee ?? 0) * talentDiscount);

  const effectiveBudget = Math.round(input.budget * (1 - (setsLvl - 1) * 0.04));
  const albumCost = input.musicAlbumLaunch ? Math.round(Math.max(2_000_000, input.budget * 0.05)) : 0;
  const blitzCost = input.premiereBlitz ? 8_000_000 : 0;
  const totalUpfront = effectiveBudget + input.marketingSpend + leadFee + dirFee + strat.cost + albumCost + blitzCost;

  if (state.balance < totalUpfront) return state;

  const shootWeeks = Math.max(2, Math.round(genre.shootWeeks * (1 - (setsLvl - 1) * 0.04)));
  const postWeeks = Math.max(1, Math.round(genre.postWeeks * (1 - (vfxLvl - 1) * 0.06)));
  const preWeeks = 2;

  // Quality calculation from skills, talent, studio departments, certification
  const actingScore = leadIsPlayer
    ? 38 + state.character.skills.acting * 0.56 + (state.character.roles.actor.tier * 2.5)
    : (leadTalent?.craftScore ?? 75);
  const dirScore = directorIsPlayer
    ? 38 + state.character.skills.directing * 0.56 + (state.character.roles.director.unlocked ? state.character.roles.director.tier * 3 : 0)
    : (dirTalent?.craftScore ?? 78);
  const scriptScore = 36 + state.character.skills.scriptwriting * 0.58;
  const actionBonus = (state.character.skills.action / 100) * 18 * genre.actionSensitivity;
  const vfxBonus = ((vfxLvl - 1) * 2.5) * genre.vfxSensitivity;
  const castChemBonus = (castingLvl - 1) * 1.4;
  const genreMatchBonus =
    (!leadIsPlayer && leadTalent?.specialty === input.genre ? 6 : 0) +
    (!directorIsPlayer && dirTalent?.specialty === input.genre ? 7 : 0);
  const budgetAmbitionBonus = Math.min(10, Math.log10(Math.max(1, input.budget / 2_000_000)) * 5);

  const qualityRaw =
    actingScore * 0.25 +
    dirScore * 0.28 +
    scriptScore * 0.22 +
    (50 + actionBonus + vfxBonus + castChemBonus + genreMatchBonus + budgetAmbitionBonus) * 0.25 +
    cert.criticBonus;
  const qualityScore = Math.max(32, Math.min(98, Math.round(qualityRaw + (Math.random() * 10 - 5))));

  const isSequel = Boolean(input.franchisePart && input.franchisePart > 1);
  const leadStarPower = leadIsPlayer
    ? 45 + state.character.skills.acting * 0.25 + state.character.skills.socialMedia * 0.3
    : (leadTalent?.starPower ?? 70);
  const mktRatio = Math.min(35, (input.marketingSpend / Math.max(1, input.budget)) * 85);
  const initialHype = Math.min(
    100,
    Math.round(
      26 +
        leadStarPower * 0.22 +
        mktRatio +
        state.social.hype * 0.18 +
        (input.premiereBlitz ? 14 : 0) +
        (input.musicAlbumLaunch ? 6 + soundLvl : 0) +
        (isSequel ? 18 : 0)
    )
  );

  const newMovie: MovieRecord = {
    id: uid('mv_pl'),
    title: input.title.trim() || 'Untitled Masterpiece',
    logline: input.logline.trim() || `An ambitious ${genre.name.toLowerCase()} event film from ${state.studio.name}.`,
    studioId: 'player',
    studioName: state.studio.owned ? state.studio.name : `${state.character.name} Films`,
    isPlayerMovie: true,
    origin: input.language === 'English' ? 'Hollywood' : 'Bollywood',
    language: input.language,
    genre: input.genre,
    releaseStrategy: input.releaseStrategy,
    budget: effectiveBudget,
    marketingSpend: input.marketingSpend + strat.cost + albumCost + blitzCost,
    leadActorName: leadIsPlayer ? `${state.character.name} (You)` : (leadTalent?.name ?? 'Star'),
    leadIsPlayer,
    directorName: directorIsPlayer ? `${state.character.name} (You)` : (dirTalent?.name ?? 'Director'),
    directorIsPlayer,
    selfDistributed: input.selfDistributed,
    musicAlbumLaunch: input.musicAlbumLaunch,
    premiereBlitz: input.premiereBlitz,
    stage: 'pre_production',
    startWeek: state.currentWeek,
    releaseWeek: state.currentWeek + preWeeks + shootWeeks + postWeeks,
    stageWeeksTotal: preWeeks,
    stageWeeksDone: 0,
    theatricalWeek: 0,
    qualityScore,
    criticScore: 0,
    audienceScore: 0,
    hype: initialHype,
    domesticGross: 0,
    overseasGross: 0,
    worldwideGross: 0,
    musicStreamingRevenue: 0,
    ottDealRevenue: 0,
    distributorFeePaid: 0,
    netProfit: -totalUpfront,
    weeklyHistory: [],
    awards: [],
    yearReleased: getYearFromWeek(state.currentWeek + preWeeks + shootWeeks + postWeeks),
    certification: cert.id,
    runtimeMins: input.runtimeMins ?? 148,
    franchiseName: input.franchiseName,
    franchisePart: input.franchisePart,
  };

  return evaluateAchievements({
    ...state,
    balance: state.balance - totalUpfront,
    movies: [newMovie, ...state.movies],
    news: [
      {
        id: uid('nw'),
        week: state.currentWeek,
        dateLabel: getWeekDateLabel(state.currentWeek),
        category: 'Player' as const,
        headline: isSequel
          ? `SEQUEL GREENLIT: "${newMovie.title}" returns to theaters!`
          : `GREENLIT: "${newMovie.title}" announced with ${formatMoney(effectiveBudget, state.currencyMode)} budget`,
        body: `${newMovie.leadActorName} stars, directed by ${newMovie.directorName}. Strategy: ${strat.name} (${cert.label}). Targeting ${getWeekDateLabel(newMovie.releaseWeek)}.`,
        impact: 'positive' as const,
      },
      ...state.news,
    ].slice(0, 60),
  });
}

export function resolveMovieDecision(state: GameState, movieId: string, optionId: string): GameState {
  const movie = state.movies.find((m) => m.id === movieId);
  if (!movie || !movie.pendingDecision) return state;
  const opt = movie.pendingDecision.options.find((o) => o.id === optionId);
  if (!opt) return state;

  let cashDelta = -opt.cost;
  let ottAdd = 0;
  let soldToOtt = movie.soldToOtt;
  if (opt.streamingOffer) {
    cashDelta += opt.streamingOffer;
    ottAdd = opt.streamingOffer;
    soldToOtt = true;
  }

  return {
    ...state,
    balance: state.balance + cashDelta,
    character: {
      ...state.character,
      reputation: Math.max(0, Math.min(100, state.character.reputation + opt.reputationDelta)),
    },
    movies: state.movies.map((m) => {
      if (m.id !== movieId) return m;
      return {
        ...m,
        hype: Math.max(0, Math.min(100, m.hype + opt.hypeDelta)),
        qualityScore: Math.max(25, Math.min(100, m.qualityScore + opt.qualityDelta)),
        stageWeeksTotal: Math.max(1, m.stageWeeksTotal + opt.weeksDelta),
        releaseWeek: m.releaseWeek + opt.weeksDelta,
        ottDealRevenue: m.ottDealRevenue + ottAdd,
        soldToOtt,
        netProfit: m.netProfit + cashDelta,
        pendingDecision: undefined,
      };
    }),
  };
}

function maybeCreateDecisionEvent(movie: MovieRecord): MovieDecisionEvent | undefined {
  if (movie.pendingDecision || Math.random() > 0.28) return undefined;
  const templates: MovieDecisionEvent[] = [
    {
      id: uid('dec'),
      movieId: movie.id,
      title: 'Viral On-Set Still Leaked!',
      summary: `A dramatic action still from "${movie.title}" just leaked on X and Instagram, racking up 18M views in 4 hours.`,
      options: [
        {
          id: 'ride',
          label: 'Lean In & Release Official Poster',
          description: 'Turn the leak into a planned hype wave.',
          cost: 1_500_000,
          hypeDelta: 15,
          qualityDelta: 0,
          weeksDelta: 0,
          reputationDelta: 2,
        },
        {
          id: 'reshoot',
          label: 'Rework Sequence for Extra Surprise',
          description: 'Keep climax secret & polish the scene.',
          cost: 4_000_000,
          hypeDelta: 4,
          qualityDelta: 5,
          weeksDelta: 1,
          reputationDelta: 3,
        },
      ],
    },
    {
      id: uid('dec'),
      movieId: movie.id,
      title: 'Global OTT Platform Pre-Buyout Offer',
      summary: `A major streaming giant offered a direct buyout/early digital license for "${movie.title}".`,
      options: [
        {
          id: 'accept_ott',
          label: `Accept ${formatMoney(Math.round(movie.budget * 0.52))} Streaming Advance`,
          description: 'Locks guaranteed cash upfront while keeping theatrical release.',
          cost: 0,
          hypeDelta: 4,
          qualityDelta: 0,
          weeksDelta: 0,
          reputationDelta: 2,
          streamingOffer: Math.round(movie.budget * 0.52),
        },
        {
          id: 'hold',
          label: 'Hold Rights for Bigger Post-Release Bid',
          description: 'Risky, but blockbusters earn far more after theatrical.',
          cost: 0,
          hypeDelta: 6,
          qualityDelta: 1,
          weeksDelta: 0,
          reputationDelta: 1,
        },
      ],
    },
    {
      id: uid('dec'),
      movieId: movie.id,
      title: 'Upgrade Climax with Practical Stunts & Atmos',
      summary: `The stunt team pitched an audacious practical sequence for "${movie.title}" that could dominate IMAX buzz.`,
      options: [
        {
          id: 'upgrade',
          label: 'Approve Extended Set-Piece',
          description: 'Boosts quality & audience hype substantially.',
          cost: 6_500_000,
          hypeDelta: 12,
          qualityDelta: 8,
          weeksDelta: 1,
          reputationDelta: 4,
        },
        {
          id: 'skip',
          label: 'Stay On Schedule & Budget',
          description: 'Keep release date locked without extra spend.',
          cost: 0,
          hypeDelta: 0,
          qualityDelta: 0,
          weeksDelta: 0,
          reputationDelta: 0,
        },
      ],
    },
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

export function advanceWeeks(inputState: GameState, numWeeks = 1): GameState {
  let state = inputState;
  for (let i = 0; i < numWeeks; i++) {
    state = stepOneWeek(state);
  }
  return state;
}

function stepOneWeek(state: GameState): GameState {
  const nextWeek = state.currentWeek + 1;
  const dateLabel = getWeekDateLabel(nextWeek);
  const year = getYearFromWeek(nextWeek);

  let balance = state.balance;
  let boxOfficeIn = 0;
  let exhibitionIn = 0;
  let musicIn = 0;
  let distributionIn = 0;
  let expensesOut = 0;
  const newHeadlines: NewsItem[] = [];

  // 1. Cinema Chains Exhibition Revenue across all 8 regions
  const distTier = state.character.roles.distributor.unlocked ? state.character.roles.distributor.tier : 0;
  const distYieldMult = 1 + distTier * 0.07;
  const playerTheatricalCount = state.movies.filter((m) => m.isPlayerMovie && m.stage === 'theatrical').length;
  const synergyMult = playerTheatricalCount > 0 ? 1.25 : 1.0;

  const updatedRegions = { ...state.cinemaRegions };
  (Object.keys(updatedRegions) as RegionId[]).forEach((rid) => {
    const r = updatedRegions[rid];
    const normalScreens = r.screensOwned - r.imaxScreens;
    const weeklySeatsPerScreen = 28 * 180; // 28 shows/wk * 180 seats avg
    const revNormal = normalScreens * weeklySeatsPerScreen * r.baseOccupancy * r.avgTicketPrice * 0.09; // net studio/exhibitor margin share
    const revImax = r.imaxScreens * weeklySeatsPerScreen * Math.min(0.92, r.baseOccupancy + 0.14) * r.avgTicketPrice * 1.65 * 0.11;
    const weeklyRev = Math.round((revNormal + revImax) * distYieldMult * synergyMult);
    exhibitionIn += weeklyRev;
    updatedRegions[rid] = {
      ...r,
      weeklyRevenue: weeklyRev,
      totalRevenue: r.totalRevenue + weeklyRev,
    };
  });

  // 2. Studio Music Label & Library passive income + light overhead
  let studio = { ...state.studio };
  if (studio.owned) {
    const soundLvl = studio.departments.sound.level;
    const musicLabelIncome = Math.round(soundLvl * 2_200_000 * (1 + studio.prestige / 180));
    const libraryCount = state.movies.filter((m) => m.isPlayerMovie && m.stage === 'library').length;
    const catalogIncome = libraryCount * 850_000;
    musicIn += musicLabelIncome + catalogIncome;

    const deptSum = (Object.keys(studio.departments) as DepartmentId[]).reduce(
      (s, k) => s + studio.departments[k].level,
      0
    );
    const overhead = deptSum * 650_000;
    expensesOut += overhead;
    studio = {
      ...studio,
      musicRevenueTotal: studio.musicRevenueTotal + musicLabelIncome,
      catalogRevenueTotal: studio.catalogRevenueTotal + catalogIncome,
    };
  }

  // 2b. Subsidiary profits from acquired rival studios!
  let rivals = [...state.rivals];
  const ownedSubsidiaries = rivals.filter((r) => r.acquiredByPlayer);
  ownedSubsidiaries.forEach((sub) => {
    const subIncome = Math.round(sub.netWorth * 0.0045);
    distributionIn += subIncome;
  });

  // 3. Rival movie releases from live upcomingRivals schedule (zero duplicate titles!)
  let movies = [...state.movies];
  const existingTitles = new Set(movies.map((m) => m.title.toLowerCase()));
  let upcomingRivals = [...(state.upcomingRivals ?? [])];
  const dueRivals = upcomingRivals.filter((u) => u.week <= nextWeek);
  upcomingRivals = upcomingRivals.filter((u) => u.week > nextWeek);

  dueRivals.forEach((u) => {
    const rivalIdx = rivals.findIndex((r) => r.id === u.studioId);
    if (rivalIdx === -1) return;
    const rival = rivals[rivalIdx];
    const g = GENRES[u.genre];
    const isH = rival.origin === 'Hollywood';
    const budget = isH
      ? Math.round((75 + Math.random() * 195) * 1_000_000)
      : Math.round((16 + Math.random() * 68) * 1_000_000);
    const fest = getFestiveWindow(nextWeek);
    const mult = (1.1 + Math.random() * 2.7) * (rival.prestige / 82) * (fest ? fest.boost : 1);
    const ww = Math.round(budget * mult);
    const dom = Math.round(ww * (isH ? 0.08 + Math.random() * 0.08 : g.indiaShare));
    const ov = ww - dom;
    const critic = Math.max(48, Math.min(96, Math.round(62 + Math.random() * 30)));

    const rivMovie: MovieRecord = {
      id: uid('mv_riv'),
      title: u.title,
      logline: `${rival.name} releases a major ${g.name.toLowerCase()} contender across global territories.`,
      studioId: rival.id,
      studioName: rival.acquiredByPlayer ? `${rival.name} (Sub.)` : rival.name,
      isPlayerMovie: false,
      origin: rival.origin,
      language: isH ? 'English' : 'Hindi',
      genre: u.genre,
      releaseStrategy: isH ? 'worldwide' : 'pan_india',
      budget,
      marketingSpend: budget * 0.28,
      leadActorName: isH ? 'Elena Mercer' : 'Raghav Malhotra',
      leadIsPlayer: false,
      directorName: isH ? 'Christopher Sterling' : 'S.S. Rajaditya',
      directorIsPlayer: false,
      selfDistributed: true,
      musicAlbumLaunch: !isH,
      premiereBlitz: true,
      stage: 'library',
      startWeek: nextWeek - 10,
      releaseWeek: nextWeek,
      stageWeeksTotal: 10,
      stageWeeksDone: 10,
      theatricalWeek: 8,
      qualityScore: critic,
      criticScore: critic,
      audienceScore: Math.min(98, critic + Math.floor(Math.random() * 10 - 2)),
      hype: u.hype,
      domesticGross: dom,
      overseasGross: ov,
      worldwideGross: ww,
      musicStreamingRevenue: isH ? 5_000_000 : 14_000_000,
      ottDealRevenue: budget * 0.6,
      distributorFeePaid: 0,
      netProfit: ww * 0.45 - budget,
      verdict: computeVerdict(ww, budget * 1.25),
      weeklyHistory: [],
      awards: [],
      yearReleased: year,
      festiveLabel: fest?.label,
    };
    movies = [rivMovie, ...movies];
    existingTitles.add(u.title.toLowerCase());
    rivals[rivalIdx] = {
      ...rival,
      totalBoxOffice: rival.totalBoxOffice + ww,
      filmsReleased: rival.filmsReleased + 1,
      netWorth: rival.netWorth + Math.round(Math.max(0, rivMovie.netProfit) * 0.6),
    };
    newHeadlines.push({
      id: uid('nw'),
      week: nextWeek,
      dateLabel,
      category: ww >= 500_000_000 ? 'Box Office' : rival.origin,
      headline: `${rival.name}'s "${u.title}" grosses ${formatMoney(ww, state.currencyMode)} worldwide`,
      body: `India Net: ${formatMoney(dom, state.currencyMode)} · Overseas: ${formatMoney(ov, state.currencyMode)} · Critics: ${critic}/100 (${rivMovie.verdict}).`,
      impact: 'neutral' as const,
    });
  });

  if (upcomingRivals.length < 4) {
    const activeRivals = rivals.filter((r) => !r.acquiredByPlayer);
    if (activeRivals.length > 0) {
      const furthestWeek = upcomingRivals.reduce((mx, u) => Math.max(mx, u.week), nextWeek);
      const pick = activeRivals[Math.floor(Math.random() * activeRivals.length)];
      const title = pickUniqueRivalTitle(pick.id, new Set([...existingTitles, ...upcomingRivals.map((x) => x.title.toLowerCase())]));
      const gKeys = Object.keys(GENRES) as GenreId[];
      upcomingRivals.push({
        id: uid('upr'),
        week: furthestWeek + 3,
        title,
        studioId: pick.id,
        studioName: pick.name,
        origin: pick.origin,
        genre: gKeys[Math.floor(Math.random() * gKeys.length)],
        hype: 64 + Math.floor(Math.random() * 32),
      });
    }
  }

  // 4. Advance player's won distribution bids
  let distributionBids = state.distributionBids.map((b) => {
    if (b.status === 'won' && nextWeek >= b.releaseWeek) {
      const actualWW = Math.round(b.projectedWorldwide * (0.78 + Math.random() * 0.56));
      const prodTier = state.character.roles.producer.unlocked ? state.character.roles.producer.tier : 0;
      const comm = Math.round(actualWW * (b.feePercent / 100) * (1 + prodTier * 0.04));
      distributionIn += comm;
      newHeadlines.push({
        id: uid('nw'),
        week: nextWeek,
        dateLabel,
        category: 'Player' as const,
        headline: `Distribution payday: "${b.title}" earns you ${formatMoney(comm)} commission`,
        body: `Global run hit ${formatMoney(actualWW)} (${b.feePercent}% fee collected via your distribution arm).`,
        impact: 'positive' as const,
      });
      return {
        ...b,
        status: 'released' as const,
        actualWorldwide: actualWW,
        commissionEarned: comm,
      };
    }
    return b;
  });

  const openBidsCount = distributionBids.filter((b) => b.status === 'open').length;
  if (openBidsCount < 3) {
    distributionBids = [...makeDistributionBids(nextWeek, 4 - openBidsCount), ...distributionBids].slice(0, 14);
  }

  // 5. Advance player movies through lifecycle
  let pendingModalMovieId = state.pendingModalMovieId ?? null;
  let careerEarningsAdd = 0;

  movies = movies.map((m) => {
    if (!m.isPlayerMovie || m.stage === 'library') return m;

    if (m.stage === 'pre_production' || m.stage === 'shooting' || m.stage === 'post_production') {
      const done = m.stageWeeksDone + 1;
      const maybeEvent = done < m.stageWeeksTotal ? maybeCreateDecisionEvent(m) : undefined;
      if (done < m.stageWeeksTotal) {
        return { ...m, stageWeeksDone: done, pendingDecision: maybeEvent || m.pendingDecision };
      }

      // Transition stage
      const g = GENRES[m.genre];
      const setsLvl = studio.owned ? studio.departments.sets.level : 1;
      const vfxLvl = studio.owned ? studio.departments.vfx.level : 1;

      if (m.stage === 'pre_production') {
        return {
          ...m,
          stage: 'shooting' as const,
          stageWeeksDone: 0,
          stageWeeksTotal: Math.max(2, Math.round(g.shootWeeks * (1 - (setsLvl - 1) * 0.04))),
        };
      }
      if (m.stage === 'shooting') {
        return {
          ...m,
          stage: 'post_production' as const,
          stageWeeksDone: 0,
          stageWeeksTotal: Math.max(1, Math.round(g.postWeeks * (1 - (vfxLvl - 1) * 0.06))),
        };
      }
      // Post-production done -> RELEASE IN THEATERS!
      const critic = Math.max(28, Math.min(99, Math.round(m.qualityScore + (Math.random() * 8 - 4))));
      const audience = Math.max(30, Math.min(99, Math.round(m.qualityScore + (Math.random() * 10 - 2))));
      const socialMult = getSocialOpeningMultiplier(state.character.skills.socialMedia, m.hype);
      const mktLvl = studio.owned ? studio.departments.marketing.level : 1;
      const mktBonus = 1 + (mktLvl - 1) * 0.07;
      const strat = RELEASE_STRATEGIES[m.releaseStrategy];
      const actorTier = m.leadIsPlayer ? state.character.roles.actor.tier : 0;
      const rolePull = 1 + actorTier * 0.05;

      // Check clash with rival movie same week
      const clashMovie = movies.find((rm) => !rm.isPlayerMovie && rm.releaseWeek === nextWeek);
      const clashMult = clashMovie ? 0.88 : 1.0;

      // Festive release window bonus (Diwali, Eid, Sankranti, Christmas, etc.)
      const fest = getFestiveWindow(nextWeek);
      const festMult = fest ? fest.boost : 1.0;

      // Genre trend radar multiplier
      const trendMult = state.genreTrends?.[m.genre]?.multiplier ?? 1.0;

      // Certification audience multiplier
      const certMeta = CERTIFICATIONS.find((c) => c.id === (m.certification ?? 'UA')) ?? CERTIFICATIONS[1];

      // Franchise / sequel multiplier (+18% per sequel installment!)
      const seqMult = m.franchisePart && m.franchisePart > 1 ? 1 + Math.min(0.72, (m.franchisePart - 1) * 0.18) : 1.0;

      const baseOpeningTotal = m.budget * g.baseMultiple * 0.42 * (0.65 + (critic + audience) / 210);
      const openWW =
        baseOpeningTotal *
        socialMult *
        mktBonus *
        strat.openingBoost *
        rolePull *
        clashMult *
        festMult *
        trendMult *
        certMeta.audienceMult *
        seqMult;
      const domShare = Math.min(0.84, Math.max(0.22, g.indiaShare * (strat.domesticMult / (strat.domesticMult + strat.overseasMult) * 1.95)));
      const wkDom = Math.round(openWW * domShare);
      const wkOv = Math.round(openWW * (1 - domShare));
      const wkTotal = wkDom + wkOv;

      // Distributor fee vs 100% self-distributed net!
      const chainBonus = 1 + Math.min(0.24, getTotalScreens(state) / 4000);
      const grossCut = m.selfDistributed ? 0.56 * chainBonus : 0.44;
      const distFee = m.selfDistributed ? 0 : Math.round(wkTotal * 0.2 * 0.56);
      const playerTake = Math.round(wkTotal * grossCut);
      boxOfficeIn += playerTake;
      careerEarningsAdd += playerTake;

      // Launch Music Album royalties + Chart Peak if enabled
      let musicRev = 0;
      let soundtrackPeak: string | undefined;
      if (m.musicAlbumLaunch) {
        const sLvl = studio.owned ? studio.departments.sound.level : 1;
        musicRev = Math.round(m.budget * 0.14 * g.musicBoost * (1 + (sLvl - 1) * 0.22));
        musicIn += musicRev;
        soundtrackPeak = SOUNDTRACK_PEAKS[Math.min(SOUNDTRACK_PEAKS.length - 1, Math.floor(Math.random() * SOUNDTRACK_PEAKS.length))];
      }

      const extras = [
        fest ? fest.label : null,
        seqMult > 1 ? `Sequel +${Math.round((seqMult - 1) * 100)}%` : null,
        clashMovie ? `Clash vs ${clashMovie.title}` : null,
      ].filter(Boolean);

      newHeadlines.push({
        id: uid('nw'),
        week: nextWeek,
        dateLabel,
        category: clashMovie ? 'Clash' : 'Box Office',
        headline: `OPENING BLAST: "${m.title}" opens to ${formatMoney(wkTotal, state.currencyMode)} worldwide!`,
        body: `India Net: ${formatMoney(wkDom, state.currencyMode)} · Overseas: ${formatMoney(wkOv, state.currencyMode)} · Social ${socialMult.toFixed(2)}×${extras.length ? ` · ${extras.join(' · ')}` : ''}`,
        impact: 'positive' as const,
      });

      return {
        ...m,
        stage: 'theatrical' as const,
        releaseWeek: nextWeek,
        yearReleased: year,
        theatricalWeek: 1,
        criticScore: critic,
        audienceScore: audience,
        domesticGross: wkDom,
        overseasGross: wkOv,
        worldwideGross: wkTotal,
        musicStreamingRevenue: musicRev,
        soundtrackPeak,
        distributorFeePaid: distFee,
        netProfit: m.netProfit + playerTake + musicRev,
        clashWith: clashMovie?.title,
        festiveLabel: fest?.label,
        weeklyHistory: [{ week: 1, domestic: wkDom, overseas: wkOv, worldwide: wkTotal }],
        pendingDecision: undefined,
      };
    }

    // Theatrical weeks 2..8
    const tw = m.theatricalWeek + 1;
    const g = GENRES[m.genre];
    const strat = RELEASE_STRATEGIES[m.releaseStrategy];
    const scriptLegs = 1 + (state.character.skills.scriptwriting / 100) * 0.18;
    const decay = Math.min(0.84, Math.max(0.36, 0.52 + (m.audienceScore - 65) / 140) * Math.min(1.18, strat.legsBonus) * scriptLegs);
    const prev = m.weeklyHistory[m.weeklyHistory.length - 1] || { domestic: 0, overseas: 0, worldwide: 0 };
    const wkDom = Math.round(prev.domestic * decay);
    const wkOv = Math.round(prev.overseas * decay * 1.03);
    const wkTotal = wkDom + wkOv;

    const chainBonus = 1 + Math.min(0.24, getTotalScreens(state) / 4000);
    const grossCut = m.selfDistributed ? 0.54 * chainBonus : 0.42;
    const distFee = m.selfDistributed ? 0 : Math.round(wkTotal * 0.2 * 0.54);
    const playerTake = Math.round(wkTotal * grossCut);
    boxOfficeIn += playerTake;
    careerEarningsAdd += playerTake;

    let ottAdd = 0;
    let movedToLibrary = false;
    if (tw >= 8) {
      movedToLibrary = true;
      const prodTier = state.character.roles.producer.unlocked ? state.character.roles.producer.tier : 0;
      const ottMult = 0.26 + (m.criticScore + m.audienceScore) / 450 + prodTier * 0.05;
      ottAdd = m.soldToOtt ? Math.round((m.worldwideGross + wkTotal) * 0.08) : Math.round((m.worldwideGross + wkTotal) * ottMult);
      distributionIn += ottAdd;
      careerEarningsAdd += ottAdd;
      pendingModalMovieId = m.id;
    }

    const totalDom = m.domesticGross + wkDom;
    const totalOv = m.overseasGross + wkOv;
    const totalWW = totalDom + totalOv;
    const totalCost = m.budget + m.marketingSpend;
    const verdict = computeVerdict(totalWW, totalCost);

    if (movedToLibrary) {
      studio = {
        ...studio,
        prestige: Math.min(100, studio.prestige + (verdict.includes('Blockbuster') ? 4 : verdict === 'Super Hit' ? 2 : 0)),
      };
      newHeadlines.push({
        id: uid('nw'),
        week: nextWeek,
        dateLabel,
        category: 'Streaming' as const,
        headline: `"${m.title}" concludes run as ${verdict} (${formatMoney(totalWW)}) + ${formatMoney(ottAdd)} OTT deal`,
        body: `Total Profit: ${formatMoney(m.netProfit + playerTake + ottAdd)}. Secured global streaming licensing deal.`,
        impact: m.netProfit + playerTake + ottAdd >= 0 ? 'positive' : 'negative',
      });
    }

    return {
      ...m,
      stage: movedToLibrary ? ('library' as const) : ('theatrical' as const),
      theatricalWeek: tw,
      domesticGross: totalDom,
      overseasGross: totalOv,
      worldwideGross: totalWW,
      ottDealRevenue: m.ottDealRevenue + ottAdd,
      distributorFeePaid: m.distributorFeePaid + distFee,
      netProfit: m.netProfit + playerTake + ottAdd,
      verdict: movedToLibrary ? verdict : undefined,
      weeklyHistory: [...m.weeklyHistory, { week: tw, domestic: wkDom, overseas: wkOv, worldwide: wkTotal }],
    };
  });

  // 6. Annual Awards Ceremony (at end of every 48-week year)
  let lastAwardsYear = state.lastAwardsYear;
  let awardsCount = state.character.awardsCount;
  if (year > lastAwardsYear + 1 || (nextWeek > 0 && nextWeek % 48 === 0)) {
    const awardYear = nextWeek % 48 === 0 ? year - 1 : year - 1;
    if (awardYear > lastAwardsYear) {
      lastAwardsYear = awardYear;
      const eligible = movies.filter((m) => m.isPlayerMovie && m.stage !== 'pre_production' && m.stage !== 'shooting' && m.criticScore >= 78);
      if (eligible.length > 0) {
        const best = eligible.sort((a, b) => b.criticScore - a.criticScore)[0];
        const newAwards: AwardRecord[] = [];
        if (best.criticScore >= 80) {
          newAwards.push({
            id: uid('aw'),
            year: awardYear,
            body: best.origin === 'Bollywood' ? 'Filmfare Awards' : 'BAFTA',
            category: best.directorIsPlayer ? 'Best Director' : 'Best Film',
            movieTitle: best.title,
            recipient: best.directorIsPlayer ? state.character.name : best.studioName,
          });
        }
        if (best.criticScore >= 88) {
          newAwards.push({
            id: uid('aw'),
            year: awardYear,
            body: 'Academy Awards (Oscars)',
            category: 'Best International / Visual Feature',
            movieTitle: best.title,
            recipient: state.character.name,
          });
        }
        if (best.criticScore >= 84 && best.origin === 'Bollywood') {
          newAwards.push({
            id: uid('aw'),
            year: awardYear,
            body: 'National Film Awards',
            category: 'Best Popular Film Providing Wholesome Entertainment',
            movieTitle: best.title,
            recipient: best.studioName,
          });
        }
        if (newAwards.length > 0) {
          awardsCount += newAwards.length;
          studio = {
            ...studio,
            prestige: Math.min(100, studio.prestige + newAwards.length * 3),
            awards: [...newAwards, ...studio.awards],
          };
          movies = movies.map((m) =>
            m.id === best.id ? { ...m, awards: [...m.awards, ...newAwards.map((a) => `${a.body} (${awardYear})`)] } : m
          );
          newHeadlines.push({
            id: uid('nw'),
            week: nextWeek,
            dateLabel,
            category: 'Awards' as const,
            headline: `AWARDS SWEEP: "${best.title}" wins ${newAwards.length} major trophy/trophies for ${awardYear}!`,
            body: newAwards.map((a) => `${a.body}: ${a.category}`).join(' · '),
            impact: 'positive' as const,
          });
        }
      }
    }
  }

  // 7. Ambient 2026 Industry News every 2 weeks
  if (nextWeek % 2 === 0 && newHeadlines.length === 0) {
    const tpl = NEWS_2026_TEMPLATES[Math.floor(Math.random() * NEWS_2026_TEMPLATES.length)];
    newHeadlines.push({
      id: uid('nw'),
      week: nextWeek,
      dateLabel,
      category: tpl.category,
      headline: tpl.headline,
      body: tpl.body,
      impact: 'neutral' as const,
    });
  }

  // 8. Refresh trending hashtags gently & passive social follower drip
  const hashtags = state.social.hashtags.map((t) => {
    if (nextWeek >= t.expiresWeek) {
      const pool = INITIAL_HASHTAG_POOL[Math.floor(Math.random() * INITIAL_HASHTAG_POOL.length)];
      return {
        id: uid('tag'),
        tag: pool.tag,
        category: pool.category,
        heat: 55 + Math.floor(Math.random() * 40),
        boostedByPlayer: false,
        expiresWeek: nextWeek + 4 + Math.floor(Math.random() * 4),
      };
    }
    return { ...t, heat: Math.max(25, Math.min(100, t.heat + Math.floor(Math.random() * 11 - 5))) };
  });

  const passiveFollowers = Math.round(
    (18_000 + state.character.skills.socialMedia * 900) * (playerTheatricalCount > 0 ? 3.2 : 1)
  );
  const netCashDelta = boxOfficeIn + exhibitionIn + musicIn + distributionIn - expensesOut;
  balance += netCashDelta;

  const entry = {
    week: nextWeek,
    dateLabel,
    boxOfficeIn,
    exhibitionIn,
    musicIn,
    distributionIn,
    expensesOut,
    cashEnd: balance,
  };

  const prevRev = state.revenueBreakdown ?? { boxOffice: 0, exhibition: 0, music: 0, distribution: 0 };
  const genreTrends =
    nextWeek > 0 && nextWeek % 12 === 0
      ? generateGenreTrends()
      : state.genreTrends ?? generateGenreTrends();

  const preExpansionState: GameState = {
    ...state,
    currentWeek: nextWeek,
    balance,
    character: {
      ...state.character,
      awardsCount,
      careerEarnings: state.character.careerEarnings + careerEarningsAdd + exhibitionIn + distributionIn + musicIn,
      energy: 100,
    },
    studio,
    cinemaRegions: updatedRegions,
    distributionBids,
    social: {
      ...state.social,
      followers: state.social.followers + passiveFollowers,
      instagramFollowers: state.social.instagramFollowers + Math.round(passiveFollowers * 0.5),
      xFollowers: state.social.xFollowers + Math.round(passiveFollowers * 0.2),
      youtubeSubscribers: state.social.youtubeSubscribers + Math.round(passiveFollowers * 0.2),
      fanclubMembers: state.social.fanclubMembers + Math.round(passiveFollowers * 0.1),
      hype: Math.max(15, state.social.hype - (playerTheatricalCount > 0 ? 1 : 3)),
      hashtags,
    },
    movies,
    rivals,
    news: [...newHeadlines, ...state.news].slice(0, 60),
    financialHistory: [...state.financialHistory, entry].slice(-24),
    lastWeekSummary: {
      dateLabel,
      boxOfficeIn,
      exhibitionIn,
      musicIn,
      distributionIn,
      expensesOut,
      headlines: newHeadlines.map((h) => h.headline),
    },
    pendingModalMovieId,
    lastAwardsYear,
    upcomingRivals,
    genreTrends,
    revenueBreakdown: {
      boxOffice: prevRev.boxOffice + boxOfficeIn,
      exhibition: prevRev.exhibition + exhibitionIn,
      music: prevRev.music + musicIn,
      distribution: prevRev.distribution + distributionIn,
    },
  };

  // Run Stock Market, Studio IPO, OTT Streaming & Billionaire Wealth Ranking weekly tick!
  const rivalMovesThisWeek = movies
    .filter((m) => !m.isPlayerMovie && m.releaseWeek === nextWeek)
    .map((m) => ({
      studioId: m.studioId,
      verdict: m.verdict ?? 'Average',
      ww: m.worldwideGross,
      title: m.title,
    }));
  const finishedPlayerThisWeek = movies.filter(
    (m) => m.isPlayerMovie && m.stage === 'library' && m.releaseWeek + 7 === nextWeek
  );
  const playerHitsThisWeek = finishedPlayerThisWeek.filter(
    (m) => m.verdict === 'Hit' || m.verdict === 'Super Hit' || m.verdict === 'Blockbuster' || m.verdict === 'All-Time Blockbuster'
  ).length;
  const playerFlopsThisWeek = finishedPlayerThisWeek.filter(
    (m) => m.verdict === 'Flop' || m.verdict === 'Disaster'
  ).length;

  const exp = stepExpansionWeekly(preExpansionState, {
    nextWeek,
    dateLabel,
    weeklyProfit: netCashDelta,
    playerHitsThisWeek,
    playerFlopsThisWeek,
    rivalMovesThisWeek,
  });

  const extraCash = exp.ottWeeklyIn + exp.dividendIn;
  const finalState: GameState = {
    ...exp.state,
    balance: exp.state.balance + extraCash,
    news: [...exp.headlines, ...exp.state.news].slice(0, 60),
    lastWeekSummary: exp.state.lastWeekSummary
      ? {
          ...exp.state.lastWeekSummary,
          distributionIn: exp.state.lastWeekSummary.distributionIn + extraCash,
          headlines: [...exp.headlines.map((h) => h.headline), ...exp.state.lastWeekSummary.headlines],
        }
      : undefined,
    revenueBreakdown: exp.state.revenueBreakdown
      ? {
          ...exp.state.revenueBreakdown,
          distribution: exp.state.revenueBreakdown.distribution + extraCash,
        }
      : undefined,
  };

  return evaluateAchievements(finalState);
}

export function toggleCurrencyMode(state: GameState): GameState {
  return {
    ...state,
    currencyMode: state.currencyMode === 'INR' ? 'USD' : 'INR',
  };
}

export function shiftMovieRelease(state: GameState, movieId: string, addWeeks: number): GameState {
  const movie = state.movies.find((m) => m.id === movieId);
  if (!movie || !movie.isPlayerMovie || movie.stage === 'theatrical' || movie.stage === 'library') {
    return state;
  }
  const shiftFee = addWeeks * 750_000;
  if (state.balance < shiftFee) return state;

  return {
    ...state,
    balance: state.balance - shiftFee,
    movies: state.movies.map((m) =>
      m.id === movieId
        ? {
            ...m,
            stageWeeksTotal: m.stageWeeksTotal + addWeeks,
            releaseWeek: m.releaseWeek + addWeeks,
            hype: Math.min(100, m.hype + 2),
          }
        : m
    ),
    news: [
      {
        id: uid('nw'),
        week: state.currentWeek,
        dateLabel: getWeekDateLabel(state.currentWeek),
        category: 'Player' as const,
        headline: `"${movie.title}" shifts release date by +${addWeeks} wk(s) to ${getWeekDateLabel(movie.releaseWeek + addWeeks)}`,
        body: `Strategic date move to capture a cleaner window or festive holiday surge.`,
        impact: 'neutral' as const,
      },
      ...state.news,
    ].slice(0, 60),
  };
}

export function acquireRivalStudio(state: GameState, rivalId: string): GameState {
  const rival = state.rivals.find((r) => r.id === rivalId);
  if (!rival || rival.acquiredByPlayer) return state;
  const price = Math.round(rival.netWorth * 1.15);
  if (state.balance < price) return state;

  const updatedRivals = state.rivals.map((r) =>
    r.id === rivalId ? { ...r, acquiredByPlayer: true } : r
  );

  return evaluateAchievements({
    ...state,
    balance: state.balance - price,
    rivals: updatedRivals,
    studio: {
      ...state.studio,
      prestige: Math.min(100, state.studio.prestige + 6),
      valuation: state.studio.valuation + rival.netWorth,
    },
    news: [
      {
        id: uid('nw'),
        week: state.currentWeek,
        dateLabel: getWeekDateLabel(state.currentWeek),
        category: 'Player' as const,
        headline: `MEGA MERGER: ${state.studio.owned ? state.studio.name : state.character.name} acquires ${rival.name} for ${formatMoney(price, state.currencyMode)}!`,
        body: `Historic takeover absorbs ${rival.flagshipFranchise} IP and pays weekly subsidiary dividends.`,
        impact: 'positive' as const,
      },
      ...state.news,
    ].slice(0, 60),
  });
}

export function evaluateAchievements(state: GameState): GameState {
  const unlocked = new Set(state.unlockedAchievements ?? []);
  const playerMovies = state.movies.filter((m) => m.isPlayerMovie);
  const playerBO = playerMovies.reduce((s, m) => s + m.worldwideGross, 0);
  const maxRivalBO = Math.max(0, ...state.rivals.map((r) => r.totalBoxOffice));
  const allSkillsMaxed = (Object.values(state.character.skills) as number[]).every((v) => v >= 100);

  const checks: Array<[string, boolean]> = [
    ['first_movie', playerMovies.length >= 1],
    ['club_1000cr', playerMovies.some((m) => m.worldwideGross >= 120_000_000)],
    ['billion_hit', playerMovies.some((m) => m.worldwideGross >= 1_000_000_000)],
    ['studio_founder', state.studio.owned],
    ['skills_max', allSkillsMaxed],
    ['screens_1000', getTotalScreens(state) >= 1000],
    ['buy_rival', state.rivals.some((r) => r.acquiredByPlayer)],
    ['number_one', playerBO > 0 && playerBO > maxRivalBO],
    ['first_sequel', playerMovies.some((m) => (m.franchisePart ?? 1) >= 2)],
    ['first_award', state.character.awardsCount > 0 || state.studio.awards.length > 0],
  ];

  const newlyUnlocked: string[] = [];
  let prestigeGain = 0;
  checks.forEach(([id, ok]) => {
    if (ok && !unlocked.has(id)) {
      unlocked.add(id);
      newlyUnlocked.push(id);
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (def) prestigeGain += def.rewardPrestige;
    }
  });

  if (newlyUnlocked.length === 0) return state;

  const addedNews: NewsItem[] = newlyUnlocked.map((id) => {
    const def = ACHIEVEMENTS.find((a) => a.id === id)!;
    return {
      id: uid('nw'),
      week: state.currentWeek,
      dateLabel: getWeekDateLabel(state.currentWeek),
      category: 'Awards' as const,
      headline: `MILESTONE UNLOCKED: ${def.title} (+${def.rewardPrestige} Prestige)`,
      body: def.description,
      impact: 'positive' as const,
    };
  });

  return {
    ...state,
    studio: {
      ...state.studio,
      prestige: Math.min(100, state.studio.prestige + prestigeGain),
    },
    unlockedAchievements: Array.from(unlocked),
    news: [...addedNews, ...state.news].slice(0, 60),
  };
}

