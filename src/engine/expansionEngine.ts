import { GENRES, INITIAL_RIVALS, RIVAL_MOVIE_TITLES, RIVAL_SUBTITLES } from '../data/industry';
import type {
  BillionaireMogul,
  GameState,
  GenreId,
  NewsItem,
  OTTRightsBid,
  OTTRivalPlatform,
  OTTStreamingState,
  StockListing,
  StockMarketState,
  StudioIPOState,
  WealthBreakdown,
} from '../types';
import { formatMoney, getMonogram, getWeekDateLabel, uid } from './gameEngine';

export const OTT_LAUNCH_COST = 250_000_000;
export const IPO_BASE_SHARES = 100_000_000;

export function createInitialStockListings(): StockListing[] {
  const seed: Array<Omit<StockListing, 'prevPrice' | 'priceHistory' | 'ownedShares' | 'avgCost' | 'lastMoveReason'>> = [
    { id: 'stk_yrf', ticker: 'YRF', name: 'Yash Raj Films', studioId: 'yrf', category: 'Bollywood', price: 42.5, totalShares: 80_000_000, dividendYield: 0.018 },
    { id: 'stk_dhm', ticker: 'DHM', name: 'Dharma Productions', studioId: 'dharma', category: 'Bollywood', price: 28.4, totalShares: 67_000_000, dividendYield: 0.015 },
    { id: 'stk_rce', ticker: 'RCE', name: 'Red Chillies Ent.', studioId: 'red_chillies', category: 'Bollywood', price: 36.8, totalShares: 71_000_000, dividendYield: 0.017 },
    { id: 'stk_tsr', ticker: 'TSR', name: 'T-Series Films', studioId: 'tseries', category: 'Bollywood', price: 34.2, totalShares: 82_000_000, dividendYield: 0.024 },
    { id: 'stk_wbd', ticker: 'WBD', name: 'Warner Bros. Discovery', studioId: 'warner', category: 'Hollywood', price: 112.0, totalShares: 200_000_000, dividendYield: 0.012 },
    { id: 'stk_dis', ticker: 'DIS', name: 'Disney Studios', studioId: 'disney', category: 'Hollywood', price: 168.5, totalShares: 285_000_000, dividendYield: 0.016 },
    { id: 'stk_nflx', ticker: 'NFLX', name: 'Netflix Inc.', studioId: 'netflix', category: 'Streaming', price: 642.0, totalShares: 420_000_000, dividendYield: 0.0 },
  ];

  return seed.map((s) => ({
    ...s,
    prevPrice: s.price,
    priceHistory: [
      Number((s.price * 0.94).toFixed(2)),
      Number((s.price * 0.97).toFixed(2)),
      Number((s.price * 0.95).toFixed(2)),
      Number((s.price * 0.99).toFixed(2)),
      s.price,
    ],
    ownedShares: 0,
    avgCost: 0,
    lastMoveReason: 'Trading steady in Jan 2026 opening session',
  }));
}

export function createInitialStudioIpo(): StudioIPOState {
  return {
    isPublic: false,
    ticker: 'MEFS',
    ipoWeek: -1,
    totalShares: IPO_BASE_SHARES,
    playerOwnedShares: IPO_BASE_SHARES,
    publicFloatPct: 0,
    sharePrice: 0,
    prevSharePrice: 0,
    marketCap: 0,
    priceHistory: [],
    cashRaised: 0,
    lastMoveReason: 'Privately held',
  };
}

export function createInitialStockMarket(): StockMarketState {
  return {
    listings: createInitialStockListings(),
    studioIpo: createInitialStudioIpo(),
    realizedProfit: 0,
    dividendsEarned: 0,
  };
}

