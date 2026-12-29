import type {
  CinemaRegion,
  DepartmentId,
  GenreId,
  PRCampaignDef,
  RegionId,
  ReleaseStrategyId,
  RivalStudio,
  RoleDefinition,
  SkillDefinition,
  StudioDepartment,
  TalentPerson,
} from '../types';

export const STARTING_BALANCE = 100_000_000_000; // $100 Billion
export const STARTING_YEAR = 2026;

export const ROLES: RoleDefinition[] = [
  {
    id: 'actor',
    name: 'Actor / Actress',
    shortTitle: 'Lead Star',
    description: 'Headline tentpoles yourself, waive A-list casting fees, and turn fan hype into massive opening weekends.',
    unlockCost: 0,
    upgradeCosts: [5_000_000, 25_000_000, 120_000_000, 500_000_000],
    perkSummary: '+6% to +22% box office pull when starring',
  },
  {
    id: 'director',
    name: 'Director',
    shortTitle: 'Auteur Director',
    description: 'Command the camera directly. Elevates critic scores, festival buzz, and awards odds across every genre.',
    unlockCost: 15_000_000,
    upgradeCosts: [15_000_000, 60_000_000, 220_000_000, 750_000_000],
    perkSummary: '+4 to +16 quality score when directing',
  },
  {
    id: 'producer',
    name: 'Producer / Business',
    shortTitle: 'Executive Producer',
    description: 'Negotiate sharper OTT streaming deals, curb budget leakage, and win competitive rival distribution bids.',
    unlockCost: 25_000_000,
    upgradeCosts: [20_000_000, 90_000_000, 300_000_000, 950_000_000],
    perkSummary: '+8% to +28% streaming & distribution profit',
  },
  {
    id: 'studio_head',
    name: 'Studio Head',
    shortTitle: 'Mogul CEO',
    description: 'Unlock extra concurrent film slate slots and slash department upgrade costs across your studio lot.',
    unlockCost: 50_000_000,
    upgradeCosts: [40_000_000, 160_000_000, 520_000_000, 1_500_000_000],
    perkSummary: 'Up to 6 concurrent films & -25% dept upgrades',
  },
  {
    id: 'distributor',
    name: 'Distribution Baron',
    shortTitle: 'Exhibition Chief',
    description: 'Maximize screen occupancy across India & overseas multiplexes while boosting commission fees on rival slates.',
    unlockCost: 75_000_000,
    upgradeCosts: [50_000_000, 180_000_000, 600_000_000, 1_800_000_000],
    perkSummary: '+10% to +35% exhibition & distribution yields',
  },
];

// EVERY skill costs EXACTLY $1 per point (100/100 costs $100 total).
export const SKILLS: SkillDefinition[] = [
  {
    id: 'acting',
    name: 'Acting',
    description: 'Screen presence, emotional depth, and dialogue delivery when you star as the lead.',
    impactLabel: '+Quality & +India/Global pull as Lead',
    costPerPoint: 1,
  },
  {
    id: 'directing',
    name: 'Directing',
    description: 'Visual storytelling, pacing, and managing large-scale units from shoot to final cut.',
    impactLabel: '+Critic score & awards probability',
    costPerPoint: 1,
  },
  {
    id: 'producing',
    name: 'Producing / Business',
    description: 'Budget discipline, global deal-making, streaming negotiations, and rival bid power.',
    impactLabel: '+ROI, +OTT deals & +bid win odds',
    costPerPoint: 1,
  },
  {
    id: 'scriptwriting',
    name: 'Scriptwriting',
    description: 'Tight screenplays, unforgettable dialogues, and high-concept hooks that sustain word-of-mouth.',
    impactLabel: '+Legs (Weeks 2–8) & +Audience score',
    costPerPoint: 1,
  },
  {
    id: 'action',
    name: 'Action / Stunt Choreography',
    description: 'Gravity-defying set pieces, practical fights, and kinetic pacing prized by mass audiences.',
    impactLabel: '+Boost for Action, Spy, Sci-Fi & Mythology',
    costPerPoint: 1,
  },
  {
    id: 'socialMedia',
    name: 'Social Media Clout',
    description: 'Viral reach, fandom mobilization, and trend control that supercharge opening weekends.',
    impactLabel: 'Up to +55% Opening Weekend & 3× PR gain',
    costPerPoint: 1,
  },
];

export interface GenreMeta {
  id: GenreId;
  name: string;
  indiaShare: number; // fraction of gross in India
  vfxSensitivity: number; // 0..1
  actionSensitivity: number; // 0..1
  musicBoost: number; // multiplier on soundtrack revenue
  awardsFactor: number; // 0..1
  baseMultiple: number; // box office potential vs budget
  shootWeeks: number;
  postWeeks: number;
}

