/**
 * Bridgfy SDK - Official Node.js SDK for Bridgfy cross-chain bridging API
 *
 * @packageDocumentation
 */

// Main client
export { BridgfyClient } from './client';

// Types
export {
  ChainId,
  ChainKey,
  ExecutionStatus,
  GasFeeSkipReason,
  DepositIntent,
  CreateDepositIntentRequest,
  RoutingPolicy,
  SimulationResult,
  SimulateDepositRequest,
  Execution,
  GetExecutionsOptions,
  PollExecutionOptions,
  BridgfyConfig,
  ApiErrorResponse,
  ChainInfo,
  TokenDecimals,
} from './types';

// Errors
export {
  BridgfyError,
  BridgfyApiError,
  BridgfyConfigError,
  BridgfyNetworkError,
  BridgfyTimeoutError,
} from './errors';

// Constants
export {
  DEFAULT_BASE_URL,
  DEFAULT_TIMEOUT,
  DEFAULT_POLL_INTERVAL,
  DEFAULT_POLL_TIMEOUT,
  TERMINAL_STATUSES,
  CHAINS,
  TOKEN_DECIMALS,
} from './constants';

// Utilities
export {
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
  toChecksumAddress,
  isChecksummedAddress,
  sleep,
  formatDate,
  calculateSlippage,
} from './utils';