export function createInitialBillionaires(): BillionaireMogul[] {
  return [
    { id: 'mog_ambani', name: 'Mukesh Ambani', title: 'Chairman, Reliance & JioHotstar', category: 'Indian Billionaire', netWorth: 124_000_000_000, weeklyGrowthBase: 0.0028 },
    { id: 'mog_adani', name: 'Gautam Adani', title: 'Founder, Adani Group', category: 'Indian Billionaire', netWorth: 108_000_000_000, weeklyGrowthBase: 0.0026 },
    { id: 'mog_sarandos', name: 'Ted Sarandos', title: 'Co-CEO, Netflix', category: 'Global Mogul', netWorth: 88_000_000_000, weeklyGrowthBase: 0.0031 },
    { id: 'mog_iger', name: 'Bob Iger', title: 'CEO, Walt Disney Co.', category: 'Global Mogul', netWorth: 74_000_000_000, weeklyGrowthBase: 0.0022 },
    { id: 'mog_murdoch', name: 'Rupert Murdoch', title: 'Global Media Titan', category: 'Global Mogul', netWorth: 24_500_000_000, weeklyGrowthBase: 0.0018 },
    { id: 'mog_zaslav', name: 'David Zaslav', title: 'CEO, Warner Bros. Discovery', category: 'Global Mogul', netWorth: 18_200_000_000, weeklyGrowthBase: 0.0017 },
    { id: 'mog_spielberg', name: 'Steven Spielberg', title: 'Legendary Director & Producer', category: 'Global Mogul', netWorth: 5_400_000_000, weeklyGrowthBase: 0.0015 },
    { id: 'mog_aditya', name: 'Aditya Chopra', title: 'Chairman, Yash Raj Films', category: 'Bollywood Boss', netWorth: 3_600_000_000, weeklyGrowthBase: 0.0021 },
    { id: 'mog_bhushan', name: 'Bhushan Kumar', title: 'MD, T-Series Films', category: 'Bollywood Boss', netWorth: 2_900_000_000, weeklyGrowthBase: 0.0024 },
    { id: 'mog_srk', name: 'Shah Rukh Khan', title: 'Co-Founder, Red Chillies Ent.', category: 'Bollywood Boss', netWorth: 2_650_000_000, weeklyGrowthBase: 0.0022 },
    { id: 'mog_karan', name: 'Karan Johar', title: 'Chairman, Dharma Productions', category: 'Bollywood Boss', netWorth: 1_950_000_000, weeklyGrowthBase: 0.0019 },
    { id: 'mog_ronnie', name: 'Ronnie Screwvala', title: 'Founder, RSVP & UTV', category: 'Bollywood Boss', netWorth: 1_650_000_000, weeklyGrowthBase: 0.0016 },
  ];
}

export function createInitialOTTRivals(): OTTRivalPlatform[] {
  const base: Array<Omit<OTTRivalPlatform, 'marketShare' | 'mrr'>> = [
    { id: 'netflix', name: 'Netflix', subscribers: 310_000_000, monthlyPrice: 13.99, contentScore: 92, origin: 'Global' },
    { id: 'prime', name: 'Amazon Prime Video', subscribers: 225_000_000, monthlyPrice: 8.99, contentScore: 86, origin: 'Global' },
    { id: 'jiohotstar', name: 'JioHotstar', subscribers: 195_000_000, monthlyPrice: 3.49, contentScore: 84, origin: 'India' },
    { id: 'sonyliv', name: 'SonyLIV', subscribers: 42_000_000, monthlyPrice: 2.99, contentScore: 71, origin: 'India' },
    { id: 'zee5', name: 'ZEE5', subscribers: 36_000_000, monthlyPrice: 2.49, contentScore: 68, origin: 'India' },
  ];
  const totalSubs = base.reduce((s, p) => s + p.subscribers, 0);
  return base.map((p) => ({
    ...p,
    marketShare: Number(((p.subscribers / totalSubs) * 100).toFixed(1)),
    mrr: Math.round(p.subscribers * p.monthlyPrice),
  }));
}

export function generateOTTRightsBids(currentWeek: number, count = 4): OTTRightsBid[] {
  const out: OTTRightsBid[] = [];
  const rivalNames = ['Netflix', 'Amazon Prime Video', 'JioHotstar', 'SonyLIV', 'ZEE5'];
  const genreKeys = Object.keys(GENRES) as GenreId[];
  const used = new Set<string>();

  for (let i = 0; i < count; i++) {
    const rival = INITIAL_RIVALS[Math.floor(Math.random() * INITIAL_RIVALS.length)];
    const pool = RIVAL_MOVIE_TITLES[rival.id] || ['Global Feature'];
    let title = pool[Math.floor(Math.random() * pool.length)];
    if (used.has(title.toLowerCase())) {
      const sub = RIVAL_SUBTITLES[Math.floor(Math.random() * RIVAL_SUBTITLES.length)];
      title = `${title.split(':')[0]}: ${sub}`;
    }
    used.add(title.toLowerCase());

    const isHollywood = rival.origin === 'Hollywood';
    const qualityScore = Math.round(66 + Math.random() * 29);
    const askingPrice = Math.round(
      (isHollywood ? 120 + Math.random() * 260 : 28 + Math.random() * 88) *
        (qualityScore / 80) *
        1_000_000
    );
    const rivalBidder = rivalNames[Math.floor(Math.random() * rivalNames.length)];
    const rivalBidAmount = Math.round(askingPrice * (0.94 + Math.random() * 0.14));
    const estSubscriberGain = Math.round(
      (isHollywood ? 3_800_000 : 2_400_000) * (qualityScore / 75) * (0.85 + Math.random() * 0.55)
    );

    out.push({
      id: uid('obid'),
      title,
      studioName: rival.name,
      origin: rival.origin,
      genre: genreKeys[Math.floor(Math.random() * genreKeys.length)],
      qualityScore,
      askingPrice,
      rivalBidder,
      rivalBidAmount,
      estSubscriberGain,
      expiresWeek: currentWeek + 4 + Math.floor(Math.random() * 5),
      status: 'open',
    });
  }
  return out;
}