export const GENRES: Record<GenreId, GenreMeta> = {
  action_masala: {
    id: 'action_masala',
    name: 'Action Masala',
    indiaShare: 0.68,
    vfxSensitivity: 0.55,
    actionSensitivity: 1.0,
    musicBoost: 1.35,
    awardsFactor: 0.25,
    baseMultiple: 3.1,
    shootWeeks: 6,
    postWeeks: 4,
  },
  sci_fi: {
    id: 'sci_fi',
    name: 'Sci-Fi Epic',
    indiaShare: 0.42,
    vfxSensitivity: 1.0,
    actionSensitivity: 0.7,
    musicBoost: 1.0,
    awardsFactor: 0.65,
    baseMultiple: 3.4,
    shootWeeks: 7,
    postWeeks: 7,
  },
  romance_drama: {
    id: 'romance_drama',
    name: 'Romance Drama',
    indiaShare: 0.62,
    vfxSensitivity: 0.15,
    actionSensitivity: 0.1,
    musicBoost: 1.65,
    awardsFactor: 0.75,
    baseMultiple: 2.9,
    shootWeeks: 4,
    postWeeks: 3,
  },
  biopic: {
    id: 'biopic',
    name: 'Historical Biopic',
    indiaShare: 0.66,
    vfxSensitivity: 0.4,
    actionSensitivity: 0.35,
    musicBoost: 1.15,
    awardsFactor: 0.95,
    baseMultiple: 2.75,
    shootWeeks: 5,
    postWeeks: 4,
  },
  horror_comedy: {
    id: 'horror_comedy',
    name: 'Horror-Comedy',
    indiaShare: 0.74,
    vfxSensitivity: 0.45,
    actionSensitivity: 0.3,
    musicBoost: 1.4,
    awardsFactor: 0.35,
    baseMultiple: 3.8,
    shootWeeks: 4,
    postWeeks: 3,
  },
  spy_thriller: {
    id: 'spy_thriller',
    name: 'Spy Thriller',
    indiaShare: 0.56,
    vfxSensitivity: 0.65,
    actionSensitivity: 0.95,
    musicBoost: 1.15,
    awardsFactor: 0.45,
    baseMultiple: 3.25,
    shootWeeks: 6,
    postWeeks: 4,
  },
  mythology: {
    id: 'mythology',
    name: 'Mythological Fantasy',
    indiaShare: 0.63,
    vfxSensitivity: 1.0,
    actionSensitivity: 0.8,
    musicBoost: 1.45,
    awardsFactor: 0.7,
    baseMultiple: 3.65,
    shootWeeks: 7,
    postWeeks: 6,
  },
  musical: {
    id: 'musical',
    name: 'Musical Drama',
    indiaShare: 0.58,
    vfxSensitivity: 0.25,
    actionSensitivity: 0.15,
    musicBoost: 2.2,
    awardsFactor: 0.8,
    baseMultiple: 2.8,
    shootWeeks: 5,
    postWeeks: 3,
  },
  indie_prestige: {
    id: 'indie_prestige',
    name: 'Prestigious Indie',
    indiaShare: 0.36,
    vfxSensitivity: 0.1,
    actionSensitivity: 0.05,
    musicBoost: 0.85,
    awardsFactor: 1.0,
    baseMultiple: 2.5,
    shootWeeks: 3,
    postWeeks: 2,
  },
};

export interface ReleaseStrategyMeta {
  id: ReleaseStrategyId;
  name: string;
  cost: number;
  domesticMult: number;
  overseasMult: number;
  openingBoost: number;
  legsBonus: number;
  awardsBonus: number;
  description: string;
}

export const RELEASE_STRATEGIES: Record<ReleaseStrategyId, ReleaseStrategyMeta> = {
  pan_india: {
    id: 'pan_india',
    name: 'Pan-India Wide',
    cost: 4_000_000,
    domesticMult: 1.42,
    overseasMult: 0.92,
    openingBoost: 1.25,
    legsBonus: 1.05,
    awardsBonus: 0,
    description: 'Simultaneous Hindi, Tamil, Telugu, Kannada & Malayalam release across 6,000+ Indian screens.',
  },
  worldwide: {
    id: 'worldwide',
    name: 'Worldwide Day-and-Date',
    cost: 12_000_000,
    domesticMult: 1.15,
    overseasMult: 1.45,
    openingBoost: 1.2,
    legsBonus: 1.0,
    awardsBonus: 4,
    description: 'Coordinated global theatrical blitz across India, North America, UK, Middle East & APAC.',
  },
  imax_event: {
    id: 'imax_event',
    name: 'IMAX & PLF Event',
    cost: 18_000_000,
    domesticMult: 1.18,
    overseasMult: 1.58,
    openingBoost: 1.32,
    legsBonus: 1.08,
    awardsBonus: 6,
    description: 'Premium large-format ticket surcharge. Huge upside for high-VFX Sci-Fi, Action & Mythology.',
  },
  festival: {
    id: 'festival',
    name: 'Festival & Prestige Rollout',
    cost: 2_500_000,
    domesticMult: 0.85,
    overseasMult: 1.15,
    openingBoost: 0.78,
    legsBonus: 1.42,
    awardsBonus: 24,
    description: 'Cannes / TIFF / Venice premiere strategy. Modest opening, massive sleeper legs & Oscars buzz.',
  },
};

