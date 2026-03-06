/**
 * TipJar Seeker Integration Guide
 * 
 * Complete implementation strategy for leveraging Solana Mobile Seeker
 * ecosystem advantages
 */

// ============================================================================
// 1. SEEKER DEVICE DETECTION & FEATURES
// ============================================================================

export const SEEKER_DETECTION = {
  implementation: `
    import { Platform } from 'react-native';
    import DeviceInfo from 'react-native-device-info';
    
    export async function isSeekerDevice(): Promise<boolean> {
      try {
        // Check for Saga/Seeker specific markers
        const model = await DeviceInfo.getModel();
        const brand = await DeviceInfo.getBrand();
        
        // Seeker devices will identify as such through system properties
        return model.includes('Saga') || brand.includes('Solana Mobile');
      } catch (error) {
        return false;
      }
    }
  `,
  features: {
    hardwareWallet: 'Seeker has built-in secure element (TEE)',
    mobileWalletAdapter: 'Direct integration with Seeker wallet',
    dappStore: 'Featured placement on Seeker dApp store',
    notifications: 'Native push notifications for tip received',
  },
};

// ============================================================================
// 2. HARDWARE SECURITY INTEGRATION
// ============================================================================

export const HARDWARE_SECURITY = {
  tagline: 'Only tipping app with true hardware-backed transactions',
  implementation: `
    // TipJar already uses Mobile Wallet Adapter
    // Which on Seeker = hardware wallet signing
    
    // In your transact() call:
    await transact(async (wallet) => {
      // On Seeker: This uses TEE-backed private key
      // On other phones: Falls back to software wallet
      const signature = await wallet.signTransaction(transaction);
      return signature;
    });
  `,
  messaging: {
    strength: 'Hardware security protects every transaction',
    trust: 'Private keys never leave secure element',
    speed: 'Hardware signing is instant (no UI delays)',
  },
};

// ============================================================================
// 3. DAPP STORE OPTIMIZATION
// ============================================================================

export const DAPP_STORE_OPTIMIZATION = {
  keyMetrics: {
    appTitle: 'TipJar - Real-World Crypto Tipping',
    subtitle: 'Scan. Tap. Tip. Crypto in 2 seconds',
    description: `
      The fastest way to tip anyone, anywhere in crypto.

      • Scan QR codes to send instant tips
      • Earn streaks and achievements
      • Multi-token support (SOL, USDC, SKR, BONK)
      • 0% fees for Seeker users
      • Built for Solana Mobile ecosystem
    `,
  },
  assets: {
    icon: 'Icon should feature QR code + tip gesture (💸)',
    screenshots: [
      'Screenshot 1: QR generation - "Your Tip Code"',
      'Screenshot 2: QR scanning - "Point Camera"',
      'Screenshot 3: Preset tipping - "Quick Amounts"',
      'Screenshot 4: Streak achievement - "🔥 7 Day Streak!"',
      'Screenshot 5: Multi-token - "Tip in Any Token"',
    ],
    privacyImages: 'Show hardware security badge (🔒)',
  },
  categories: [
    'Finance',
    'Social',
    'Payments',
  ],
  tags: [
    'Solana',
    'Tipping',
    'Crypto Payments',
    'Mobile',
    'Web3',
  ],
};

// ============================================================================
// 4. SEEKER-EXCLUSIVE FEATURES CODE
// ============================================================================

