export type TabId =
  | 'profile'
  | 'production'
  | 'studio'
  | 'distribution'
  | 'social'
  | 'boxoffice'
  | 'stocks'
  | 'ott';

export type RoleId = 'actor' | 'director' | 'producer' | 'studio_head' | 'distributor';

export type SkillId =
  | 'acting'
  | 'directing'
  | 'producing'
  | 'scriptwriting'
  | 'action'
  | 'socialMedia';

export type GenreId =
  | 'action_masala'
  | 'sci_fi'
  | 'romance_drama'
  | 'biopic'
  | 'horror_comedy'
  | 'spy_thriller'
  | 'mythology'
  | 'musical'
  | 'indie_prestige';

export type ReleaseStrategyId =
  | 'pan_india'
  | 'worldwide'
  | 'imax_event'
  | 'festival';

export type LanguageId = 'Hindi' | 'Tamil' | 'Telugu' | 'English' | 'Pan-India Multilingual';

export type DepartmentId = 'vfx' | 'sound' | 'marketing' | 'casting' | 'sets';

export type RegionId =
  | 'mumbai'
  | 'delhi_ncr'
  | 'south_india'
  | 'tier2'
  | 'north_america'
  | 'uk'
  | 'middle_east'
  | 'china';

export type MovieStage =
  | 'pre_production'
  | 'shooting'
  | 'post_production'
  | 'theatrical'
  | 'library';

export type BoxOfficeVerdict =
  | 'All-Time Blockbuster'
  | 'Blockbuster'
  | 'Super Hit'
  | 'Hit'
  | 'Average'
  | 'Flop'
  | 'Disaster';

export interface RoleDefinition {
  id: RoleId;
  name: string;
  shortTitle: string;
  description: string;
  unlockCost: number;
  upgradeCosts: number[]; // for tier 2..5
  perkSummary: string;
}

export interface SkillDefinition {
  id: SkillId;
  name: string;
  description: string;
  impactLabel: string;
  costPerPoint: number; // Always $1 per point!
}

export interface CharacterProfile {
  name: string;
  avatarGender: 'male' | 'female';
  homeCity: string;
  tagline: string;
  activeRole: RoleId;
  roles: Record<RoleId, { unlocked: boolean; tier: number }>;
  skills: Record<SkillId, number>; // 0..100
  reputation: number; // 0..100
  energy: number; // 0..100
  awardsCount: number;
  careerEarnings: number;
  totalSkillSpent: number;
}

export interface TalentPerson {
  id: string;
  name: string;
  role: 'actor' | 'director';
  origin: 'Bollywood' | 'South India' | 'Hollywood' | 'Global';
  starPower: number; // 0..100
  craftScore: number; // 0..100
  fee: number;
  specialty: GenreId;
  archetype: string;
}

export interface StudioDepartment {
  id: DepartmentId;
  name: string;
  level: number; // 1..10
  description: string;
  bonusPerLevel: string;
  baseUpgradeCost: number;
}

export interface StudioState {
  owned: boolean;
  name: string;
  hqCity: string;
  monogram: string;
  tagline: string;
  prestige: number; // 0..100
  valuation: number;
  foundedWeek: number;
  departments: Record<DepartmentId, StudioDepartment>;
  catalogRevenueTotal: number;
  musicRevenueTotal: number;
  awards: AwardRecord[];
}

export interface CinemaRegion {
  id: RegionId;
  name: string;
  market: 'India' | 'International';
  tierLabel: string;
  hubCities: string;
  screensOwned: number;
  maxScreens: number;
  imaxScreens: number;
  avgTicketPrice: number; // USD equivalent
  baseOccupancy: number; // 0..1
  costPerScreen: number;
  imaxUpgradeCost: number;
  chainBonusName: string;
  weeklyRevenue: number;
  totalRevenue: number;
  marketShare: number; // %
}

export interface DistributionBidItem {
  id: string;
  title: string;
  studioId: string;
  studioName: string;
  origin: 'Bollywood' | 'Hollywood';
  genre: GenreId;
  budget: number;
  projectedWorldwide: number;
  releaseWeek: number;
  feePercent: number; // e.g., 16..24%
  minimumGuarantee: number;
  playerBid: number;
  status: 'open' | 'won' | 'lost' | 'released';
  actualWorldwide?: number;
  commissionEarned?: number;
  hype: number;
}

export interface SocialPost {
  id: string;
  week: number;
  dateLabel: string;
  title: string;
  platform: 'Instagram' | 'X' | 'YouTube' | 'Global Press';
  body: string;
  followerDelta: number;
  hypeDelta: number;
  likes: number;
  hashtag: string;
  isViral: boolean;
}