export const INITIAL_DEPARTMENTS: Record<DepartmentId, StudioDepartment> = {
  vfx: {
    id: 'vfx',
    name: 'VFX & CGI Studio',
    level: 1,
    description: 'In-house virtual production volumes, rendering farms, and creature pipelines.',
    bonusPerLevel: '-6% post-prod time · +2.5 Sci-Fi/Action/Mythology score',
    baseUpgradeCost: 45_000_000,
  },
  sound: {
    id: 'sound',
    name: 'Sound Design & Music Label',
    level: 1,
    description: 'Dolby Atmos mixing stages and a chart-topping record label owning every soundtrack.',
    bonusPerLevel: '+$2.2M/wk catalog royalty base · +22% album revenue',
    baseUpgradeCost: 35_000_000,
  },
  marketing: {
    id: 'marketing',
    name: 'Marketing & PR Agency',
    level: 1,
    description: 'Global trailer-cutters, media buyers, and social media war rooms in Mumbai & LA.',
    bonusPerLevel: '+7% opening weekend · -5% PR campaign cost',
    baseUpgradeCost: 30_000_000,
  },
  casting: {
    id: 'casting',
    name: 'Casting & Talent Academy',
    level: 1,
    description: 'Acting conservatory and talent agency securing A-listers at favorable backend terms.',
    bonusPerLevel: '-6% talent salaries · +1.8 chemistry & awards odds',
    baseUpgradeCost: 28_000_000,
  },
  sets: {
    id: 'sets',
    name: 'Set Design & Production Lots',
    level: 1,
    description: 'Soundstages, period backlots, and LED wall facilities across Film City & Pinewood-tier hubs.',
    bonusPerLevel: '-4% film budget cost · faster shoot schedule',
    baseUpgradeCost: 40_000_000,
  },
};

export interface StudioAcquisitionOption {
  id: string;
  name: string;
  hqCity: string;
  monogram: string;
  tagline: string;
  price: number;
  startPrestige: number;
  deptLevels: Record<DepartmentId, number>;
  perk: string;
}

export const STUDIO_ACQUISITIONS: StudioAcquisitionOption[] = [
  {
    id: 'found_custom',
    name: 'Found Your Own Studio',
    hqCity: 'Mumbai',
    monogram: 'ME',
    tagline: 'Stories Without Borders',
    price: 50_000_000,
    startPrestige: 38,
    deptLevels: { vfx: 1, sound: 1, marketing: 1, casting: 1, sets: 1 },
    perk: 'Custom name, monogram & HQ city. Full creative freedom.',
  },
  {
    id: 'bombay_talkies',
    name: 'Bombay Crown Studios',
    hqCity: 'Mumbai',
    monogram: 'BC',
    tagline: 'Cinema Born in the Heart of Mumbai',
    price: 380_000_000,
    startPrestige: 62,
    deptLevels: { vfx: 2, sound: 4, marketing: 3, casting: 2, sets: 3 },
    perk: 'Includes legacy music catalog earning weekly royalties immediately.',
  },
  {
    id: 'deccan_horizon',
    name: 'Deccan Horizon Pictures',
    hqCity: 'Hyderabad',
    monogram: 'DH',
    tagline: 'Mythic Scale. Global Reach.',
    price: 620_000_000,
    startPrestige: 71,
    deptLevels: { vfx: 5, sound: 3, marketing: 3, casting: 3, sets: 4 },
    perk: 'Flagship VFX & soundstage lot ideal for Pan-India spectacles.',
  },
  {
    id: 'silver_arch',
    name: 'Silver Arch Global',
    hqCity: 'Los Angeles',
    monogram: 'SA',
    tagline: 'Prestige & Tentpoles Worldwide',
    price: 1_250_000_000,
    startPrestige: 82,
    deptLevels: { vfx: 5, sound: 4, marketing: 6, casting: 5, sets: 5 },
    perk: 'Major Hollywood backlot + immediate Oscars/global press pipeline.',
  },
];