export function createInitialOTTState(currentWeek = 0): OTTStreamingState {
  return {
    launched: false,
    name: 'Marquee+',
    tagline: 'Bollywood Blockbusters & Global Originals',
    monthlyPrice: 6.99,
    serverLevel: 1,
    uiLevel: 1,
    subscribers: 0,
    prevSubscribers: 0,
    subHistory: [0],
    contentScore: 40,
    mrr: 0,
    lifetimeRevenue: 0,
    churnRate: 5.5,
    library: [],
    rightsBids: generateOTTRightsBids(currentWeek, 4),
    rivals: createInitialOTTRivals(),
  };
}

export function getOTTServerCapacity(level: number): number {
  // Lv 1 = 12M subs, Lv 10 = 600M subs
  return Math.round(12_000_000 * Math.pow(1.54, level - 1));
}

export function getOTTUpgradeCost(level: number): number {
  return Math.round(65_000_000 * Math.pow(1.58, level - 1));
}

/**
 * Safely migrates any existing localStorage save to include Stock Market,
 * Billionaire Wealth Ranking, and OTT Streaming without losing progress.
 */
export function ensureExpansionState(state: GameState): GameState {
  const stockMarket: StockMarketState = state.stockMarket
    ? {
        ...state.stockMarket,
        listings:
          state.stockMarket.listings && state.stockMarket.listings.length > 0
            ? state.stockMarket.listings
            : createInitialStockListings(),
        studioIpo: state.stockMarket.studioIpo ?? createInitialStudioIpo(),
      }
    : createInitialStockMarket();

  const billionaires =
    state.billionaires && state.billionaires.length > 0
      ? state.billionaires
      : createInitialBillionaires();

  const ott: OTTStreamingState = state.ott
    ? {
        ...state.ott,
        rivals:
          state.ott.rivals && state.ott.rivals.length > 0
            ? state.ott.rivals
            : createInitialOTTRivals(),
        rightsBids:
          state.ott.rightsBids && state.ott.rightsBids.length > 0
            ? state.ott.rightsBids
            : generateOTTRightsBids(state.currentWeek, 4),
        library: state.ott.library ?? [],
        subHistory: state.ott.subHistory ?? [state.ott.subscribers || 0],
      }
    : createInitialOTTState(state.currentWeek);

  const hydrated: GameState = {
    ...state,
    stockMarket,
    billionaires,
    ott,
  };

  if (typeof hydrated.prevWealthRank !== 'number') {
    hydrated.prevWealthRank = getPlayerWealthRank(hydrated);
  }
  return hydrated;
}

export function calculateCinemaChainValuation(state: GameState): number {
  return Object.values(state.cinemaRegions).reduce((sum, r) => {
    const standardVal = r.screensOwned * r.costPerScreen * 1.15;
    const imaxVal = r.imaxScreens * r.imaxUpgradeCost * 1.25;
    return sum + Math.round(standardVal + imaxVal);
  }, 0);
}

export function calculateRivalStocksValue(state: GameState): number {
  const listings = state.stockMarket?.listings ?? [];
  return Math.round(listings.reduce((s, l) => s + l.ownedShares * l.price, 0));
}

export function calculateStudioEquityValue(state: GameState): number {
  const ipo = state.stockMarket?.studioIpo;
  if (ipo && ipo.isPublic) {
    return Math.round(ipo.playerOwnedShares * ipo.sharePrice);
  }
  return Math.round(state.studio.owned ? state.studio.valuation : 0);
}

/**
 * EXACT Total Net Worth Formula requested by the user:
 * Cash Balance + Value of Owned Studio Shares + Value of Rival Stocks Owned + Cinema Chain Valuation
 */
export function calculateWealthBreakdown(state: GameState): WealthBreakdown {
  const cash = Math.round(state.balance);
  const studioEquity = calculateStudioEquityValue(state);
  const rivalStocks = calculateRivalStocksValue(state);
  const cinemaValuation = calculateCinemaChainValuation(state);
  return {
    cash,
    studioEquity,
    rivalStocks,
    cinemaValuation,
    total: cash + studioEquity + rivalStocks + cinemaValuation,
  };
}

