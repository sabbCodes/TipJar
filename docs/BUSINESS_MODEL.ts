/**
 * TipJar Business Model & Monetization Strategy
 * 
 * This file documents the business model, pricing, and revenue strategies
 * for the TipJar hackathon pitch and beyond.
 */

// ============================================================================
// 1. CORE BUSINESS MODEL: HYBRID REVENUE STREAMS
// ============================================================================

export const BUSINESS_MODEL = {
  name: 'Hybrid Revenue Model',
  description: 'B2C freemium + B2B SaaS + Transaction fees',
  target: 'Solana Mobile (Seeker) ecosystem + Web3 users globally',
};

// ============================================================================
// 2. CONSUMER TIER (B2C)
// ============================================================================

export const CONSUMER_TIERS = {
  FREE: {
    name: 'Basic',
    price: 0,
    transactionFee: 0.5, // 0.5% per tip
    features: {
      tipping: true,
      scannerQR: true,
      history: true,
      stats: true,
      achievements: true,
      streaks: true,
      singleToken: true, // SOL only
    },
    pitch: 'Essential tipping for everyone',
  },
  PRO: {
    name: 'Pro',
    price: 2.99, // USD/month
    transactionFee: 0, // Free transactions
    features: {
      tipping: true,
      scannerQR: true,
      customQR: true, // Branded QR codes
      history: true,
      stats: true,
      achievements: true,
      streaks: true,
      multiToken: true, // SOL, USDC, SKR, BONK
      advancedAnalytics: true,
      dataExport: true,
      prioritySupport: true,
    },
    pitch: 'Unlimited tipping with zero fees + advanced features',
  },
};

// ============================================================================
// 3. BUSINESS TIER (B2B - Restaurants, Coffee Shops, Services)
// ============================================================================

export const BUSINESS_TIERS = {
  STARTER: {
    name: 'Starter',
    price: 29, // USD/month
    transactionFee: 0.25, // 0.25% (discounted from consumer)
    seats: 5, // Employees
    features: {
      multipleLocations: false,
      employeeManagement: true,
      tipSplitting: true,
      splitReporting: true,
      customBranding: true,
      advancedAnalytics: true,
      multiToken: true,
      dataExport: true,
      apiAccess: false,
    },
    pitch: 'Perfect for single locations with small teams',
  },
  PROFESSIONAL: {
    name: 'Professional',
    price: 79, // USD/month
    transactionFee: 0.1, // 0.1%
    seats: 25, // Employees
    features: {
      multipleLocations: true,
      employeeManagement: true,
      tipSplitting: true,
      splitReporting: true,
      customBranding: true,
      advancedAnalytics: true,
      multiToken: true,
      dataExport: true,
      apiAccess: true,
      taxReporting: true,
      webhooks: true,
      dedicatedSupport: true,
    },
    pitch: 'For growing businesses and chains',
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: null, // Custom pricing
    transactionFee: 0.05, // 0.05%
    seats: -1, // Unlimited
    features: {
      multipleLocations: true,
      employeeManagement: true,
      tipSplitting: true,
      splitReporting: true,
      customBranding: true,
      advancedAnalytics: true,
      multiToken: true,
      dataExport: true,
      apiAccess: true,
      customIntegrations: true,
      taxReporting: true,
      webhooks: true,
      dedicatedSupport: true,
      sla: true,
    },
    pitch: 'For large organizations and chains',
  },
};

// ============================================================================
// 4. SEEKER-EXCLUSIVE BENEFITS (Competitive Advantage!)
// ============================================================================

export const SEEKER_EXCLUSIVE = {
  description: 'Special features for TipJar on Solana Mobile Seeker',
  benefits: {
    zeroFees: {
      description: 'All Seeker users get 0% transaction fees on Free tier',
      value: 'Removes friction from casual tipping',
      competitive: true,
    },
    hardwareSecurity: {
      description: 'Leverage Seeker hardware wallet for instant secure tips',
      value: 'Only app with true hardware-backed transactions on Solana',
      competitive: true,
    },
    exclusiveBadges: {
      description: 'Seeker users unlock exclusive achievement badges',
      value: 'Builds community and brand loyalty',
      competitive: true,
    },
    earlyAccess: {
      description: 'Seeker users get new features 2 weeks before others',
      value: 'Creates incentive to use Seeker phone',
      competitive: true,
    },
    nativeNotifications: {
      description: 'Deep integration with Seeker notification system',
      value: 'Real-time tip received alerts',
      competitive: true,
    },
  },
  metrics: {
    targetSeekerAdoption: '50% of Seeker users within 6 months',
    estimatedAnnualMRR: '$500K (at 100K Seeker users, 10% converting to Pro)',
  },
};

// ============================================================================
// 5. SKR TOKEN INTEGRATION (Bonus Track - $10K Prize!)
// ============================================================================