export const SEEKER_EXCLUSIVE_CODE = {
  feeWaiver: `
    import { isSeekerDevice } from '../utils/deviceDetection';
    
    export async function calculateTransactionFee(
      amount: number,
      userTier: 'free' | 'pro'
    ): Promise<number> {
      const iSeekerUser = await isSeekerDevice();
      
      // Seeker users on Free tier get 0% fees
      if (iSeekerUser && userTier === 'free') {
        return 0; // 100% of tip goes to recipient
      }
      
      // Standard fees
      if (userTier === 'free') {
        return amount * 0.005; // 0.5% fee
      }
      
      return 0; // Pro users always get 0% fees
    }
  `,
  
  exclusiveBadges: `
    export const SEEKER_ACHIEVEMENTS = {
      seekerEarlyAdopter: {
        id: 'seeker_early_adopter',
        title: '🔍 Early Seeker Adopter',
        description: 'One of the first 1000 to tip on Seeker',
        emoji: '🔍',
        unlocked: false,
        requirement: 1,
      },
      seekerPowerUser: {
        id: 'seeker_power_user',
        title: '⚡ Seeker Power User',
        description: 'Send 50 tips exclusively on Seeker',
        emoji: '⚡',
        unlocked: false,
        requirement: 50,
      },
      seekerHardwareSecurity: {
        id: 'seeker_hardware_security',
        title: '🛡️ Hardware Secured',
        description: 'All tips protected by Seeker hardware wallet',
        emoji: '🛡️',
        unlocked: false,
        requirement: 1,
      },
    };
  `,
  
  nativeNotifications: `
    import * as Notifications from 'expo-notifications';
    import { isSeekerDevice } from '../utils/deviceDetection';
    
    export async function sendTipReceivedNotification(
      amount: number,
      token: string,
      sender: string
    ) {
      const iSeekerUser = await isSeekerDevice();
      
      if (iSeekerUser) {
        // Send native Seeker notification (higher priority)
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '💸 You Received a Tip!',
            body: \`\${amount} \${token} from \${sender.slice(0, 8)}...\`,
            sound: 'default',
            badge: 1,
            data: { type: 'tip_received' },
          },
          trigger: { seconds: 1 },
        });
      }
    }
  `,
};

// ============================================================================
// 5. EARLY ACCESS PROGRAM (Build Hype)
// ============================================================================

export const EARLY_ACCESS_PROGRAM = {
  name: 'Seeker Founding Tippers',
  description: 'Exclusive benefits for Seeker users who join early',
  benefits: {
    firstMonth: {
      feature: 'Free Pro tier access',
      value: 'Save $2.99',
      duration: 'First month only',
    },
    permanentFeature: {
      feature: 'Forever 0% fees',
      value: 'Save $$ on every tip',
      condition: 'Must join in first 1000 users',
    },
    exclusiveNFT: {
      feature: 'Seeker Founder Badge NFT',
      value: 'Bragging rights + community status',
      chain: 'Solana blockchain',
    },
  },
};

// ============================================================================
// 6. MARKETING MESSAGING FOR SEEKER
// ============================================================================

export const SEEKER_MARKETING = {
  taglines: [
    'TipJar: Crypto tipping built for Seeker',
    'Hardware security meets real-world tipping',
    'The Seeker app that bridges crypto to everyday payments',
    'Scan. Tap. Tip. 2 seconds on Seeker.',
  ],
  
  emailSequence: [
    {
      subject: 'TipJar is here - Tip securely on Seeker',
      body: 'The world\'s first crypto tipping app built specifically for Solana Mobile Seeker phones.',
    },
    {
      subject: 'Get 0% fees as a Seeker user (Limited time)',
      body: 'For a limited time, all Seeker users get zero transaction fees on TipJar.',
    },
    {
      subject: 'Build a tipping streak on Seeker 🔥',
      body: 'Earn achievements and SKR rewards for tipping daily on Seeker.',
    },
  ],
  
  socialMedia: {
    hashtags: [
      '#SeekerPhone',
      '#TipJar',
      '#SolanaMobile',
      '#CryptoTipping',
      '#Web3Payments',
    ],
    mentionTargets: [
      '@SolanaMobile',
      '@Seeker_phone',
      '@SolanaDevs',
    ],
  },
};

// ============================================================================
// 7. INTEGRATION CHECKLIST
// ============================================================================

export const INTEGRATION_CHECKLIST = [
  '✅ Mobile Wallet Adapter already integrated',
  '✅ Multi-token support (SOL, USDC, SKR, BONK)',
  '✅ Gamification engine (streaks, achievements)',
  '⬜ Device detection for Seeker',
  '⬜ Seeker-exclusive 0% fee logic',
  '⬜ Seeker achievements/badges',
  '⬜ Native Seeker push notifications',
  '⬜ dApp Store metadata & optimization',
  '⬜ Early access program setup',
  '⬜ Hardware security messaging in UI',
];

// ============================================================================
// 8. SUCCESS METRICS FOR SEEKER
// ============================================================================

export const SUCCESS_METRICS = {
  acquisition: {
    target: '5000 Seeker users in first 30 days',
    dataPoint: 'Track device type in analytics',
  },
  engagement: {
    target: '40% daily active rate (Seeker users)',
    dataPoint: 'Tips sent per user per day',
  },
  revenue: {
    target: '$1K MRR from Seeker users (transactions + Pro)',
    dataPoint: 'Total transaction volume + subscription MRR',
  },
  retention: {
    target: '20% 30-day retention rate',
    dataPoint: 'Monthly cohort analysis',
  },
};