export interface TrendingHashtag {
  id: string;
  tag: string;
  category: 'Bollywood' | 'Hollywood' | 'Pan-India' | 'Music' | 'Awards';
  heat: number; // 0..100
  boostedByPlayer: boolean;
  expiresWeek: number;
}

export interface PRCampaignDef {
  id: string;
  name: string;
  platform: 'Instagram' | 'X' | 'YouTube' | 'Global Press';
  cost: number;
  followerGainBase: number;
  hypeGainBase: number;
  reputationGain: number;
  cooldownWeeks: number;
  description: string;
}

export interface SocialMediaState {
  followers: number;
  instagramFollowers: number;
  xFollowers: number;
  youtubeSubscribers: number;
  fanclubMembers: number;
  hype: number; // 0..100
  sentiment: number; // 0..100
  hashtags: TrendingHashtag[];
  posts: SocialPost[];
  cooldowns: Record<string, number>; // campaignId -> readyWeek
  lifetimeViralHits: number;
}

export interface DecisionOption {
  id: string;
  label: string;
  description: string;
  cost: number;
  hypeDelta: number;
  qualityDelta: number;
  weeksDelta: number;
  reputationDelta: number;
  streamingOffer?: number;
}

export interface MovieDecisionEvent {
  id: string;
  movieId: string;
  title: string;
  summary: string;
  options: DecisionOption[];
}

export interface MovieWeeklyPoint {
  week: number;
  domestic: number;
  overseas: number;
  worldwide: number;
}

export interface MovieRecord {
  id: string;
  title: string;
  logline: string;
  studioId: string;
  studioName: string;
  isPlayerMovie: boolean;
  origin: 'Bollywood' | 'Hollywood' | 'Global';
  language: LanguageId;
  genre: GenreId;
  releaseStrategy: ReleaseStrategyId;
  budget: number;
  marketingSpend: number;
  leadActorName: string;
  leadIsPlayer: boolean;
  directorName: string;
  directorIsPlayer: boolean;
  selfDistributed: boolean;
  musicAlbumLaunch: boolean;
  premiereBlitz: boolean;
  stage: MovieStage;
  startWeek: number;
  releaseWeek: number;
  stageWeeksTotal: number;
  stageWeeksDone: number;
  theatricalWeek: number;
  qualityScore: number; // 0..100 hidden/revealed
  criticScore: number;
  audienceScore: number;
  hype: number; // 0..100
  domesticGross: number; // India Net (USD)
  overseasGross: number; // Overseas Gross (USD)
  worldwideGross: number; // Total
  musicStreamingRevenue: number;
  ottDealRevenue: number;
  distributorFeePaid: number;
  netProfit: number;
  verdict?: BoxOfficeVerdict;
  clashWith?: string;
  weeklyHistory: MovieWeeklyPoint[];
  awards: string[];
  yearReleased: number;
  soldToOtt?: boolean;
  pendingDecision?: MovieDecisionEvent;
  certification?: CertificationId;
  runtimeMins?: number;
  franchiseName?: string;
  franchisePart?: number;
  soundtrackPeak?: string;
  festiveLabel?: string;
}

export interface RivalStudio {
  id: string;
  name: string;
  shortCode: string;
  origin: 'Bollywood' | 'Hollywood';
  specialty: string;
  netWorth: number;
  prestige: number;
  totalBoxOffice: number;
  filmsReleased: number;
  flagshipFranchise: string;
  acquiredByPlayer?: boolean;
}

export interface NewsItem {
  id: string;
  week: number;
  dateLabel: string;
  category: 'Box Office' | 'Clash' | 'Streaming' | 'Bollywood' | 'Hollywood' | 'Awards' | 'Player';
  headline: string;
  body: string;
  impact?: 'positive' | 'negative' | 'neutral';
}

export type CurrencyMode = 'USD' | 'INR';

export type CertificationId = 'U' | 'UA' | 'A';

export interface GenreTrend {
  genreId: GenreId;
  multiplier: number; // 0.85..1.30
  label: 'Booming' | 'Rising' | 'Steady' | 'Cooling';
}

export interface UpcomingRivalRelease {
  id: string;
  week: number;
  title: string;
  studioId: string;
  studioName: string;
  origin: 'Bollywood' | 'Hollywood';
  genre: GenreId;
  hype: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardPrestige: number;
  category: 'Box Office' | 'Empire' | 'Skills' | 'Awards' | 'Franchise';
}

export interface AwardRecord {
  id: string;
  year: number;
  body: 'National Film Awards' | 'Filmfare Awards' | 'Academy Awards (Oscars)' | 'BAFTA' | 'Cannes Film Festival';
  category: string;
  movieTitle: string;
  recipient: string;
}