export const INITIAL_REGIONS: Record<RegionId, CinemaRegion> = {
  mumbai: {
    id: 'mumbai',
    name: 'Mumbai & Maharashtra',
    market: 'India',
    tierLabel: 'Tier-1 Core',
    hubCities: 'Mumbai, Pune, Thane, Navi Mumbai',
    screensOwned: 40,
    maxScreens: 850,
    imaxScreens: 4,
    avgTicketPrice: 6.4,
    baseOccupancy: 0.56,
    costPerScreen: 1_400_000,
    imaxUpgradeCost: 4_800_000,
    chainBonusName: 'Bollywood Opening Hub',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 4.7,
  },
  delhi_ncr: {
    id: 'delhi_ncr',
    name: 'Delhi NCR & North',
    market: 'India',
    tierLabel: 'Tier-1 Core',
    hubCities: 'New Delhi, Gurugram, Noida, Chandigarh',
    screensOwned: 30,
    maxScreens: 780,
    imaxScreens: 3,
    avgTicketPrice: 5.9,
    baseOccupancy: 0.52,
    costPerScreen: 1_250_000,
    imaxUpgradeCost: 4_500_000,
    chainBonusName: 'North Circuit Stronghold',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 3.8,
  },
  south_india: {
    id: 'south_india',
    name: 'South India Circuit',
    market: 'India',
    tierLabel: 'Pan-India Power',
    hubCities: 'Hyderabad, Chennai, Bengaluru, Kochi',
    screensOwned: 25,
    maxScreens: 1200,
    imaxScreens: 4,
    avgTicketPrice: 4.6,
    baseOccupancy: 0.64,
    costPerScreen: 1_050_000,
    imaxUpgradeCost: 4_200_000,
    chainBonusName: 'Highest Occupancy Belt',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 2.1,
  },
  tier2: {
    id: 'tier2',
    name: 'Tier-2 & Tier-3 India',
    market: 'India',
    tierLabel: 'Mass Growth',
    hubCities: 'Jaipur, Lucknow, Indore, Ahmedabad, Patna',
    screensOwned: 20,
    maxScreens: 1600,
    imaxScreens: 1,
    avgTicketPrice: 3.1,
    baseOccupancy: 0.58,
    costPerScreen: 680_000,
    imaxUpgradeCost: 3_400_000,
    chainBonusName: 'Single-Screen Revival',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 1.3,
  },
  north_america: {
    id: 'north_america',
    name: 'North America',
    market: 'International',
    tierLabel: 'Global Flagship',
    hubCities: 'New York, Los Angeles, Toronto, Dallas',
    screensOwned: 12,
    maxScreens: 1800,
    imaxScreens: 2,
    avgTicketPrice: 14.8,
    baseOccupancy: 0.48,
    costPerScreen: 3_200_000,
    imaxUpgradeCost: 8_500_000,
    chainBonusName: 'Diaspora & Tentpole Peak',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 0.7,
  },
  uk: {
    id: 'uk',
    name: 'United Kingdom & Europe',
    market: 'International',
    tierLabel: 'Diaspora Premium',
    hubCities: 'London, Birmingham, Manchester, Paris',
    screensOwned: 8,
    maxScreens: 900,
    imaxScreens: 1,
    avgTicketPrice: 15.6,
    baseOccupancy: 0.46,
    costPerScreen: 3_400_000,
    imaxUpgradeCost: 9_000_000,
    chainBonusName: 'West End Premiere Belt',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 0.9,
  },
  middle_east: {
    id: 'middle_east',
    name: 'Middle East & GCC',
    market: 'International',
    tierLabel: 'High ARPU',
    hubCities: 'Dubai, Abu Dhabi, Riyadh, Doha',
    screensOwned: 10,
    maxScreens: 700,
    imaxScreens: 2,
    avgTicketPrice: 16.4,
    baseOccupancy: 0.55,
    costPerScreen: 3_100_000,
    imaxUpgradeCost: 8_200_000,
    chainBonusName: 'Weekend Surge Market',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 1.4,
  },
  china: {
    id: 'china',
    name: 'China & East Asia',
    market: 'International',
    tierLabel: 'Volume Giant',
    hubCities: 'Shanghai, Beijing, Shenzhen, Singapore',
    screensOwned: 6,
    maxScreens: 2000,
    imaxScreens: 1,
    avgTicketPrice: 9.2,
    baseOccupancy: 0.49,
    costPerScreen: 2_600_000,
    imaxUpgradeCost: 7_200_000,
    chainBonusName: 'Mega-Scale Co-Productions',
    weeklyRevenue: 0,
    totalRevenue: 0,
    marketShare: 0.3,
  },
};

