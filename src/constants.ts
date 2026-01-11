import { ChainInfo, TokenDecimals } from './types';

/**
 * Default API base URL
 */
export const DEFAULT_BASE_URL = 'https://api.bridgfy.xyz';

/**
 * Default request timeout (30 seconds)
 */
export const DEFAULT_TIMEOUT = 30000;

/**
 * Default polling interval (5 seconds)
 */
export const DEFAULT_POLL_INTERVAL = 5000;

/**
 * Default polling timeout (5 minutes)
 */
export const DEFAULT_POLL_TIMEOUT = 300000;

/**
 * Terminal execution statuses that indicate completion
 */
export const TERMINAL_STATUSES = [
  'SUCCESS',
  'DEAD_LETTER',
  'TOKEN_BLACKLISTED',
  'FAILED_UNROUTABLE_MAIN',
  'FAILED_INVALID_INPUT',
  'FAILED_NO_FUNDS',
  'FAILED_INSUFFICIENT_AFTER_FEES',
  'QUOTA_EXCEEDED',
] as const;

/**
 * Chain information mapping
 */
export const CHAINS: Record<number, ChainInfo> = {
  1: {
    id: 1,
    key: 'ethereum',
    name: 'Ethereum',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    explorerUrl: 'https://etherscan.io',
  },
  137: {
    id: 137,
    key: 'polygon',
    name: 'Polygon',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18,
    },
    explorerUrl: 'https://polygonscan.com',
  },
  8453: {
    id: 8453,
    key: 'base',
    name: 'Base',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    explorerUrl: 'https://basescan.org',
  },
  42161: {
    id: 42161,
    key: 'arbitrum',
    name: 'Arbitrum One',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
    explorerUrl: 'https://arbiscan.io',
  },
  43114: {
    id: 43114,
    key: 'avalanche',
    name: 'Avalanche C-Chain',
    nativeCurrency: {
      name: 'Avalanche',
      symbol: 'AVAX',
      decimals: 18,
    },
    explorerUrl: 'https://snowtrace.io',
  },
};

/**
 * Common token decimals
 */
export const TOKEN_DECIMALS: TokenDecimals = {
  USDC: 6,
  USDT: 6,
  DAI: 18,
  WETH: 18,
  ETH: 18,
  MATIC: 18,
  WMATIC: 18,
  AVAX: 18,
  WAVAX: 18,
};
