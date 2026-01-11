"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Unit tests for constants
 */
const constants_1 = require("../../src/constants");
describe('Constants', () => {
    describe('Default values', () => {
        it('should have correct default base URL', () => {
            expect(constants_1.DEFAULT_BASE_URL).toBe('https://api.bridgfy.xyz');
        });
        it('should have reasonable default timeout', () => {
            expect(constants_1.DEFAULT_TIMEOUT).toBe(30000); // 30 seconds
            expect(constants_1.DEFAULT_TIMEOUT).toBeGreaterThan(0);
        });
        it('should have reasonable poll interval', () => {
            expect(constants_1.DEFAULT_POLL_INTERVAL).toBe(5000); // 5 seconds
            expect(constants_1.DEFAULT_POLL_INTERVAL).toBeGreaterThan(0);
        });
        it('should have reasonable poll timeout', () => {
            expect(constants_1.DEFAULT_POLL_TIMEOUT).toBe(300000); // 5 minutes
            expect(constants_1.DEFAULT_POLL_TIMEOUT).toBeGreaterThan(constants_1.DEFAULT_POLL_INTERVAL);
        });
    });
    describe('TERMINAL_STATUSES', () => {
        it('should include SUCCESS', () => {
            expect(constants_1.TERMINAL_STATUSES).toContain('SUCCESS');
        });
        it('should include all failure statuses', () => {
            expect(constants_1.TERMINAL_STATUSES).toContain('DEAD_LETTER');
            expect(constants_1.TERMINAL_STATUSES).toContain('TOKEN_BLACKLISTED');
            expect(constants_1.TERMINAL_STATUSES).toContain('FAILED_UNROUTABLE_MAIN');
            expect(constants_1.TERMINAL_STATUSES).toContain('FAILED_INVALID_INPUT');
            expect(constants_1.TERMINAL_STATUSES).toContain('FAILED_NO_FUNDS');
            expect(constants_1.TERMINAL_STATUSES).toContain('FAILED_INSUFFICIENT_AFTER_FEES');
            expect(constants_1.TERMINAL_STATUSES).toContain('QUOTA_EXCEEDED');
        });
        it('should not include in-progress statuses', () => {
            expect(constants_1.TERMINAL_STATUSES).not.toContain('PENDING');
            expect(constants_1.TERMINAL_STATUSES).not.toContain('RUNNING');
        });
    });
    describe('CHAINS', () => {
        it('should have Ethereum chain', () => {
            const eth = constants_1.CHAINS[1];
            expect(eth).toBeDefined();
            expect(eth.id).toBe(1);
            expect(eth.key).toBe('ethereum');
            expect(eth.name).toBe('Ethereum');
            expect(eth.nativeCurrency.symbol).toBe('ETH');
            expect(eth.explorerUrl).toBe('https://etherscan.io');
        });
        it('should have Polygon chain', () => {
            const polygon = constants_1.CHAINS[137];
            expect(polygon).toBeDefined();
            expect(polygon.id).toBe(137);
            expect(polygon.key).toBe('polygon');
            expect(polygon.name).toBe('Polygon');
            expect(polygon.nativeCurrency.symbol).toBe('MATIC');
            expect(polygon.explorerUrl).toBe('https://polygonscan.com');
        });
        it('should have Base chain', () => {
            const base = constants_1.CHAINS[8453];
            expect(base).toBeDefined();
            expect(base.id).toBe(8453);
            expect(base.key).toBe('base');
            expect(base.name).toBe('Base');
            expect(base.explorerUrl).toBe('https://basescan.org');
        });
        it('should have Arbitrum chain', () => {
            const arbitrum = constants_1.CHAINS[42161];
            expect(arbitrum).toBeDefined();
            expect(arbitrum.id).toBe(42161);
            expect(arbitrum.key).toBe('arbitrum');
            expect(arbitrum.explorerUrl).toBe('https://arbiscan.io');
        });
        it('should have Avalanche chain', () => {
            const avalanche = constants_1.CHAINS[43114];
            expect(avalanche).toBeDefined();
            expect(avalanche.id).toBe(43114);
            expect(avalanche.key).toBe('avalanche');
            expect(avalanche.explorerUrl).toBe('https://snowtrace.io');
        });
        it('should have 5 supported chains', () => {
            expect(Object.keys(constants_1.CHAINS)).toHaveLength(5);
        });
        it('should have valid structure for all chains', () => {
            Object.values(constants_1.CHAINS).forEach((chain) => {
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
            expect(constants_1.TOKEN_DECIMALS.USDC).toBe(6);
        });
        it('should have 6 decimals for USDT', () => {
            expect(constants_1.TOKEN_DECIMALS.USDT).toBe(6);
        });
        it('should have 18 decimals for DAI', () => {
            expect(constants_1.TOKEN_DECIMALS.DAI).toBe(18);
        });
        it('should have 18 decimals for ETH', () => {
            expect(constants_1.TOKEN_DECIMALS.ETH).toBe(18);
            expect(constants_1.TOKEN_DECIMALS.WETH).toBe(18);
        });
        it('should have 18 decimals for MATIC', () => {
            expect(constants_1.TOKEN_DECIMALS.MATIC).toBe(18);
            expect(constants_1.TOKEN_DECIMALS.WMATIC).toBe(18);
        });
        it('should have 18 decimals for AVAX', () => {
            expect(constants_1.TOKEN_DECIMALS.AVAX).toBe(18);
            expect(constants_1.TOKEN_DECIMALS.WAVAX).toBe(18);
        });
    });
});
//# sourceMappingURL=constants.test.js.map