export const INITIAL_RIVALS: RivalStudio[] = [
  {
    id: 'yrf',
    name: 'Yash Raj Films',
    shortCode: 'YRF',
    origin: 'Bollywood',
    specialty: 'Spy Universe & Glossy Romance',
    netWorth: 3_400_000_000,
    prestige: 86,
    totalBoxOffice: 480_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Spy Universe',
  },
  {
    id: 'dharma',
    name: 'Dharma Productions',
    shortCode: 'DHM',
    origin: 'Bollywood',
    specialty: 'Grand Family & Musical Dramas',
    netWorth: 1_900_000_000,
    prestige: 80,
    totalBoxOffice: 310_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Astraverse',
  },
  {
    id: 'red_chillies',
    name: 'Red Chillies Ent.',
    shortCode: 'RCE',
    origin: 'Bollywood',
    specialty: 'High-VFX Mass Action Blockbusters',
    netWorth: 2_600_000_000,
    prestige: 84,
    totalBoxOffice: 420_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'VFX Spectacles',
  },
  {
    id: 'maddock',
    name: 'Maddock Films',
    shortCode: 'MDK',
    origin: 'Bollywood',
    specialty: 'Supernatural Horror-Comedy Universe',
    netWorth: 1_450_000_000,
    prestige: 79,
    totalBoxOffice: 295_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Folklore Universe',
  },
  {
    id: 'excel',
    name: 'Excel Entertainment',
    shortCode: 'EXL',
    origin: 'Bollywood',
    specialty: 'Urban Crime, Thrillers & Youth Dramas',
    netWorth: 1_150_000_000,
    prestige: 77,
    totalBoxOffice: 185_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Don & Crime Noir',
  },
  {
    id: 'tseries',
    name: 'T-Series Films',
    shortCode: 'TSR',
    origin: 'Bollywood',
    specialty: 'Music-Driven Mass & Biopic Cinema',
    netWorth: 2_800_000_000,
    prestige: 75,
    totalBoxOffice: 390_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Chartbuster Slate',
  },
  {
    id: 'warner',
    name: 'Warner Bros. Pictures',
    shortCode: 'WB',
    origin: 'Hollywood',
    specialty: 'Sci-Fi Epics & Prestige Event Films',
    netWorth: 22_000_000_000,
    prestige: 91,
    totalBoxOffice: 1_180_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Dune / DC Slate',
  },
  {
    id: 'universal',
    name: 'Universal Pictures',
    shortCode: 'UNI',
    origin: 'Hollywood',
    specialty: 'Global Action & Animation Tentpoles',
    netWorth: 24_500_000_000,
    prestige: 89,
    totalBoxOffice: 1_320_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Fast / Jurassic',
  },
  {
    id: 'disney',
    name: 'Disney Studios',
    shortCode: 'DIS',
    origin: 'Hollywood',
    specialty: 'Franchise Universe & Family Event',
    netWorth: 48_000_000_000,
    prestige: 93,
    totalBoxOffice: 1_750_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Marvel / Avatar',
  },
  {
    id: 'a24',
    name: 'A24 Films',
    shortCode: 'A24',
    origin: 'Hollywood',
    specialty: 'Elevated Horror & Oscar Contenders',
    netWorth: 3_600_000_000,
    prestige: 92,
    totalBoxOffice: 290_000_000,
    filmsReleased: 1,
    flagshipFranchise: 'Prestige Auteurs',
  },
];

export const TALENT_ROSTER: TalentPerson[] = [
  // Actors
  { id: 'act_kabir', name: 'Kabir Khan', role: 'actor', origin: 'Bollywood', starPower: 96, craftScore: 88, fee: 24_000_000, specialty: 'action_masala', archetype: 'King of Overseas & Mass' },
  { id: 'act_ranveer', name: 'Raghav Malhotra', role: 'actor', origin: 'Bollywood', starPower: 90, craftScore: 92, fee: 18_000_000, specialty: 'spy_thriller', archetype: 'Chameleon Superstar' },
  { id: 'act_maya', name: 'Maya Padukone', role: 'actor', origin: 'Bollywood', starPower: 93, craftScore: 90, fee: 16_000_000, specialty: 'romance_drama', archetype: 'Global Red-Carpet Icon' },
  { id: 'act_arjun', name: 'Arjun Reddygaru', role: 'actor', origin: 'South India', starPower: 95, craftScore: 86, fee: 22_000_000, specialty: 'mythology', archetype: 'Pan-India Box Office Titan' },
  { id: 'act_tara', name: 'Tara Bhatt', role: 'actor', origin: 'Bollywood', starPower: 87, craftScore: 93, fee: 12_000_000, specialty: 'biopic', archetype: 'Critics & Youth Favorite' },
  { id: 'act_vikram', name: 'Vikram Kapoor', role: 'actor', origin: 'Bollywood', starPower: 82, craftScore: 84, fee: 8_500_000, specialty: 'horror_comedy', archetype: 'Hit-Machine Entertainer' },
  { id: 'act_elena', name: 'Elena Mercer', role: 'actor', origin: 'Hollywood', starPower: 94, craftScore: 91, fee: 26_000_000, specialty: 'sci_fi', archetype: 'IMAX Sci-Fi Headliner' },
  { id: 'act_marcus', name: 'Marcus Vance', role: 'actor', origin: 'Hollywood', starPower: 95, craftScore: 89, fee: 28_000_000, specialty: 'spy_thriller', archetype: 'Global Franchise Lead' },
  { id: 'act_claire', name: 'Claire Beaumont', role: 'actor', origin: 'Global', starPower: 80, craftScore: 96, fee: 9_000_000, specialty: 'indie_prestige', archetype: 'Cannes & Oscar Magnet' },
  { id: 'act_zoya', name: 'Zoya Qureshi', role: 'actor', origin: 'Bollywood', starPower: 74, craftScore: 82, fee: 3_500_000, specialty: 'musical', archetype: 'Breakout Viral Star' },
  // Directors
  { id: 'dir_raj', name: 'S.S. Rajaditya', role: 'director', origin: 'South India', starPower: 98, craftScore: 96, fee: 25_000_000, specialty: 'mythology', archetype: 'Grand Spectacle Architect' },
  { id: 'dir_sanjay', name: 'Sanjay Leela Rathore', role: 'director', origin: 'Bollywood', starPower: 89, craftScore: 94, fee: 16_000_000, specialty: 'musical', archetype: 'Opulent Visual Maestro' },
  { id: 'dir_amar', name: 'Amar Kaushik-Rao', role: 'director', origin: 'Bollywood', starPower: 84, craftScore: 89, fee: 9_000_000, specialty: 'horror_comedy', archetype: 'Folklore Blockbuster Maker' },
  { id: 'dir_siddharth', name: 'Siddharth Nair', role: 'director', origin: 'Bollywood', starPower: 86, craftScore: 84, fee: 12_000_000, specialty: 'spy_thriller', archetype: 'Stylish Action Specialist' },
  { id: 'dir_denis', name: 'Henri Villeneuve', role: 'director', origin: 'Hollywood', starPower: 94, craftScore: 97, fee: 24_000_000, specialty: 'sci_fi', archetype: 'IMAX Worldbuilder' },
  { id: 'dir_nolan', name: 'Christopher Sterling', role: 'director', origin: 'Hollywood', starPower: 99, craftScore: 98, fee: 32_000_000, specialty: 'sci_fi', archetype: 'Event Cinema Legend' },
  { id: 'dir_meera', name: 'Meera Sen', role: 'director', origin: 'Global', starPower: 76, craftScore: 95, fee: 5_500_000, specialty: 'indie_prestige', archetype: 'Festival Award Darling' },
  { id: 'dir_anurag', name: 'Rohan Kashyap', role: 'director', origin: 'Bollywood', starPower: 78, craftScore: 90, fee: 6_000_000, specialty: 'biopic', archetype: 'Grounded Storytelling Ace' },
];

