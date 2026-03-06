export interface Token {
  symbol: string;
  name: string;
  mint: string;
  decimals: number;
  icon: string; // Short text symbol (not emoji)
  popular: boolean;
}

export const SUPPORTED_TOKENS: Token[] = [
  {
    symbol: "SOL",
    name: "Solana",
    mint: "So11111111111111111111111111111111111111112", // Wrapped SOL
    decimals: 9,
    icon: "◎",
    popular: true,
  },
  {
    symbol: "USDC",
    name: "USD Coin",
    mint: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
    decimals: 6,
    icon: "$",
    popular: true,
  },
  {
    symbol: "USDT",
    name: "Tether USD",
    mint: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
    decimals: 6,
    icon: "₮",
    popular: true,
  },
  {
    symbol: "BONK",
    name: "Bonk",
    mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    decimals: 5,
    icon: "B",
    popular: true,
  },
];

export const getTokenBySymbol = (symbol: string): Token | undefined => {
  return SUPPORTED_TOKENS.find((t) => t.symbol === symbol);
};

export const formatTokenAmount = (amount: number, decimals: number): string => {
  return amount.toFixed(Math.min(decimals, 6));
};

export const PRESET_AMOUNTS = {
  SOL: [
    { label: 'Coffee', value: 0.01 },
    { label: 'Slice', value: 0.05 },
    { label: 'Meal', value: 0.1 },
    { label: 'Generous', value: 0.5 },
  ],
  USDC: [
    { label: 'Coffee', value: 3 },
    { label: 'Slice', value: 5 },
    { label: 'Meal', value: 10 },
    { label: 'Generous', value: 20 },
  ],
  USDT: [
    { label: 'Coffee', value: 3 },
    { label: 'Slice', value: 5 },
    { label: 'Meal', value: 10 },
    { label: 'Generous', value: 20 },
  ],
  BONK: [
    { label: 'Coffee', value: 1000 },
    { label: 'Slice', value: 5000 },
    { label: 'Meal', value: 10000 },
    { label: 'Generous', value: 50000 },
  ],
};