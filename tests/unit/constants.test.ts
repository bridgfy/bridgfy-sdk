/**
 * Unit tests for constants
 */
import {
  DEFAULT_BASE_URL,
  DEFAULT_TIMEOUT,
  DEFAULT_POLL_INTERVAL,
  DEFAULT_POLL_TIMEOUT,
  TERMINAL_STATUSES,
  CHAINS,
  TOKEN_DECIMALS,
} from '../../src/constants';

describe('Constants', () => {
  describe('Default values', () => {
    it('should have correct default base URL', () => {
      expect(DEFAULT_BASE_URL).toBe('https://api.bridgfy.xyz');
    });

    it('should have reasonable default timeout', () => {
      expect(DEFAULT_TIMEOUT).toBe(30000); // 30 seconds
      expect(DEFAULT_TIMEOUT).toBeGreaterThan(0);
    });

    it('should have reasonable poll interval', () => {
      expect(DEFAULT_POLL_INTERVAL).toBe(5000); // 5 seconds
      expect(DEFAULT_POLL_INTERVAL).toBeGreaterThan(0);
    });

    it('should have reasonable poll timeout', () => {
      expect(DEFAULT_POLL_TIMEOUT).toBe(300000); // 5 minutes
      expect(DEFAULT_POLL_TIMEOUT).toBeGreaterThan(DEFAULT_POLL_INTERVAL);
    });
  });

  describe('TERMINAL_STATUSES', () => {
    it('should include SUCCESS', () => {
      expect(TERMINAL_STATUSES).toContain('SUCCESS');
    });

    it('should include all failure statuses', () => {
      expect(TERMINAL_STATUSES).toContain('DEAD_LETTER');
      expect(TERMINAL_STATUSES).toContain('TOKEN_BLACKLISTED');
      expect(TERMINAL_STATUSES).toContain('FAILED_UNROUTABLE_MAIN');
      expect(TERMINAL_STATUSES).toContain('FAILED_INVALID_INPUT');
      expect(TERMINAL_STATUSES).toContain('FAILED_NO_FUNDS');
      expect(TERMINAL_STATUSES).toContain('FAILED_INSUFFICIENT_AFTER_FEES');
      expect(TERMINAL_STATUSES).toContain('QUOTA_EXCEEDED');
    });

    it('should not include in-progress statuses', () => {
      expect(TERMINAL_STATUSES).not.toContain('PENDING');
      expect(TERMINAL_STATUSES).not.toContain('RUNNING');
    });
  });

  describe('CHAINS', () => {
    it('should have Ethereum chain', () => {
      const eth = CHAINS[1];
      expect(eth).toBeDefined();
      expect(eth.id).toBe(1);
      expect(eth.key).toBe('ethereum');
      expect(eth.name).toBe('Ethereum');
      expect(eth.nativeCurrency.symbol).toBe('ETH');
      expect(eth.explorerUrl).toBe('https://etherscan.io');
    });

    it('should have Polygon chain', () => {
      const polygon = CHAINS[137];
      expect(polygon).toBeDefined();
      expect(polygon.id).toBe(137);
      expect(polygon.key).toBe('polygon');
      expect(polygon.name).toBe('Polygon');
      expect(polygon.nativeCurrency.symbol).toBe('MATIC');
      expect(polygon.explorerUrl).toBe('https://polygonscan.com');
    });

    it('should have Base chain', () => {
      const base = CHAINS[8453];
      expect(base).toBeDefined();
      expect(base.id).toBe(8453);
      expect(base.key).toBe('base');
      expect(base.name).toBe('Base');
      expect(base.explorerUrl).toBe('https://basescan.org');
    });

    it('should have Arbitrum chain', () => {
      const arbitrum = CHAINS[42161];
      expect(arbitrum).toBeDefined();
      expect(arbitrum.id).toBe(42161);
      expect(arbitrum.key).toBe('arbitrum');
      expect(arbitrum.explorerUrl).toBe('https://arbiscan.io');
    });

    it('should have Avalanche chain', () => {
      const avalanche = CHAINS[43114];
      expect(avalanche).toBeDefined();
      expect(avalanche.id).toBe(43114);
      expect(avalanche.key).toBe('avalanche');
      expect(avalanche.explorerUrl).toBe('https://snowtrace.io');
    });

    it('should have 5 supported chains', () => {
      expect(Object.keys(CHAINS)).toHaveLength(5);
    });

    it('should have valid structure for all chains', () => {
      Object.values(CHAINS).forEach((chain) => {
        expect(chain.id).toBeDefined();
        expect(chain.key).toBeDefined();
        expect(chain.name).toBeDefined();
        expect(chain.nativeCurrency).toBeDefined();
        expect(chain.nativeCurrency.name).toBeDefined();
        expect(chain.nativeCurrency.symbol).toBeDefined();
        expect(chain.nativeCurrency.decimals).toBeDefined();
        expect(chain.explorerUrl).toBeDefined();
      });
    });
  });

  describe('TOKEN_DECIMALS', () => {
    it('should have 6 decimals for USDC', () => {
      expect(TOKEN_DECIMALS.USDC).toBe(6);
    });

    it('should have 6 decimals for USDT', () => {
      expect(TOKEN_DECIMALS.USDT).toBe(6);
    });

    it('should have 18 decimals for DAI', () => {
      expect(TOKEN_DECIMALS.DAI).toBe(18);
    });

    it('should have 18 decimals for ETH', () => {
      expect(TOKEN_DECIMALS.ETH).toBe(18);
      expect(TOKEN_DECIMALS.WETH).toBe(18);
    });

    it('should have 18 decimals for MATIC', () => {
      expect(TOKEN_DECIMALS.MATIC).toBe(18);
      expect(TOKEN_DECIMALS.WMATIC).toBe(18);
    });

    it('should have 18 decimals for AVAX', () => {
      expect(TOKEN_DECIMALS.AVAX).toBe(18);
      expect(TOKEN_DECIMALS.WAVAX).toBe(18);
    });
  });
});