export function getPlayerWealthRank(state: GameState): number {
  const playerTotal = calculateWealthBreakdown(state).total;
  const rivals = state.billionaires ?? [];
  return 1 + rivals.filter((r) => r.netWorth > playerTotal).length;
}

export function getStudioBaseValuation(state: GameState): number {
  if (!state.studio.owned) return 0;
  const deptBonus = Object.values(state.studio.departments).reduce((s, d) => s + d.level * 140_000_000, 0);
  const playerBO = state.movies.filter((m) => m.isPlayerMovie).reduce((s, m) => s + m.worldwideGross, 0);
  const ottBonus = state.ott?.launched ? state.ott.mrr * 36 : 0;
  const awardsBonus = state.studio.awards.length * 180_000_000;
  return Math.round(
    Math.max(
      state.studio.valuation,
      650_000_000 + deptBonus + playerBO * 1.4 + state.studio.prestige * 25_000_000 + ottBonus + awardsBonus
    )
  );
}

/* ==================== STOCK MARKET & IPO ACTIONS ==================== */

export function buyStock(state: GameState, stockId: string, shares: number): GameState {
  const sm = state.stockMarket ?? createInitialStockMarket();
  const target = sm.listings.find((l) => l.id === stockId);
  const qty = Math.floor(shares);
  if (!target || qty <= 0) return state;

  const cost = Math.round(qty * target.price * 100) / 100;
  if (state.balance < cost) return state;

  const newOwned = target.ownedShares + qty;
  const newAvg = (target.ownedShares * target.avgCost + cost) / newOwned;

  return {
    ...state,
    balance: state.balance - cost,
    stockMarket: {
      ...sm,
      listings: sm.listings.map((l) =>
        l.id === stockId
          ? { ...l, ownedShares: newOwned, avgCost: Number(newAvg.toFixed(2)) }
          : l
      ),
    },
  };
}

export function sellStock(state: GameState, stockId: string, shares: number): GameState {
  const sm = state.stockMarket ?? createInitialStockMarket();
  const target = sm.listings.find((l) => l.id === stockId);
  if (!target || target.ownedShares <= 0) return state;
  const qty = Math.min(target.ownedShares, Math.floor(shares));
  if (qty <= 0) return state;

  const proceeds = qty * target.price;
  const profit = proceeds - qty * target.avgCost;
  const remaining = target.ownedShares - qty;

  return {
    ...state,
    balance: state.balance + proceeds,
    stockMarket: {
      ...sm,
      realizedProfit: sm.realizedProfit + profit,
      listings: sm.listings.map((l) =>
        l.id === stockId
          ? { ...l, ownedShares: remaining, avgCost: remaining === 0 ? 0 : l.avgCost }
          : l
      ),
    },
  };
}

export function launchStudioIPO(state: GameState, sellPct: number, customTicker?: string): GameState {
  if (!state.studio.owned) return state;
  const sm = state.stockMarket ?? createInitialStockMarket();
  if (sm.studioIpo.isPublic) return state;

  const floatPct = Math.max(10, Math.min(49, Math.round(sellPct)));
  const totalShares = IPO_BASE_SHARES;
  const val = getStudioBaseValuation(state);
  const ipoPrice = Number((val / totalShares).toFixed(2));
  const soldShares = Math.round(totalShares * (floatPct / 100));
  const playerOwnedShares = totalShares - soldShares;
  const cashRaised = Math.round(soldShares * ipoPrice * 0.96); // 4% underwriting fee
  const ticker = (customTicker?.trim() || getMonogram(state.studio.name) + 'FS')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 5) || 'BTFS';

  const ipoNews: NewsItem = {
    id: uid('nw'),
    week: state.currentWeek,
    dateLabel: getWeekDateLabel(state.currentWeek),
    category: 'Player',
    headline: `BELL RING: ${state.studio.name} (${ticker}) IPO raises ${formatMoney(cashRaised, state.currencyMode)}!`,
    body: `Sold ${floatPct}% public float at $${ipoPrice.toFixed(2)}/sh. ${state.character.name} retains ${100 - floatPct}% majority control (Market Cap ${formatMoney(val, state.currencyMode)}).`,
    impact: 'positive',
  };

  return {
    ...state,
    balance: state.balance + cashRaised,
    stockMarket: {
      ...sm,
      studioIpo: {
        isPublic: true,
        ticker,
        ipoWeek: state.currentWeek,
        totalShares,
        playerOwnedShares,
        publicFloatPct: floatPct,
        sharePrice: ipoPrice,
        prevSharePrice: ipoPrice,
        marketCap: Math.round(totalShares * ipoPrice),
        priceHistory: [ipoPrice],
        cashRaised,
        lastMoveReason: `IPO debut at $${ipoPrice.toFixed(2)} (${floatPct}% public float)`,
      },
    },
    news: [ipoNews, ...state.news].slice(0, 60),
  };
}