export interface RevenueBreakdown {
  boxOffice: number;
  exhibition: number;
  music: number;
  distribution: number;
}

export interface WeeklyFinancialEntry {
  week: number;
  dateLabel: string;
  boxOfficeIn: number;
  exhibitionIn: number;
  musicIn: number;
  distributionIn: number;
  expensesOut: number;
  cashEnd: number;
}

export interface StockListing {
  id: string;
  ticker: string;
  name: string;
  studioId: string; // matches RivalStudio.id or 'netflix'
  category: 'Bollywood' | 'Hollywood' | 'Streaming';
  price: number;
  prevPrice: number;
  priceHistory: number[];
  totalShares: number;
  ownedShares: number;
  avgCost: number;
  lastMoveReason: string;
  dividendYield: number; // annual % e.g. 0.018
}

export interface StudioIPOState {
  isPublic: boolean;
  ticker: string;
  ipoWeek: number;
  totalShares: number;
  playerOwnedShares: number;
  publicFloatPct: number; // 10..49
  sharePrice: number;
  prevSharePrice: number;
  marketCap: number;
  priceHistory: number[];
  cashRaised: number;
  lastMoveReason: string;
}

export interface StockMarketState {
  listings: StockListing[];
  studioIpo: StudioIPOState;
  realizedProfit: number;
  dividendsEarned: number;
}

export interface BillionaireMogul {
  id: string;
  name: string;
  title: string;
  category: 'Indian Billionaire' | 'Bollywood Boss' | 'Global Mogul';
  netWorth: number;
  weeklyGrowthBase: number; // % weekly drift e.g. 0.004
}

export interface WealthBreakdown {
  cash: number;
  studioEquity: number;
  rivalStocks: number;
  cinemaValuation: number;
  total: number;
}

export interface OTTRivalPlatform {
  id: string;
  name: string;
  subscribers: number;
  monthlyPrice: number;
  contentScore: number; // 0..100
  marketShare: number; // %
  mrr: number;
  origin: 'Global' | 'India';
}

export interface OTTRightsBid {
  id: string;
  title: string;
  studioName: string;
  origin: 'Bollywood' | 'Hollywood';
  genre: GenreId;
  qualityScore: number;
  askingPrice: number;
  rivalBidder: string;
  rivalBidAmount: number;
  estSubscriberGain: number;
  expiresWeek: number;
  status: 'open' | 'won' | 'lost';
}

export interface OTTLibraryItem {
  id: string;
  title: string;
  origin: 'Bollywood' | 'Hollywood' | 'Original';
  genre: GenreId;
  qualityScore: number;
  acquiredWeek: number;
  costPaid: number;
  streamsMillions: number;
}

export interface OTTStreamingState {
  launched: boolean;
  name: string;
  tagline: string;
  monthlyPrice: number; // USD ($2.99 .. $19.99)
  serverLevel: number; // 1..10
  uiLevel: number; // 1..10
  subscribers: number;
  prevSubscribers: number;
  subHistory: number[];
  contentScore: number; // 0..100
  mrr: number;
  lifetimeRevenue: number;
  churnRate: number; // % monthly
  library: OTTLibraryItem[];
  rightsBids: OTTRightsBid[];
  rivals: OTTRivalPlatform[];
}

export interface GameState {
  version: number;
  initialized: boolean;
  currentWeek: number; // 0 = Week 1, Jan 2026
  balance: number; // Starts at $100,000,000,000
  character: CharacterProfile;
  studio: StudioState;
  cinemaRegions: Record<RegionId, CinemaRegion>;
  distributionBids: DistributionBidItem[];
  social: SocialMediaState;
  movies: MovieRecord[]; // player + rival releases
  rivals: RivalStudio[];
  news: NewsItem[];
  financialHistory: WeeklyFinancialEntry[];
  lastSaveTs: number;
  lastWeekSummary?: {
    dateLabel: string;
    boxOfficeIn: number;
    exhibitionIn: number;
    musicIn: number;
    distributionIn: number;
    expensesOut: number;
    headlines: string[];
  };
  pendingModalMovieId?: string | null;
  lastAwardsYear: number;
  currencyMode?: CurrencyMode;
  genreTrends?: Record<GenreId, GenreTrend>;
  upcomingRivals?: UpcomingRivalRelease[];
  unlockedAchievements?: string[];
  revenueBreakdown?: RevenueBreakdown;
  sequelDraftId?: string | null;
  stockMarket?: StockMarketState;
  billionaires?: BillionaireMogul[];
  prevWealthRank?: number;
  overtakenNotice?: string | null;
  ott?: OTTStreamingState;
}