export const PR_CAMPAIGNS: PRCampaignDef[] = [
  {
    id: 'teaser_drop',
    name: 'Global Teaser Drop',
    platform: 'YouTube',
    cost: 4_500_000,
    followerGainBase: 650_000,
    hypeGainBase: 14,
    reputationGain: 2,
    cooldownWeeks: 2,
    description: 'Synchronized 90-second 4K IMAX teaser drop breaking 24-hour view records.',
  },
  {
    id: 'viral_reel',
    name: 'Viral Dance Hook Challenge',
    platform: 'Instagram',
    cost: 2_000_000,
    followerGainBase: 900_000,
    hypeGainBase: 11,
    reputationGain: 1,
    cooldownWeeks: 1,
    description: 'Commission top creators across Mumbai, Dubai & London to ignite a soundtrack reel trend.',
  },
  {
    id: 'talk_show',
    name: 'Late-Night & Kapil Press Blitz',
    platform: 'Global Press',
    cost: 3_500_000,
    followerGainBase: 420_000,
    hypeGainBase: 12,
    reputationGain: 3,
    cooldownWeeks: 2,
    description: 'Charm audiences from Mumbai weekend comedy stages to Jimmy/Graham Norton sofas.',
  },
  {
    id: 'fan_summit',
    name: 'Pan-India Fan Stadium Summit',
    platform: 'Instagram',
    cost: 8_000_000,
    followerGainBase: 1_250_000,
    hypeGainBase: 20,
    reputationGain: 4,
    cooldownWeeks: 4,
    description: '30,000-seat live trailer launch in Hyderabad, Mumbai & Dubai with drone light show.',
  },
  {
    id: 'x_spaces',
    name: 'Director / Star AMA Trendstorm',
    platform: 'X',
    cost: 1_200_000,
    followerGainBase: 380_000,
    hypeGainBase: 8,
    reputationGain: 2,
    cooldownWeeks: 1,
    description: 'Live candid Q&A session turning film Twitter/X into a #1 worldwide trending storm.',
  },
  {
    id: 'damage_control',
    name: 'Prestige Vanity Feature & Crisis PR',
    platform: 'Global Press',
    cost: 6_000_000,
    followerGainBase: 300_000,
    hypeGainBase: 9,
    reputationGain: 6,
    cooldownWeeks: 3,
    description: 'Cover profile resetting sentiment, soothing critics, and boosting global awards visibility.',
  },
];