export function buybackStudioShares(state: GameState, pctToBuyback = 5): GameState {
  const sm = state.stockMarket ?? createInitialStockMarket();
  const ipo = sm.studioIpo;
  if (!ipo.isPublic || ipo.publicFloatPct <= 0) return state;

  const actualPct = Math.min(ipo.publicFloatPct, pctToBuyback);
  const sharesToBuy = Math.round(ipo.totalShares * (actualPct / 100));
  const cost = Math.round(sharesToBuy * ipo.sharePrice);
  if (state.balance < cost || sharesToBuy <= 0) return state;

  const newOwned = Math.min(ipo.totalShares, ipo.playerOwnedShares + sharesToBuy);
  const newFloat = Number((((ipo.totalShares - newOwned) / ipo.totalShares) * 100).toFixed(1));
  const bumpPrice = Number((ipo.sharePrice * 1.035).toFixed(2));

  return {
    ...state,
    balance: state.balance - cost,
    stockMarket: {
      ...sm,
      studioIpo: {
        ...ipo,
        playerOwnedShares: newOwned,
        publicFloatPct: newFloat,
        prevSharePrice: ipo.sharePrice,
        sharePrice: bumpPrice,
        marketCap: Math.round(ipo.totalShares * bumpPrice),
        priceHistory: [...ipo.priceHistory.slice(-19), bumpPrice],
        lastMoveReason: `Share buyback lifted confidence (+3.5%)`,
      },
    },
  };
}

/* ==================== OTT STREAMING & RIGHTS MARKETPLACE ==================== */

export function launchOTTApp(state: GameState, name: string, tagline: string, monthlyPrice: number): GameState {
  const ott = state.ott ?? createInitialOTTState(state.currentWeek);
  if (ott.launched || state.balance < OTT_LAUNCH_COST) return state;

  const appName = name.trim() || 'Marquee+';
  const startSubs = 1_800_000 + Math.round(state.social.followers * 0.12);
  const price = Math.max(2.99, Math.min(19.99, Number(monthlyPrice.toFixed(2))));

  // Automatically bring player's completed library movies onto the streaming service!
  const originals = state.movies
    .filter((m) => m.isPlayerMovie && m.stage === 'library')
    .map((m) => ({
      id: uid('olib'),
      title: m.title,
      origin: 'Original' as const,
      genre: m.genre,
      qualityScore: m.criticScore || 78,
      acquiredWeek: state.currentWeek,
      costPaid: 0,
      streamsMillions: Number((m.worldwideGross / 22_000_000).toFixed(1)),
    }));

  const launchNews: NewsItem = {
    id: uid('nw'),
    week: state.currentWeek,
    dateLabel: getWeekDateLabel(state.currentWeek),
    category: 'Streaming',
    headline: `STREAMING WARS: ${appName} launches globally to ${(startSubs / 1e6).toFixed(2)}M subscribers!`,
    body: `Priced at $${price.toFixed(2)}/mo to challenge Netflix, Amazon Prime Video, JioHotstar, SonyLIV & ZEE5.`,
    impact: 'positive',
  };

  return {
    ...state,
    balance: state.balance - OTT_LAUNCH_COST,
    ott: {
      ...ott,
      launched: true,
      name: appName,
      tagline: tagline.trim() || 'Bollywood Blockbusters & Global Originals',
      monthlyPrice: price,
      subscribers: startSubs,
      prevSubscribers: 0,
      subHistory: [startSubs],
      contentScore: Math.min(95, 42 + originals.length * 4),
      mrr: Math.round(startSubs * price),
      library: [...originals, ...ott.library],
      rightsBids: ott.rightsBids.length > 0 ? ott.rightsBids : generateOTTRightsBids(state.currentWeek, 4),
    },
    news: [launchNews, ...state.news].slice(0, 60),
  };
}

export function setOTTMonthlyPrice(state: GameState, price: number): GameState {
  const ott = state.ott ?? createInitialOTTState(state.currentWeek);
  const clamped = Math.max(2.99, Math.min(19.99, Number(price.toFixed(2))));
  return {
    ...state,
    ott: {
      ...ott,
      monthlyPrice: clamped,
      mrr: Math.round(ott.subscribers * clamped),
    },
  };
}

