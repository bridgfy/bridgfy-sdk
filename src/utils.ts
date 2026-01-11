import { CHAINS, TOKEN_DECIMALS, TERMINAL_STATUSES } from './constants';
import { ChainInfo, ExecutionStatus } from './types';
import { BridgfyConfigError } from './errors';
import { keccak256 } from 'js-sha3';

/**
 * Convert atomic units to human-readable format
 * @param atomic - Amount in atomic units (as string)
 * @param decimals - Token decimals
 * @returns Human-readable number
 */
export function atomicToHuman(atomic: string, decimals: number): string {
  const value = BigInt(atomic);
  const divisor = BigInt(10 ** decimals);
  const whole = value / divisor;
  const fraction = value % divisor;

  if (fraction === 0n) {
    return whole.toString();
  }

  const fractionStr = fraction.toString().padStart(decimals, '0').replace(/0+$/, '');
  return `${whole}.${fractionStr}`;
}

/**
 * Convert human-readable amount to atomic units
 * @param amount - Human-readable amount (as number or string)
 * @param decimals - Token decimals
 * @returns Atomic units as string
 */
export function humanToAtomic(amount: number | string, decimals: number): string {
  const amountStr = amount.toString();
  const [whole = '0', fraction = ''] = amountStr.split('.');

  // Pad or trim fraction to match decimals
  const paddedFraction = fraction.padEnd(decimals, '0').slice(0, decimals);

  // Combine and convert to bigint
  const atomicStr = whole + paddedFraction;
  return BigInt(atomicStr).toString();
}

/**
 * Get decimals for common tokens
 * @param symbol - Token symbol
 * @returns Number of decimals, or 18 as default
 */
export function getTokenDecimals(symbol: string): number {
  const upperSymbol = symbol.toUpperCase();
  return TOKEN_DECIMALS[upperSymbol as keyof typeof TOKEN_DECIMALS] ?? 18;
}

/**
 * Get chain information by chain ID
 * @param chainId - Chain ID
 * @returns Chain information or undefined
 */
export function getChainInfo(chainId: number): ChainInfo | undefined {
  return CHAINS[chainId];
}

/**
 * Get block explorer URL for a transaction
 * @param chainId - Chain ID
 * @param txHash - Transaction hash
 * @returns Explorer URL or null
 */
export function getExplorerUrl(chainId: number, txHash: string): string | null {
  const chain = CHAINS[chainId];
  if (!chain) return null;
  return `${chain.explorerUrl}/tx/${txHash}`;
}

/**
 * Check if an execution status is terminal (won't change)
 * @param status - Execution status
 * @returns True if terminal status
 */
export function isTerminalStatus(status: ExecutionStatus): boolean {
  return (TERMINAL_STATUSES as readonly string[]).includes(status);
}

/**
 * Check if an execution is successful
 * @param status - Execution status
 * @returns True if successful
 */
export function isSuccessStatus(status: ExecutionStatus): boolean {
  return status === 'SUCCESS';
}

/**
 * Check if an execution is in progress
 * @param status - Execution status
 * @returns True if in progress
 */
export function isInProgressStatus(status: ExecutionStatus): boolean {
  return status === 'PENDING' || status === 'RUNNING';
}

/**
 * Check if an execution has failed
 * @param status - Execution status
 * @returns True if failed
 */
export function isFailedStatus(status: ExecutionStatus): boolean {
  return !isSuccessStatus(status) && !isInProgressStatus(status);
}

/**
 * Get user-friendly status message
 * @param status - Execution status
 * @param retryable - Whether execution is retryable
 * @param retryCount - Number of retries
 * @returns User-friendly message
 */
export function getStatusMessage(
  status: ExecutionStatus,
  retryable: boolean = false,
  retryCount: number = 0
): string {
  switch (status) {
    case 'PENDING':
      return 'Processing your transfer...';
    case 'RUNNING':
      return 'Transfer in progress...';
    case 'SUCCESS':
      return 'Transfer complete!';
    case 'FAILED':
      if (retryable) {
        return `Transfer failed. Automatically retrying... (Attempt ${retryCount})`;
      }
      return 'Transfer failed';
    case 'DEAD_LETTER':
      return 'Transfer failed permanently. Please contact support.';
    case 'FAILED_UNROUTABLE_MAIN':
      return 'This token pair is not supported.';
    case 'FAILED_INSUFFICIENT_AFTER_FEES':
      return 'Deposit amount too small to cover fees.';
    case 'TOKEN_BLACKLISTED':
      return 'This token cannot be processed.';
    case 'QUOTA_EXCEEDED':
      return 'Monthly limit reached. Please upgrade your plan.';
    case 'FAILED_NO_FUNDS':
      return 'Insufficient funds in deposit account.';
    case 'FAILED_INVALID_INPUT':
      return 'Invalid transfer parameters.';
    default:
      return 'Unknown status';
  }
}

