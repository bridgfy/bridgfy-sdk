/**
 * Unit tests for utility functions
 */
import {
  atomicToHuman,
  humanToAtomic,
  getTokenDecimals,
  getChainInfo,
  getExplorerUrl,
  isTerminalStatus,
  isSuccessStatus,
  isInProgressStatus,
  isFailedStatus,
  getStatusMessage,
  isValidAddress,
  isValidChainId,
  sleep,
  formatDate,
  calculateSlippage,
  toChecksumAddress,
  isChecksummedAddress,
} from '../../src/utils';

describe('Utility Functions', () => {
  describe('atomicToHuman', () => {
    it('should convert USDC atomic to human readable', () => {
      expect(atomicToHuman('10000000', 6)).toBe('10');
      expect(atomicToHuman('1500000', 6)).toBe('1.5');
      expect(atomicToHuman('123456', 6)).toBe('0.123456');
    });

    it('should convert ETH atomic to human readable', () => {
      expect(atomicToHuman('1000000000000000000', 18)).toBe('1');
      expect(atomicToHuman('1500000000000000000', 18)).toBe('1.5');
    });

    it('should handle zero amounts', () => {
      expect(atomicToHuman('0', 6)).toBe('0');
      expect(atomicToHuman('0', 18)).toBe('0');
    });

    it('should handle very small amounts', () => {
      expect(atomicToHuman('1', 6)).toBe('0.000001');
      expect(atomicToHuman('1', 18)).toBe('0.000000000000000001');
    });

    it('should handle large amounts', () => {
      expect(atomicToHuman('1000000000000', 6)).toBe('1000000');
    });
  });

  describe('humanToAtomic', () => {
    it('should convert USDC human to atomic', () => {
      expect(humanToAtomic(10, 6)).toBe('10000000');
      expect(humanToAtomic(1.5, 6)).toBe('1500000');
      expect(humanToAtomic('0.123456', 6)).toBe('123456');
    });

    it('should convert ETH human to atomic', () => {
      expect(humanToAtomic(1, 18)).toBe('1000000000000000000');
      expect(humanToAtomic(1.5, 18)).toBe('1500000000000000000');
    });

    it('should handle zero amounts', () => {
      expect(humanToAtomic(0, 6)).toBe('0');
      expect(humanToAtomic('0', 18)).toBe('0');
    });

    it('should handle string input', () => {
      expect(humanToAtomic('10.5', 6)).toBe('10500000');
    });

    it('should truncate extra decimals', () => {
      expect(humanToAtomic('10.1234567', 6)).toBe('10123456');
    });

    it('should pad missing decimals', () => {
      expect(humanToAtomic('10.1', 6)).toBe('10100000');
    });
  });

  describe('Round-trip conversion', () => {
    it('should convert back and forth correctly', () => {
      const amounts = ['10', '1.5', '0.123456', '1000000'];
      amounts.forEach((amount) => {
        const atomic = humanToAtomic(amount, 6);
        const human = atomicToHuman(atomic, 6);
        expect(human).toBe(amount);
      });
    });
  });

  describe('getTokenDecimals', () => {
    it('should return correct decimals for USDC', () => {
      expect(getTokenDecimals('USDC')).toBe(6);
      expect(getTokenDecimals('usdc')).toBe(6);
    });

    it('should return correct decimals for USDT', () => {
      expect(getTokenDecimals('USDT')).toBe(6);
    });

    it('should return correct decimals for ETH', () => {
      expect(getTokenDecimals('ETH')).toBe(18);
      expect(getTokenDecimals('WETH')).toBe(18);
    });

    it('should return 18 as default for unknown tokens', () => {
      expect(getTokenDecimals('UNKNOWN')).toBe(18);
    });
  });

  describe('getChainInfo', () => {
    it('should return Ethereum chain info', () => {
      const chain = getChainInfo(1);
      expect(chain).toBeDefined();
      expect(chain?.name).toBe('Ethereum');
      expect(chain?.key).toBe('ethereum');
      expect(chain?.explorerUrl).toBe('https://etherscan.io');
    });

    it('should return Polygon chain info', () => {
      const chain = getChainInfo(137);
      expect(chain).toBeDefined();
      expect(chain?.name).toBe('Polygon');
      expect(chain?.key).toBe('polygon');
    });

    it('should return Base chain info', () => {
      const chain = getChainInfo(8453);
      expect(chain).toBeDefined();
      expect(chain?.name).toBe('Base');
      expect(chain?.key).toBe('base');
    });

    it('should return undefined for unknown chain', () => {
      const chain = getChainInfo(99999);
      expect(chain).toBeUndefined();
    });
  });

  describe('getExplorerUrl', () => {
    it('should return Ethereum explorer URL', () => {
      const url = getExplorerUrl(1, '0xabc123');
      expect(url).toBe('https://etherscan.io/tx/0xabc123');
    });

    it('should return Polygon explorer URL', () => {
      const url = getExplorerUrl(137, '0xdef456');
      expect(url).toBe('https://polygonscan.com/tx/0xdef456');
    });

    it('should return null for unknown chain', () => {
      const url = getExplorerUrl(99999, '0xabc123');
      expect(url).toBeNull();
    });
  });

  describe('Status helper functions', () => {
    describe('isTerminalStatus', () => {
      it('should return true for terminal statuses', () => {
        expect(isTerminalStatus('SUCCESS')).toBe(true);
        expect(isTerminalStatus('FAILED_UNROUTABLE_MAIN')).toBe(true);
        expect(isTerminalStatus('DEAD_LETTER')).toBe(true);
        expect(isTerminalStatus('TOKEN_BLACKLISTED')).toBe(true);
      });

      it('should return false for non-terminal statuses', () => {
        expect(isTerminalStatus('PENDING')).toBe(false);
        expect(isTerminalStatus('RUNNING')).toBe(false);
      });
    });

    describe('isSuccessStatus', () => {
      it('should return true only for SUCCESS', () => {
        expect(isSuccessStatus('SUCCESS')).toBe(true);
      });

      it('should return false for other statuses', () => {
        expect(isSuccessStatus('PENDING')).toBe(false);
        expect(isSuccessStatus('FAILED')).toBe(false);
      });
    });

    describe('isInProgressStatus', () => {
      it('should return true for in-progress statuses', () => {
        expect(isInProgressStatus('PENDING')).toBe(true);
        expect(isInProgressStatus('RUNNING')).toBe(true);
      });

      it('should return false for terminal statuses', () => {
        expect(isInProgressStatus('SUCCESS')).toBe(false);
        expect(isInProgressStatus('FAILED')).toBe(false);
      });
    });

    describe('isFailedStatus', () => {
      it('should return true for failed statuses', () => {
        expect(isFailedStatus('FAILED')).toBe(true);
        expect(isFailedStatus('FAILED_UNROUTABLE_MAIN')).toBe(true);
        expect(isFailedStatus('DEAD_LETTER')).toBe(true);
      });

      it('should return false for success or in-progress', () => {
        expect(isFailedStatus('SUCCESS')).toBe(false);
        expect(isFailedStatus('PENDING')).toBe(false);
      });
    });
  });

  describe('getStatusMessage', () => {
    it('should return correct message for SUCCESS', () => {
      expect(getStatusMessage('SUCCESS')).toBe('Transfer complete!');
    });

    it('should return correct message for PENDING', () => {
      expect(getStatusMessage('PENDING')).toBe('Processing your transfer...');
    });

    it('should return correct message for RUNNING', () => {
      expect(getStatusMessage('RUNNING')).toBe('Transfer in progress...');
    });

    it('should return retry message for retryable FAILED', () => {
      const message = getStatusMessage('FAILED', true, 2);
      expect(message).toContain('retry');
      expect(message).toContain('2');
    });

    it('should return simple message for non-retryable FAILED', () => {
      expect(getStatusMessage('FAILED', false)).toBe('Transfer failed');
    });

    it('should return specific messages for all error statuses', () => {
      expect(getStatusMessage('FAILED_INSUFFICIENT_AFTER_FEES')).toBe(
        'Deposit amount too small to cover fees.'
      );
      expect(getStatusMessage('TOKEN_BLACKLISTED')).toBe('This token cannot be processed.');
      expect(getStatusMessage('DEAD_LETTER')).toBe(
        'Transfer failed permanently. Please contact support.'
      );
      expect(getStatusMessage('FAILED_UNROUTABLE_MAIN')).toBe('This token pair is not supported.');
      expect(getStatusMessage('QUOTA_EXCEEDED')).toBe(
        'Monthly limit reached. Please upgrade your plan.'
      );
      expect(getStatusMessage('FAILED_NO_FUNDS')).toBe('Insufficient funds in deposit account.');
      expect(getStatusMessage('FAILED_INVALID_INPUT')).toBe('Invalid transfer parameters.');
    });
  });

  describe('toChecksumAddress', () => {
    it('should convert lowercase address to checksummed format', () => {
      const lowercase = '0x742d35cc6634c0532925a3b844bc9e7595f0beb8';
      const checksummed = toChecksumAddress(lowercase);
      expect(checksummed).toBe('0x742D35cC6634C0532925A3b844bc9E7595f0BEb8');
    });

    it('should handle address without 0x prefix', () => {
      const result = toChecksumAddress('742d35cc6634c0532925a3b844bc9e7595f0beb8');
      expect(result).toBe('0x742D35cC6634C0532925A3b844bc9E7595f0BEb8');
    });

    it('should throw error for invalid address format', () => {
      expect(() => toChecksumAddress('invalid')).toThrow();
      expect(() => toChecksumAddress('0x123')).toThrow();
      expect(() => toChecksumAddress('notanaddress')).toThrow();
    });

    it('should be idempotent', () => {
      const address = '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8';
      expect(toChecksumAddress(address)).toBe(address);
    });
  });

  describe('isChecksummedAddress', () => {
    it('should return true for properly checksummed addresses', () => {
      expect(isChecksummedAddress('0x742D35cC6634C0532925A3b844bc9E7595f0BEb8')).toBe(true);
    });

    it('should return false for all-lowercase addresses', () => {
      expect(isChecksummedAddress('0x742d35cc6634c0532925a3b844bc9e7595f0beb8')).toBe(false);
    });

    it('should return false for all-uppercase addresses', () => {
      expect(isChecksummedAddress('0x742D35CC6634C0532925A3B844BC9E7595F0BEB8')).toBe(false);
    });

    it('should return false for invalid addresses', () => {
      expect(isChecksummedAddress('not-an-address')).toBe(false);
      expect(isChecksummedAddress('0x123')).toBe(false);
    });

    it('should return false for incorrectly checksummed addresses', () => {
      expect(isChecksummedAddress('0x742D35cC6634C0532925A3b844bc9E7595f0BEb9')).toBe(false);
    });
  });

  describe('isValidAddress', () => {
    it('should return true for valid Ethereum addresses', () => {
      expect(isValidAddress('0x742D35cC6634C0532925A3b844bc9E7595f0BEb8')).toBe(true);
      expect(isValidAddress('0x0000000000000000000000000000000000000000')).toBe(true);
    });

    it('should return false for invalid addresses', () => {
      expect(isValidAddress('not-an-address')).toBe(false);
      expect(isValidAddress('0x123')).toBe(false);
      expect(isValidAddress('742d35Cc6634C0532925a3b844Bc9e7595f0bEb8')).toBe(false);
      expect(isValidAddress('')).toBe(false);
    });

    it('should handle case sensitivity', () => {
      expect(isValidAddress('0xABC123def456ABC123def456ABC123def456ABC1')).toBe(true);
    });

    it('should validate checksum when requireChecksum is true', () => {
      expect(isValidAddress('0x742D35cC6634C0532925A3b844bc9E7595f0BEb8', true)).toBe(true);
      expect(isValidAddress('0x742d35cc6634c0532925a3b844bc9e7595f0beb8', true)).toBe(false);
      expect(isValidAddress('0x742D35CC6634C0532925A3B844BC9E7595F0BEB8', true)).toBe(false);
    });
  });

  describe('isValidChainId', () => {
    it('should return true for supported chains', () => {
      expect(isValidChainId(1)).toBe(true); // Ethereum
      expect(isValidChainId(137)).toBe(true); // Polygon
      expect(isValidChainId(8453)).toBe(true); // Base
      expect(isValidChainId(42161)).toBe(true); // Arbitrum
      expect(isValidChainId(43114)).toBe(true); // Avalanche
    });

    it('should return false for unsupported chains', () => {
      expect(isValidChainId(99999)).toBe(false);
      expect(isValidChainId(0)).toBe(false);
    });
  });

  describe('sleep', () => {
    it('should sleep for specified duration', async () => {
      const start = Date.now();
      await sleep(100);
      const duration = Date.now() - start;
      expect(duration).toBeGreaterThanOrEqual(90); // Allow some margin
    });
  });

  describe('formatDate', () => {
    it('should format ISO date string', () => {
      const dateString = '2026-01-01T00:00:00.000Z';
      const formatted = formatDate(dateString);
      expect(formatted).toBeTruthy();
      expect(typeof formatted).toBe('string');
    });
  });

  describe('calculateSlippage', () => {
    it('should calculate slippage correctly', () => {
      // Expected: 100, Actual: 95 = 5% slippage
      const slippage = calculateSlippage('100', '95');
      expect(slippage).toBe(5);
    });

    it('should handle zero slippage', () => {
      const slippage = calculateSlippage('100', '100');
      expect(slippage).toBe(0);
    });

    it('should handle zero expected', () => {
      const slippage = calculateSlippage('0', '0');
      expect(slippage).toBe(0);
    });

    it('should calculate decimal slippage', () => {
      // Expected: 1000, Actual: 995 = 0.5% slippage
      const slippage = calculateSlippage('1000', '995');
      expect(slippage).toBe(0.5);
    });
  });
});