export function upgradeOTTInfrastructure(state: GameState, kind: 'server' | 'ui'): GameState {
  const ott = state.ott ?? createInitialOTTState(state.currentWeek);
  if (!ott.launched) return state;
  const curLvl = kind === 'server' ? ott.serverLevel : ott.uiLevel;
  if (curLvl >= 10) return state;
  const cost = getOTTUpgradeCost(curLvl);
  if (state.balance < cost) return state;

  return {
    ...state,
    balance: state.balance - cost,
    ott: {
      ...ott,
      serverLevel: kind === 'server' ? curLvl + 1 : ott.serverLevel,
      uiLevel: kind === 'ui' ? curLvl + 1 : ott.uiLevel,
      contentScore: Math.min(100, ott.contentScore + (kind === 'ui' ? 2 : 1)),
    },
  };
}

export function bidOnOTTRights(state: GameState, bidId: string, bidAmount: number): GameState {
  const ott = state.ott ?? createInitialOTTState(state.currentWeek);
  if (!ott.launched) return state;
  const target = ott.rightsBids.find((b) => b.id === bidId);
  if (!target || target.status !== 'open' || state.balance < bidAmount) return state;

  const winRatio = bidAmount / Math.max(1, target.rivalBidAmount);
  const winChance = Math.min(0.95, 0.35 + (winRatio - 0.9) * 1.9 + ott.uiLevel * 0.02);
  const won = bidAmount >= target.rivalBidAmount * 1.15 || Math.random() < winChance;

  const newsItem: NewsItem = {
    id: uid('nw'),
    week: state.currentWeek,
    dateLabel: getWeekDateLabel(state.currentWeek),
    category: 'Streaming',
    headline: won
      ? `${ott.name} beats ${target.rivalBidder} for "${target.title}" streaming rights!`
      : `${target.rivalBidder} outbids ${ott.name} for "${target.title}"`,
    body: won
      ? `Paid ${formatMoney(bidAmount, state.currencyMode)}. Projected +${(target.estSubscriberGain / 1e6).toFixed(2)}M subscribers joining soon.`
      : `Try bidding above ${target.rivalBidder}'s offer (${formatMoney(target.rivalBidAmount, state.currencyMode)}) to lock exclusive rights.`,
    impact: won ? 'positive' : 'negative',
  };

  if (!won) {
    return {
      ...state,
      ott: {
        ...ott,
        rightsBids: ott.rightsBids.map((b) => (b.id === bidId ? { ...b, status: 'lost' as const } : b)),
      },
      news: [newsItem, ...state.news].slice(0, 60),
    };
  }

  const instantSubs = Math.round(target.estSubscriberGain * 0.45);
  const newSubs = ott.subscribers + instantSubs;
  return {
    ...state,
    balance: state.balance - bidAmount,
    ott: {
      ...ott,
      subscribers: newSubs,
      mrr: Math.round(newSubs * ott.monthlyPrice),
      contentScore: Math.min(100, ott.contentScore + Math.max(2, Math.round(target.qualityScore / 22))),
      library: [
        {
          id: uid('olib'),
          title: target.title,
          origin: target.origin,
          genre: target.genre,
          qualityScore: target.qualityScore,
          acquiredWeek: state.currentWeek,
          costPaid: bidAmount,
          streamsMillions: Number((target.estSubscriberGain / 280_000).toFixed(1)),
        },
        ...ott.library,
      ],
      rightsBids: ott.rightsBids.map((b) => (b.id === bidId ? { ...b, status: 'won' as const } : b)),
    },
    news: [newsItem, ...state.news].slice(0, 60),
  };
}

/* ==================== WEEKLY TICK ENGINE ==================== */

export interface ExpansionTickContext {
  nextWeek: number;
  dateLabel: string;
  weeklyProfit: number;
  playerHitsThisWeek: number;
  playerFlopsThisWeek: number;
  rivalMovesThisWeek: Array<{ studioId: string; verdict: string; ww: number; title: string }>;
}