export const RIVAL_MOVIE_TITLES: Record<string, string[]> = {
  yrf: ['Alpha Protocol', 'Warpath II', 'Tiger: Midnight Run', 'Monsoon Hearts', 'Pathaan Zero'],
  dharma: ['Raja & Rani in London', 'Kuch Baatein 2026', 'Brahma: Astral Tide', 'Velvet Vows', 'Students of Tomorrow'],
  red_chillies: ['Kingmaker', 'Apex Zero', 'Metro Inferno', 'Jawan: Red Dawn', 'Skyline Pulse'],
  maddock: ['Bhediya: Blood Moon', 'Stree: The Third Night', 'Vampires of Old Delhi', 'Shaitaan Bazaar', 'Munjya Returns'],
  excel: ['Farzi Nights', 'Don: Singapore Heist', 'Zindagi Encore', 'Mumbai Harbour', 'Mirzapur The Film'],
  tseries: ['Animal: Bloodline', 'Aashiqui Encore', 'Bhool: Palace Echoes', 'Raag: The Composer', 'Border Horizon'],
  warner: ['Dune: Messiah Rising', 'Gotham Nocturne', 'Orbital Fault', 'The Emerald Crown', 'Horizon Drift'],
  universal: ['Apex Velocity XI', 'Jurassic Dominion: Wild', 'Neon Tokyo', 'Titan Odyssey', 'The Last Symphony'],
  disney: ['Avengers: Secret Realm', 'Avatar: Ash & Sea', 'Starlight Rebels', 'Solaris Kingdom', 'Chronicles of Dawn'],
  a24: ['Quiet Hours in Kyoto', 'Glass Orchard', 'After the Monsoon', 'Silver Tongue', 'The Projectionist'],
};

export const PLAYER_TITLE_IDEAS: Record<GenreId, string[]> = {
  action_masala: ['Agni Express', 'Dhaakad Empire', 'Sultan of Streets', 'Loha: Iron Dawn', 'Kranti 2026'],
  sci_fi: ['Kalki: Starborne', 'Project Vikram', 'Surya Orbital', 'Chronos Mumbai', 'The Zero Meridian'],
  romance_drama: ['Letters from Shimla', 'Baarish in Paris', 'Two Tickets to Goa', 'Noor & Kabir', 'Midnight in Bandra'],
  biopic: ['The Architect of Dreams', 'Voice of Bharat', 'Iron Rocket', 'The Maestro of Banaras', 'Empire of Silk'],
  horror_comedy: ['Bhoot Bangla 404', 'Ghosts of Chandni Chowk', 'Chudail Wedding', 'Haunted Haveli', 'Midnight Baraat'],
  spy_thriller: ['Operation Trident', 'Shadow Cell', 'RAW Protocol', 'Cipher: Geneva', 'Black Lotus'],
  mythology: ['Vanara: The First Bow', 'Shiva: Horizon', 'Maharathi Karna', 'Garuda Chronicles', 'Indra’s Forge'],
  musical: ['Disco Nights 1989', 'Raag & Rhythm', 'Symphony of Malabar', 'Encore Mumbai', 'Golden Vinyl'],
  indie_prestige: ['Monsoon Geometry', 'The Last Projection', 'Salt & Saffron', 'Paper Boats', 'Quiet Harbour'],
};

export const INITIAL_HASHTAG_POOL: Array<{ tag: string; category: 'Bollywood' | 'Hollywood' | 'Pan-India' | 'Music' | 'Awards' }> = [
  { tag: '#PanIndia2026', category: 'Pan-India' },
  { tag: '#DiwaliClash', category: 'Bollywood' },
  { tag: '#IMAXExperience', category: 'Hollywood' },
  { tag: '#SpyUniverse', category: 'Bollywood' },
  { tag: '#Oscars2026', category: 'Awards' },
  { tag: '#ChartbusterOST', category: 'Music' },
  { tag: '#HorrorComedyEra', category: 'Bollywood' },
  { tag: '#1000CrClub', category: 'Pan-India' },
  { tag: '#CannesPremiere', category: 'Awards' },
  { tag: '#GlobalBoxOffice', category: 'Hollywood' },
];

export const NEWS_2026_TEMPLATES: Array<{
  category: 'Box Office' | 'Clash' | 'Streaming' | 'Bollywood' | 'Hollywood' | 'Awards';
  headline: string;
  body: string;
}> = [
  {
    category: 'Streaming',
    headline: 'Global OTT giants bid aggressively for 8-week theatrical-window Pan-India hits',
    body: 'Netflix, Prime Video and JioHotstar have lifted post-theatrical buyout ceilings by 22% for multi-language tentpoles.',
  },
  {
    category: 'Bollywood',
    headline: 'Single-screen revival & Tier-2 multiplex boom drives surprise ₹200 Cr+ domestic runs',
    body: 'Audiences across Jaipur, Lucknow, Indore and Patna are turning horror-comedies and action dramas into unstoppable legs.',
  },
  {
    category: 'Hollywood',
    headline: 'IMAX & Dolby PLF screens hit record 44% global share on tentpole opening weekends',
    body: 'Premium ticket pricing is offsetting flatter mid-budget attendance across North America, UK and the Middle East.',
  },
  {
    category: 'Clash',
    headline: 'Trade analysts warn festive window clashes could split Mumbai & Delhi NCR circuits',
    body: 'Exhibitors urge rival studios to stagger wide releases by at least two weeks to protect maximum screen capacity.',
  },
  {
    category: 'Box Office',
    headline: 'Overseas Indian diaspora drives record UK & GCC openings for event cinema',
    body: 'Dubai and London multiplexes add 6 AM fan shows as advance bookings smash 2025 benchmarks.',
  },
  {
    category: 'Awards',
    headline: 'International juries spotlight Indo-global co-productions ahead of festival season',
    body: 'Sound design, practical stunts and authentic regional music scores lead early critic polls.',
  },
];