/**
 * Convert an Ethereum address to EIP-55 checksummed format
 * @param address - Address to checksum (with or without 0x prefix)
 * @returns Checksummed address
 * @throws Error if address format is invalid
 *
 * @example
 * ```typescript
 * const checksummed = toChecksumAddress('0x742d35cc6634c0532925a3b844bc9e7595f0beb8');
 * // Returns: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb8'
 * ```
 */
export function toChecksumAddress(address: string): string {
  // Remove 0x prefix if present and convert to lowercase
  const cleanAddress = address.toLowerCase().replace(/^0x/, '');

  // Validate format
  if (!/^[a-f0-9]{40}$/.test(cleanAddress)) {
    throw new BridgfyConfigError(`Invalid address format: ${address}`);
  }

  // Calculate keccak256 hash of lowercase address
  const hash = keccak256(cleanAddress);

  // Build checksummed address
  let checksumAddress = '0x';

  for (let i = 0; i < cleanAddress.length; i++) {
    const char = cleanAddress[i];
    // If character is a letter and corresponding hash nibble >= 8, uppercase it
    if (parseInt(hash[i], 16) >= 8) {
      checksumAddress += char.toUpperCase();
    } else {
      checksumAddress += char;
    }
  }

  return checksumAddress;
}

/**
 * Check if an Ethereum address is properly checksummed per EIP-55
 * @param address - Address to validate
 * @returns True if properly checksummed
 *
 * @example
 * ```typescript
 * isChecksummedAddress('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb8'); // true
 * isChecksummedAddress('0x742d35cc6634c0532925a3b844bc9e7595f0beb8'); // false (all lowercase)
 * ```
 */
export function isChecksummedAddress(address: string): boolean {
  // Basic format check
  if (!isValidAddress(address)) {
    return false;
  }

  // If all lowercase or all uppercase (except 0x), it's not checksummed
  const withoutPrefix = address.slice(2);
  if (
    withoutPrefix === withoutPrefix.toLowerCase() ||
    withoutPrefix === withoutPrefix.toUpperCase()
  ) {
    return false;
  }

  // Verify checksum matches
  try {
    return address === toChecksumAddress(address);
  } catch {
    return false;
  }
}

/**
 * Validate Ethereum address format
 * @param address - Address to validate
 * @param requireChecksum - If true, also validates EIP-55 checksum (default: false)
 * @returns True if valid
 *
 * @example
 * ```typescript
 * isValidAddress('0x742d35cc6634c0532925a3b844bc9e7595f0beb8'); // true
 * isValidAddress('0x742d35cc6634c0532925a3b844bc9e7595f0beb8', true); // false (not checksummed)
 * isValidAddress('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb8', true); // true (properly checksummed)
 * ```
 */
export function isValidAddress(address: string, requireChecksum: boolean = false): boolean {
  const isValidFormat = /^0x[a-fA-F0-9]{40}$/.test(address);

  if (!isValidFormat) {
    return false;
  }

  if (requireChecksum) {
    return isChecksummedAddress(address);
  }

  return true;
}

/**
 * Validate chain ID is supported
 * @param chainId - Chain ID to validate
 * @returns True if supported
 */
export function isValidChainId(chainId: number): boolean {
  return chainId in CHAINS;
}

/**
 * Sleep for a specified duration
 * @param ms - Milliseconds to sleep
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Format a date string to human-readable format
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString();
}

/**
 * Calculate percentage difference between two amounts
 * @param expected - Expected amount (atomic)
 * @param actual - Actual amount (atomic)
 * @returns Percentage difference
 */
export function calculateSlippage(expected: string, actual: string): number {
  const expectedNum = BigInt(expected);
  const actualNum = BigInt(actual);

  if (expectedNum === 0n) return 0;

  const diff = expectedNum - actualNum;
  const percentage = Number((diff * 10000n) / expectedNum) / 100;

  return percentage;
}