export function stepExpansionWeekly(
  state: GameState,
  ctx: ExpansionTickContext
): { state: GameState; ottWeeklyIn: number; dividendIn: number; headlines: NewsItem[]; overtaken: string[] } {
  const hydrated = ensureExpansionState(state);
  const headlines: NewsItem[] = [];
  let dividendIn = 0;
  let ottWeeklyIn = 0;

  // 1. Update Rival Stock Prices based on live box office hits/flops & drift
  const sm = hydrated.stockMarket!;
  const updatedListings = sm.listings.map((stk) => {
    const related = ctx.rivalMovesThisWeek.filter((m) => m.studioId === stk.studioId);
    let deltaPct = (Math.random() - 0.48) * 0.036; // slight positive equity drift
    let reason = deltaPct >= 0 ? 'Positive market sentiment' : 'Mild profit-taking';

    if (related.length > 0) {
      const m = related[0];
      if (m.verdict === 'All-Time Blockbuster' || m.verdict === 'Blockbuster') {
        deltaPct += 0.075 + Math.random() * 0.05;
        reason = `"${m.title}" ${m.verdict} (+${(deltaPct * 100).toFixed(1)}%)`;
      } else if (m.verdict === 'Super Hit' || m.verdict === 'Hit') {
        deltaPct += 0.035 + Math.random() * 0.025;
        reason = `"${m.title}" solid run (+${(deltaPct * 100).toFixed(1)}%)`;
      } else if (m.verdict === 'Flop' || m.verdict === 'Disaster') {
        deltaPct -= 0.055 + Math.random() * 0.04;
        reason = `"${m.title}" ${m.verdict} (${(deltaPct * 100).toFixed(1)}%)`;
      }
    }

    // Netflix correlates with streaming wars
    if (stk.id === 'stk_nflx') {
      const playerSubs = hydrated.ott?.launched ? hydrated.ott.subscribers : 0;
      if (playerSubs > 80_000_000) {
        deltaPct -= 0.008;
        reason = 'Facing competitive heat from your streaming app';
      }
    }

    const newPrice = Math.max(4, Number((stk.price * (1 + deltaPct)).toFixed(2)));
    // Quarterly dividends (every 12 weeks)
    if (ctx.nextWeek % 12 === 0 && stk.ownedShares > 0 && stk.dividendYield > 0) {
      dividendIn += Math.round(stk.ownedShares * newPrice * (stk.dividendYield / 4));
    }

    return {
      ...stk,
      prevPrice: stk.price,
      price: newPrice,
      priceHistory: [...stk.priceHistory.slice(-15), newPrice],
      lastMoveReason: reason,
    };
  });

  // 2. Update Player Studio IPO Share Price & Market Cap
  let updatedIpo = sm.studioIpo;
  if (updatedIpo.isPublic) {
    const valTarget = getStudioBaseValuation(hydrated);
    const fundamentalPrice = valTarget / updatedIpo.totalShares;
    const drift = (fundamentalPrice - updatedIpo.sharePrice) / Math.max(1, updatedIpo.sharePrice);
    let movePct = drift * 0.14 + (Math.random() - 0.47) * 0.024;
    let reason = 'Steady investor demand';

    if (ctx.playerHitsThisWeek > 0) {
      movePct += 0.055 * ctx.playerHitsThisWeek;
      reason = `Box office hit surged shares (+${(movePct * 100).toFixed(1)}%)`;
    } else if (ctx.playerFlopsThisWeek > 0) {
      movePct -= 0.045 * ctx.playerFlopsThisWeek;
      reason = `Box office disappointment pressured stock`;
    } else if (ctx.weeklyProfit > 50_000_000) {
      movePct += 0.02;
      reason = `Strong weekly profits lifted Market Cap`;
    } else if (ctx.weeklyProfit < -10_000_000) {
      movePct -= 0.012;
      reason = `Quarterly overhead weighed on margins`;
    }

    const newSp = Math.max(2, Number((updatedIpo.sharePrice * (1 + movePct)).toFixed(2)));
    updatedIpo = {
      ...updatedIpo,
      prevSharePrice: updatedIpo.sharePrice,
      sharePrice: newSp,
      marketCap: Math.round(updatedIpo.totalShares * newSp),
      priceHistory: [...updatedIpo.priceHistory.slice(-19), newSp],
      lastMoveReason: reason,
    };
  }

  // 3. Simulate OTT Streaming Service & Competition
  const ott = hydrated.ott!;
  let updatedRivals = ott.rivals.map((r) => {
    const g = (Math.random() - 0.35) * 0.014;
    const subs = Math.max(5_000_000, Math.round(r.subscribers * (1 + g)));
    return { ...r, subscribers: subs, mrr: Math.round(subs * r.monthlyPrice) };
  });

  let updatedPlayerSubs = ott.subscribers;
  let updatedMrr = ott.mrr;
  let updatedChurn = ott.churnRate;
  let updatedSubHistory = ott.subHistory;
  let updatedLifetime = ott.lifetimeRevenue;
  let updatedBids = ott.rightsBids.filter((b) => b.status === 'open' ? ctx.nextWeek <= b.expiresWeek : true);
  if (updatedBids.filter((b) => b.status === 'open').length < 3) {
    updatedBids = [...generateOTTRightsBids(ctx.nextWeek, 4), ...updatedBids].slice(0, 12);
  }

  if (ott.launched) {
    const cap = getOTTServerCapacity(ott.serverLevel);
    const overCapacity = ott.subscribers > cap;
    const priceAppeal = Math.max(0.45, 1.45 - (ott.monthlyPrice - 3) / 14);
    const uiBonus = 1 + (ott.uiLevel - 1) * 0.09;
    const contentFactor = 0.6 + ott.contentScore / 75;
    const growth = Math.round(ott.subscribers * 0.032 * priceAppeal * uiBonus * contentFactor + 180_000 * contentFactor);
    const churnPct = Math.max(1.4, Math.min(18, 6.2 - ott.uiLevel * 0.38 + (ott.monthlyPrice - 6) * 0.32 + (overCapacity ? 6.5 : 0)));
    const lost = Math.round(ott.subscribers * (churnPct / 400)); // weekly portion of monthly churn
    updatedPlayerSubs = Math.max(250_000, ott.subscribers + growth - lost);
    updatedMrr = Math.round(updatedPlayerSubs * ott.monthlyPrice);
    ottWeeklyIn = Math.round(updatedMrr / 4);
    updatedChurn = Number(churnPct.toFixed(1));
    updatedLifetime += ottWeeklyIn;
    updatedSubHistory = [...ott.subHistory.slice(-19), updatedPlayerSubs];

    if (overCapacity && ctx.nextWeek % 3 === 0) {
      headlines.push({
        id: uid('nw'),
        week: ctx.nextWeek,
        dateLabel: ctx.dateLabel,
        category: 'Streaming',
        headline: `${ott.name} hits server capacity ceiling — buffering raises churn!`,
        body: `Upgrade Server Capacity in OTT Streaming to keep ${(updatedPlayerSubs / 1e6).toFixed(1)}M subscribers happy.`,
        impact: 'negative',
      });
    }
  }

  const totalOttSubs = updatedRivals.reduce((s, r) => s + r.subscribers, 0) + (ott.launched ? updatedPlayerSubs : 0);
  updatedRivals = updatedRivals.map((r) => ({
    ...r,
    marketShare: Number(((r.subscribers / Math.max(1, totalOttSubs)) * 100).toFixed(1)),
  }));

  // 4. Update Rival Billionaires & Detect Overtakes!
  const updatedBillionaires = (hydrated.billionaires ?? []).map((b) => {
    const jitter = (Math.random() - 0.38) * 0.004;
    return {
      ...b,
      netWorth: Math.round(b.netWorth * (1 + b.weeklyGrowthBase + jitter)),
    };
  });

  const nextCandidate: GameState = {
    ...hydrated,
    stockMarket: {
      ...sm,
      listings: updatedListings,
      studioIpo: updatedIpo,
      dividendsEarned: sm.dividendsEarned + dividendIn,
    },
    ott: {
      ...ott,
      prevSubscribers: ott.subscribers,
      subscribers: updatedPlayerSubs,
      subHistory: updatedSubHistory,
      mrr: updatedMrr,
      churnRate: updatedChurn,
      lifetimeRevenue: updatedLifetime,
      rightsBids: updatedBids,
      rivals: updatedRivals,
    },
    billionaires: updatedBillionaires,
  };

  const oldRank = hydrated.prevWealthRank ?? getPlayerWealthRank(hydrated);
  const newRank = getPlayerWealthRank(nextCandidate);
  const overtaken: string[] = [];
  if (newRank < oldRank) {
    const playerNetWorth = calculateWealthBreakdown(nextCandidate).total;
    const passed = updatedBillionaires
      .filter((b) => b.netWorth <= playerNetWorth)
      .sort((a, b) => b.netWorth - a.netWorth)
      .slice(0, oldRank - newRank);
    passed.forEach((p) => overtaken.push(p.name));
    const namesLabel = overtaken.length > 0 ? overtaken.join(', ') : 'a rival mogul';
    headlines.push({
      id: uid('nw'),
      week: ctx.nextWeek,
      dateLabel: ctx.dateLabel,
      category: 'Awards',
      headline: `WEALTH RANK #${newRank}: You just overtook ${namesLabel}!`,
      body: `Total Net Worth reached ${formatMoney(playerNetWorth, hydrated.currencyMode)} on the Global Billionaire Leaderboard.`,
      impact: 'positive',
    });
  }

  return {
    state: {
      ...nextCandidate,
      prevWealthRank: newRank,
      overtakenNotice:
        newRank < oldRank
          ? `New Rank #${newRank}! You just overtook ${overtaken.join(', ') || 'a rival mogul'}!`
          : hydrated.overtakenNotice,
    },
    ottWeeklyIn,
    dividendIn,
    headlines,
    overtaken,
  };
}