export const INR_PER_USD = 84; // Display conversion: $1 = ₹84

export const CERTIFICATIONS: Array<{
  id: 'U' | 'UA' | 'A';
  label: string;
  globalTag: string;
  audienceMult: number;
  criticBonus: number;
  description: string;
}> = [
  {
    id: 'U',
    label: 'U (Universal)',
    globalTag: 'G / Family',
    audienceMult: 1.08,
    criticBonus: 0,
    description: 'Four-quadrant family appeal. Broadest multiplex turnout across India & diaspora.',
  },
  {
    id: 'UA',
    label: 'UA (Parental)',
    globalTag: 'PG-13',
    audienceMult: 1.03,
    criticBonus: 2,
    description: 'Sweet spot for Action Masala, Sci-Fi Epics, Spy Thrillers & Pan-India spectacles.',
  },
  {
    id: 'A',
    label: 'A (Adults Only)',
    globalTag: 'R-Rated',
    audienceMult: 0.92,
    criticBonus: 6,
    description: 'Smaller family footprint, but sharper edge, cult buzz & higher critic/awards upside.',
  },
];

export const FESTIVE_WINDOWS: Record<number, { label: string; boost: number; market: 'India' | 'Global' }> = {
  1: { label: 'Sankranti / Pongal', boost: 1.24, market: 'India' },
  9: { label: 'Holi Weekend', boost: 1.16, market: 'India' },
  12: { label: 'Eid Blockbuster', boost: 1.32, market: 'India' },
  22: { label: 'Summer Event Window', boost: 1.22, market: 'Global' },
  29: { label: 'Independence Day', boost: 1.26, market: 'India' },
  39: { label: 'Diwali Dhamaka', boost: 1.38, market: 'India' },
  46: { label: 'Christmas / NYE', boost: 1.34, market: 'Global' },
};

export const ACHIEVEMENTS: Array<{
  id: string;
  title: string;
  description: string;
  rewardPrestige: number;
  category: 'Box Office' | 'Empire' | 'Skills' | 'Awards' | 'Franchise';
}> = [
  { id: 'first_movie', title: 'First Clap', description: 'Greenlight your first feature film.', rewardPrestige: 2, category: 'Box Office' },
  { id: 'club_1000cr', title: '₹1,000 Cr Club', description: 'Cross $120M worldwide gross with a single film.', rewardPrestige: 4, category: 'Box Office' },
  { id: 'billion_hit', title: 'Billion-Dollar Tentpole', description: 'Gross $1.0B+ worldwide on a single movie.', rewardPrestige: 6, category: 'Box Office' },
  { id: 'studio_founder', title: 'Studio Mogul', description: 'Found or acquire your own film studio lot.', rewardPrestige: 3, category: 'Empire' },
  { id: 'skills_max', title: 'Complete Auteur', description: 'Max all 6 core skills to 100/100 ($600 max total).', rewardPrestige: 5, category: 'Skills' },
  { id: 'screens_1000', title: 'Multiplex Titan', description: 'Own 1,000+ cinema screens worldwide.', rewardPrestige: 4, category: 'Empire' },
  { id: 'buy_rival', title: 'Hostile Takeover', description: 'Acquire a rival Bollywood or Hollywood studio.', rewardPrestige: 6, category: 'Empire' },
  { id: 'number_one', title: 'King of Global Cinema', description: 'Reach #1 on Global Studio Power Rankings.', rewardPrestige: 8, category: 'Empire' },
  { id: 'first_sequel', title: 'Franchise Builder', description: 'Greenlight a sequel to one of your completed hits.', rewardPrestige: 3, category: 'Franchise' },
  { id: 'first_award', title: 'Golden Trophy', description: 'Win a major award (National, Filmfare, BAFTA, or Oscar).', rewardPrestige: 5, category: 'Awards' },
];

export const RIVAL_SUBTITLES = [
  'Rising',
  'Reckoning',
  'Aftermath',
  'Legacy',
  'Final Chapter',
  'Unbound',
  'Reloaded',
  'Vengeance',
  'Empire',
  'Eclipse',
  'Origins',
  'Resurrection',
];

export const SOUNDTRACK_PEAKS = [
  '#1 Spotify India & Global Viral 50',
  '#1 Apple Music India · 280M Streams',
  '#2 Global YouTube Trending Music',
  '#1 JioSaavn & Billboard World Albums',
  'Diamond Record · 450M+ Reels Created',
  '#3 UK Asian Charts & Top 10 Global',
];

