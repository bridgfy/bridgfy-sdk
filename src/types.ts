/**
 * Chain identifiers supported by Bridgfy
 */
export enum ChainId {
  Ethereum = 1,
  Polygon = 137,
  Base = 8453,
  Arbitrum = 42161,
  Avalanche = 43114,
}

/**
 * Chain key identifiers
 */
export type ChainKey = 'ethereum' | 'polygon' | 'base' | 'arbitrum' | 'avalanche';

/**
 * Execution status types
 */
export type ExecutionStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'SUCCESS'
  | 'FAILED'
  | 'DEAD_LETTER'
  | 'TOKEN_BLACKLISTED'
  | 'FAILED_UNROUTABLE_MAIN'
  | 'FAILED_INVALID_INPUT'
  | 'FAILED_NO_FUNDS'
  | 'FAILED_INSUFFICIENT_AFTER_FEES'
  | 'QUOTA_EXCEEDED';

/**
 * Gas fee skip reasons
 */
export type GasFeeSkipReason =
  | 'SPONSORED'
  | 'AA_ESTIMATION_FAILED'
  | 'GAS_MANAGER_REQUIRED'
  | 'NONE';

/**
 * Deposit Intent configuration
 */
export interface DepositIntent {
  userId: string;
  depositAddress: string;
  targetChainId: number;
  targetChainKey: ChainKey;
  targetTokenAddress: string;
  targetAddress: string;
  protocolFeeBps: number;
  sponsoredGas: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Request to create/update a deposit intent
 */
export interface CreateDepositIntentRequest {
  userId: string;
  targetChainId: number;
  targetTokenAddress: string;
  targetAddress: string;
}

/**
 * Routing policy configuration
 */
export interface RoutingPolicy {
  slippageBps: number;
  minOutputBps: number;
  maxDurationSeconds: number;
  maxHops: number;
  requiresSponsoredGas: boolean;
}

/**
 * Deposit simulation result
 */
export interface SimulationResult {
  userId: string;
  hasIntent: boolean;
  fromChainId: number;
  fromChainKey: ChainKey;
  fromTokenSymbol: string;
  amountInAtomic: string;
  targetChainId: number;
  targetChainKey: ChainKey;
  targetTokenSymbol: string;
  targetAddress: string;
  amountOutExpectedAtomic: string;
  gasFeeRaw: string;
  gasFeeSkipReason: GasFeeSkipReason;
  amountForSwapAtomic: string;
  provider: string;
  policy: RoutingPolicy;
}

/**
 * Request to simulate a deposit
 */
export interface SimulateDepositRequest {
  userId: string;
  fromChainId: number;
  fromTokenAddress: string;
  amountInAtomic: string;
  overrideTargetChainId?: number;
  overrideTargetTokenAddress?: string;
  overrideTargetAddress?: string;
}

/**
 * Execution record
 */
export interface Execution {
  id: string;
  routeId: string;
  userId: string;
  status: ExecutionStatus;
  fromChainId: number;
  fromChainKey: ChainKey;
  fromTokenSymbol: string;
  fromTokenAddress: string;
  toChainId: number;
  toChainKey: ChainKey;
  toTokenSymbol: string;
  toTokenAddress: string;
  amountIn: string;
  amountOutExpected: string;
  txHash: string | null;
  retryable: boolean;
  retryCount: number;
  lastErrorCode: string | null;
  lastErrorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

/**
 * Query parameters for fetching executions
 */
export interface GetExecutionsOptions {
  limit?: number;
  offset?: number;
  status?: ExecutionStatus;
}

/**
 * Options for polling execution status
 */
export interface PollExecutionOptions {
  interval?: number; // milliseconds
  timeout?: number; // milliseconds
  onUpdate?: (execution: Execution) => void;
}

/**
 * SDK configuration options
 */
export interface BridgfyConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

/**
 * API error response
 */
export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  error: string;
  details?: Record<string, unknown>;
}

/**
 * Chain information
 */
export interface ChainInfo {
  id: number;
  key: ChainKey;
  name: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  explorerUrl: string;
}

/**
 * Token decimals mapping for common tokens
 */
export interface TokenDecimals {
  USDC: number;
  USDT: number;
  DAI: number;
  WETH: number;
  ETH: number;
  MATIC: number;
  WMATIC: number;
  AVAX: number;
  WAVAX: number;
}