export const SKR_STRATEGY = {
  description: 'Deep integration with Seeker Token for ecosystem alignment',
  mechanics: {
    earningRewards: {
      tipEarnings: {
        ratio: '10 tips = 1 SKR earned',
        description: 'Users earn SKR just by being generous',
        volatilityHedge: 'Creates utility demand for SKR',
      },
      streakBonuses: {
        //7day: '5 SKR for 7-day tipping streak',
        //30day: '25 SKR for 30-day streak',
        description: 'Incentivizes daily engagement',
      },
      monthlyChampion: {
        prize: '50 SKR for top tipper of month',
        description: 'Gamified competition creates retention',
      },
    },
    skrStaking: {
      tier1: {
        stake: '100 SKR',
        reward: '0% transaction fees forever',
        description: 'Entry level - removes fee burden',
      },
      tier2: {
        stake: '500 SKR',
        reward: 'All Pro features included',
        description: 'Mid-level - full software experience',
      },
      tier3: {
        stake: '1000+ SKR',
        reward: 'Business tier features + 10% discount on future season',
        description: 'Whale tier - maximum benefits',
      },
    },
    skrOnlyFeatures: {
      doubleStreakMultiplier: {
        mechanism: 'Tips sent in SKR earn 2x streak points',
        example: 'One SKR tip counts as 2 consecutive days',
      },
      exclusiveBadges: {
        list: ['🔍 SKR Sentinel', '💎 Seeker Elite', '👑 SKR Whale'],
        description: 'Display in leaderboards and profiles',
      },
      skrLoyaltyProgram: {
        description: 'Monthly SKR airdrops for active users',
        amount: 'Top 100 users receive 10 SKR monthly',
      },
    },
  },
  winningStrategy: {
    pitch: 'TipJar creates genuine utility for SKR by:',
    points: [
      '1. Creating demand through reward mechanics',
      '2. Staking locks up supply and reduces sell pressure',
      '3. SKR-exclusive features make token ownership valuable',
      '4. Ecosystem alignment with Seeker (not just token farming)',
    ],
  },
};

// ============================================================================
// 6. REVENUE PROJECTIONS (Hackathon → Year 1)
// ============================================================================

export const REVENUE_PROJECTIONS = {
  hackathonMVP: {
    users: 1000,
    freeUsers: 800,
    proUsers: 200,
    monthlyTransactionVolume: '$50K',
    monthlyRevenue: {
      fromFees: '$250', // 0.5% of $50K
      fromPro: '$600', // 200 users × $2.99
      total: '$850',
    },
  },
  month6: {
    users: 50000,
    freeUsers: 45000,
    proUsers: 5000,
    businessUsers: 10,
    monthlyTransactionVolume: '$5M',
    monthlyRevenue: {
      fromFees: '$25K', // 0.5% of $5M
      fromPro: '$15K', // 5000 users × $2.99
      fromBusiness: '$300', // 10 businesses × avg $30
      total: '$40.3K',
    },
  },
  year1: {
    users: 500000,
    freeUsers: 400000,
    proUsers: 90000,
    businessUsers: 1000,
    monthlyTransactionVolume: '$50M',
    monthlyRevenue: {
      fromFees: '$250K', // 0.5% of $50M
      fromPro: '$270K', // 90K users × $2.99
      fromBusiness: '$50K', // 1000 businesses × avg $50
      total: '$570K',
    },
    annualRevenue: '$6.84M',
  },
};

// ============================================================================
// 7. COMPETITIVE ADVANTAGES
// ============================================================================

export const COMPETITIVE_ADVANTAGES = [
  {
    advantage: 'Mobile-First Design',
    detail: 'Built FOR mobile, not ported FROM desktop',
    market: 'Solana Mobile Seeker ecosystem',
  },
  {
    advantage: 'Hardware Security',
    detail: 'Leverage Seeker hardware wallet for zero-trust tipping',
    market: '10x faster than software wallets',
  },
  {
    advantage: 'Multi-Token Support',
    detail: 'Tip in SOL, USDC, SKR, BONK - user chooses',
    market: 'Only app bridging crypto to real-world',
  },
  {
    advantage: 'Gamification Engine',
    detail: 'Streaks, achievements, leaderboards drive habit formation',
    market: 'Creates daily opening vs transactional use',
  },
  {
    advantage: 'SKR Integration',
    detail: 'Deep ecosystem alignment with Seeker token',
    market: 'First app to make SKR truly utility',
  },
];

// ============================================================================
// 8. PITCH TALKING POINTS
// ============================================================================

export const PITCH_TALKING_POINTS = [
  {
    section: 'Problem',
    points: [
      'Tipping is broken: cash is disappearing, digital tipping is clunky',
      'Crypto tipping is impractical: complex addresses, slow transactions',
      'Mobile-first crypto users have no crypto payment tools built for them',
    ],
  },
  {
    section: 'Solution',
    points: [
      'TipJar: Scan, tap, tip. Crypto tipping in 2 seconds.',
      'Built for Seeker phones - leveraging hardware security',
      'Gamified with streaks & achievements to create daily habits',
    ],
  },
  {
    section: 'Market',
    points: [
      'Seeker launch: 100K+ users, crypto-native audience',
      'Global: Real-world tipping market = $100B+ annually',
      'Expansion: Restaurants, baristas, street performers, delivery drivers',
    ],
  },
  {
    section: 'Business Model',
    points: [
      '0.5% transaction fees (10x cheaper than credit cards)',
      'Pro tier: $2.99/mo for power users',
      'B2B tier: $29-99/mo for businesses & employees',
    ],
  },
  {
    section: 'SKR Integration (Bonus)',
    points: [
      'Users earn SKR through tipping = creates demand',
      'SKR staking unlocks features = locks up supply',
      'Exclusive SKR badges & rewards = builds community',
    ],
  },
];
