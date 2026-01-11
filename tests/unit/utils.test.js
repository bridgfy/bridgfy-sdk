"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Unit tests for utility functions
 */
const utils_1 = require("../../src/utils");
describe('Utility Functions', () => {
    describe('atomicToHuman', () => {
        it('should convert USDC atomic to human readable', () => {
            expect((0, utils_1.atomicToHuman)('10000000', 6)).toBe('10');
            expect((0, utils_1.atomicToHuman)('1500000', 6)).toBe('1.5');
            expect((0, utils_1.atomicToHuman)('123456', 6)).toBe('0.123456');
        });
        it('should convert ETH atomic to human readable', () => {
            expect((0, utils_1.atomicToHuman)('1000000000000000000', 18)).toBe('1');
            expect((0, utils_1.atomicToHuman)('1500000000000000000', 18)).toBe('1.5');
        });
        it('should handle zero amounts', () => {
            expect((0, utils_1.atomicToHuman)('0', 6)).toBe('0');
            expect((0, utils_1.atomicToHuman)('0', 18)).toBe('0');
        });
        it('should handle very small amounts', () => {
            expect((0, utils_1.atomicToHuman)('1', 6)).toBe('0.000001');
            expect((0, utils_1.atomicToHuman)('1', 18)).toBe('0.000000000000000001');
        });
        it('should handle large amounts', () => {
            expect((0, utils_1.atomicToHuman)('1000000000000', 6)).toBe('1000000');
        });
    });
    describe('humanToAtomic', () => {
        it('should convert USDC human to atomic', () => {
            expect((0, utils_1.humanToAtomic)(10, 6)).toBe('10000000');
            expect((0, utils_1.humanToAtomic)(1.5, 6)).toBe('1500000');
            expect((0, utils_1.humanToAtomic)('0.123456', 6)).toBe('123456');
        });
        it('should convert ETH human to atomic', () => {
            expect((0, utils_1.humanToAtomic)(1, 18)).toBe('1000000000000000000');
            expect((0, utils_1.humanToAtomic)(1.5, 18)).toBe('1500000000000000000');
        });
        it('should handle zero amounts', () => {
            expect((0, utils_1.humanToAtomic)(0, 6)).toBe('0');
            expect((0, utils_1.humanToAtomic)('0', 18)).toBe('0');
        });
        it('should handle string input', () => {
            expect((0, utils_1.humanToAtomic)('10.5', 6)).toBe('10500000');
        });
        it('should truncate extra decimals', () => {
            expect((0, utils_1.humanToAtomic)('10.1234567', 6)).toBe('10123456');
        });
        it('should pad missing decimals', () => {
            expect((0, utils_1.humanToAtomic)('10.1', 6)).toBe('10100000');
        });
    });
    describe('Round-trip conversion', () => {
        it('should convert back and forth correctly', () => {
            const amounts = ['10', '1.5', '0.123456', '1000000'];
            amounts.forEach((amount) => {
                const atomic = (0, utils_1.humanToAtomic)(amount, 6);
                const human = (0, utils_1.atomicToHuman)(atomic, 6);
                expect(human).toBe(amount);
            });
        });
    });
    describe('getTokenDecimals', () => {
        it('should return correct decimals for USDC', () => {
            expect((0, utils_1.getTokenDecimals)('USDC')).toBe(6);
            expect((0, utils_1.getTokenDecimals)('usdc')).toBe(6);
        });
        it('should return correct decimals for USDT', () => {
            expect((0, utils_1.getTokenDecimals)('USDT')).toBe(6);
        });
        it('should return correct decimals for ETH', () => {
            expect((0, utils_1.getTokenDecimals)('ETH')).toBe(18);
            expect((0, utils_1.getTokenDecimals)('WETH')).toBe(18);
        });
        it('should return 18 as default for unknown tokens', () => {
            expect((0, utils_1.getTokenDecimals)('UNKNOWN')).toBe(18);
        });
    });
    describe('getChainInfo', () => {
        it('should return Ethereum chain info', () => {
            const chain = (0, utils_1.getChainInfo)(1);
            expect(chain).toBeDefined();
            expect(chain?.name).toBe('Ethereum');
            expect(chain?.key).toBe('ethereum');
            expect(chain?.explorerUrl).toBe('https://etherscan.io');
        });
        it('should return Polygon chain info', () => {
            const chain = (0, utils_1.getChainInfo)(137);
            expect(chain).toBeDefined();
            expect(chain?.name).toBe('Polygon');
            expect(chain?.key).toBe('polygon');
        });
        it('should return Base chain info', () => {
            const chain = (0, utils_1.getChainInfo)(8453);
            expect(chain).toBeDefined();
            expect(chain?.name).toBe('Base');
            expect(chain?.key).toBe('base');
        });
        it('should return undefined for unknown chain', () => {
            const chain = (0, utils_1.getChainInfo)(99999);
            expect(chain).toBeUndefined();
        });
    });
    describe('getExplorerUrl', () => {
        it('should return Ethereum explorer URL', () => {
            const url = (0, utils_1.getExplorerUrl)(1, '0xabc123');
            expect(url).toBe('https://etherscan.io/tx/0xabc123');
        });
        it('should return Polygon explorer URL', () => {
            const url = (0, utils_1.getExplorerUrl)(137, '0xdef456');
            expect(url).toBe('https://polygonscan.com/tx/0xdef456');
        });
        it('should return null for unknown chain', () => {
            const url = (0, utils_1.getExplorerUrl)(99999, '0xabc123');
            expect(url).toBeNull();
        });
    });
    describe('Status helper functions', () => {
        describe('isTerminalStatus', () => {
            it('should return true for terminal statuses', () => {
                expect((0, utils_1.isTerminalStatus)('SUCCESS')).toBe(true);
                expect((0, utils_1.isTerminalStatus)('FAILED_UNROUTABLE_MAIN')).toBe(true);
                expect((0, utils_1.isTerminalStatus)('DEAD_LETTER')).toBe(true);
                expect((0, utils_1.isTerminalStatus)('TOKEN_BLACKLISTED')).toBe(true);
            });
            it('should return false for non-terminal statuses', () => {
                expect((0, utils_1.isTerminalStatus)('PENDING')).toBe(false);
                expect((0, utils_1.isTerminalStatus)('RUNNING')).toBe(false);
            });
        });
        describe('isSuccessStatus', () => {
            it('should return true only for SUCCESS', () => {
                expect((0, utils_1.isSuccessStatus)('SUCCESS')).toBe(true);
            });
            it('should return false for other statuses', () => {
                expect((0, utils_1.isSuccessStatus)('PENDING')).toBe(false);
                expect((0, utils_1.isSuccessStatus)('FAILED')).toBe(false);
            });
        });
        describe('isInProgressStatus', () => {
            it('should return true for in-progress statuses', () => {
                expect((0, utils_1.isInProgressStatus)('PENDING')).toBe(true);
                expect((0, utils_1.isInProgressStatus)('RUNNING')).toBe(true);
            });
            it('should return false for terminal statuses', () => {
                expect((0, utils_1.isInProgressStatus)('SUCCESS')).toBe(false);
                expect((0, utils_1.isInProgressStatus)('FAILED')).toBe(false);
            });
        });
        describe('isFailedStatus', () => {
            it('should return true for failed statuses', () => {
                expect((0, utils_1.isFailedStatus)('FAILED')).toBe(true);
                expect((0, utils_1.isFailedStatus)('FAILED_UNROUTABLE_MAIN')).toBe(true);
                expect((0, utils_1.isFailedStatus)('DEAD_LETTER')).toBe(true);
            });
            it('should return false for success or in-progress', () => {
                expect((0, utils_1.isFailedStatus)('SUCCESS')).toBe(false);
                expect((0, utils_1.isFailedStatus)('PENDING')).toBe(false);
            });
        });
    });
    describe('getStatusMessage', () => {
        it('should return correct message for SUCCESS', () => {
            expect((0, utils_1.getStatusMessage)('SUCCESS')).toBe('Transfer complete!');
        });
        it('should return correct message for PENDING', () => {
            expect((0, utils_1.getStatusMessage)('PENDING')).toBe('Processing your transfer...');
        });
        it('should return correct message for RUNNING', () => {
            expect((0, utils_1.getStatusMessage)('RUNNING')).toBe('Transfer in progress...');
        });
        it('should return retry message for retryable failures', () => {
            const message = (0, utils_1.getStatusMessage)('FAILED', true, 2);
            expect(message).toContain('retry');
            expect(message).toContain('2');
        });
        it('should return specific messages for error statuses', () => {
            expect((0, utils_1.getStatusMessage)('FAILED_INSUFFICIENT_AFTER_FEES')).toBe('Deposit amount too small to cover fees.');
            expect((0, utils_1.getStatusMessage)('TOKEN_BLACKLISTED')).toBe('This token cannot be processed.');
        });
    });
    describe('isValidAddress', () => {
        it('should return true for valid Ethereum addresses', () => {
            expect((0, utils_1.isValidAddress)('0x742D35cC6634C0532925A3b844bc9E7595f0BEb8')).toBe(true);
            expect((0, utils_1.isValidAddress)('0x0000000000000000000000000000000000000000')).toBe(true);
        });
        it('should return false for invalid addresses', () => {
            expect((0, utils_1.isValidAddress)('not-an-address')).toBe(false);
            expect((0, utils_1.isValidAddress)('0x123')).toBe(false);
            expect((0, utils_1.isValidAddress)('742d35Cc6634C0532925a3b844Bc9e7595f0bEb8')).toBe(false);
            expect((0, utils_1.isValidAddress)('')).toBe(false);
        });
        it('should handle case sensitivity', () => {
            expect((0, utils_1.isValidAddress)('0xABC123def456ABC123def456ABC123def456ABC1')).toBe(true);
        });
    });
    describe('isValidChainId', () => {
        it('should return true for supported chains', () => {
            expect((0, utils_1.isValidChainId)(1)).toBe(true); // Ethereum
            expect((0, utils_1.isValidChainId)(137)).toBe(true); // Polygon
            expect((0, utils_1.isValidChainId)(8453)).toBe(true); // Base
            expect((0, utils_1.isValidChainId)(42161)).toBe(true); // Arbitrum
            expect((0, utils_1.isValidChainId)(43114)).toBe(true); // Avalanche
        });
        it('should return false for unsupported chains', () => {
            expect((0, utils_1.isValidChainId)(99999)).toBe(false);
            expect((0, utils_1.isValidChainId)(0)).toBe(false);
        });
    });
    describe('sleep', () => {
        it('should sleep for specified duration', async () => {
            const start = Date.now();
            await (0, utils_1.sleep)(100);
            const duration = Date.now() - start;
            expect(duration).toBeGreaterThanOrEqual(90); // Allow some margin
        });
    });
    describe('formatDate', () => {
        it('should format ISO date string', () => {
            const dateString = '2026-01-01T00:00:00.000Z';
            const formatted = (0, utils_1.formatDate)(dateString);
            expect(formatted).toBeTruthy();
            expect(typeof formatted).toBe('string');
        });
    });
    describe('calculateSlippage', () => {
        it('should calculate slippage correctly', () => {
            // Expected: 100, Actual: 95 = 5% slippage
            const slippage = (0, utils_1.calculateSlippage)('100', '95');
            expect(slippage).toBe(5);
        });
        it('should handle zero slippage', () => {
            const slippage = (0, utils_1.calculateSlippage)('100', '100');
            expect(slippage).toBe(0);
        });
        it('should handle zero expected', () => {
            const slippage = (0, utils_1.calculateSlippage)('0', '0');
            expect(slippage).toBe(0);
        });
        it('should calculate decimal slippage', () => {
            // Expected: 1000, Actual: 995 = 0.5% slippage
            const slippage = (0, utils_1.calculateSlippage)('1000', '995');
            expect(slippage).toBe(0.5);
        });
    });
});
//# sourceMappingURL=utils.test.js.map