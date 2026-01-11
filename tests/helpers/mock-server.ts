/**
 * Mock HTTP server utilities for testing
 */
import nock from 'nock';
import { DepositIntent, Execution, SimulationResult } from '../../src/types';

export const MOCK_BASE_URL = 'https://api.bridgfy.xyz';
export const MOCK_API_KEY = 'bfy_test_key_12345';

/**
 * Mock successful deposit intent creation
 */
export function mockCreateDepositIntent(userId: string): nock.Scope {
  const response: DepositIntent = {
    userId,
    depositAddress: '0x1234567890123456789012345678901234567890',
    targetChainId: 137,
    targetChainKey: 'polygon',
    targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
    protocolFeeBps: 50,
    sponsoredGas: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  return nock(MOCK_BASE_URL)
    .post('/api/deposit-intents')
    .matchHeader('x-api-key', MOCK_API_KEY)
    .reply(200, { data: response });
}

/**
 * Mock get deposit intent
 */
export function mockGetDepositIntent(userId: string): nock.Scope {
  const response: DepositIntent = {
    userId,
    depositAddress: '0x1234567890123456789012345678901234567890',
    targetChainId: 137,
    targetChainKey: 'polygon',
    targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
    protocolFeeBps: 50,
    sponsoredGas: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  return nock(MOCK_BASE_URL)
    .get(`/api/users/${encodeURIComponent(userId)}/deposit-intent`)
    .matchHeader('x-api-key', MOCK_API_KEY)
    .reply(200, { data: response });
}

/**
 * Mock deposit simulation
 */
export function mockSimulateDeposit(): nock.Scope {
  const response: SimulationResult = {
    userId: 'test-user',
    hasIntent: true,
    fromChainId: 8453,
    fromChainKey: 'base',
    fromTokenSymbol: 'USDC',
    amountInAtomic: '10000000',
    targetChainId: 137,
    targetChainKey: 'polygon',
    targetTokenSymbol: 'USDC',
    targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
    amountOutExpectedAtomic: '9950000',
    gasFeeRaw: '25000',
    gasFeeSkipReason: 'NONE',
    amountForSwapAtomic: '9975000',
    provider: 'LI.FI',
    policy: {
      slippageBps: 50,
      minOutputBps: 9950,
      maxDurationSeconds: 300,
      maxHops: 3,
      requiresSponsoredGas: false,
    },
  };

  return nock(MOCK_BASE_URL)
    .post('/api/routing/simulate-deposit')
    .matchHeader('x-api-key', MOCK_API_KEY)
    .reply(200, { data: response });
}

/**
 * Mock get executions
 */
export function mockGetExecutions(userId: string, executions: Execution[] = []): nock.Scope {
  return nock(MOCK_BASE_URL)
    .get(`/api/users/${encodeURIComponent(userId)}/executions`)
    .query(true) // Match any query parameters
    .matchHeader('x-api-key', MOCK_API_KEY)
    .reply(200, { data: executions });
}

/**
 * Mock API error response
 */
export function mockApiError(
  method: 'get' | 'post',
  path: string,
  statusCode: number,
  message: string
): nock.Scope {
  return nock(MOCK_BASE_URL)
    [method](path)
    .matchHeader('x-api-key', MOCK_API_KEY)
    .reply(statusCode, {
      statusCode,
      message,
      error: statusCode === 401 ? 'Unauthorized' : 'Bad Request',
    });
}

/**
 * Mock network timeout
 */
export function mockTimeout(method: 'get' | 'post', path: string): nock.Scope {
  return nock(MOCK_BASE_URL)
    [method](path)
    .matchHeader('x-api-key', MOCK_API_KEY)
    .delayConnection(5000)
    .reply(200, {});
}

/**
 * Mock health check
 */
export function mockHealthCheck(success: boolean = true): nock.Scope {
  return nock(MOCK_BASE_URL)
    .get('/api/health')
    .reply(success ? 200 : 500, { data: success });
}

/**
 * Clean up all mocks after tests
 */
export function cleanupMocks(): void {
  nock.cleanAll();
}

/**
 * Create a sample execution object
 */
export function createMockExecution(
  id: string,
  status: Execution['status'] = 'SUCCESS'
): Execution {
  return {
    id,
    routeId: 'route-123',
    userId: 'test-user',
    status,
    fromChainId: 8453,
    fromChainKey: 'base',
    fromTokenSymbol: 'USDC',
    fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    toChainId: 137,
    toChainKey: 'polygon',
    toTokenSymbol: 'USDC',
    toTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    amountIn: '10000000',
    amountOutExpected: '9950000',
    txHash: status === 'SUCCESS' ? '0xabc123' : null,
    retryable: false,
    retryCount: 0,
    lastErrorCode: null,
    lastErrorMessage: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    completedAt: status === 'SUCCESS' ? '2026-01-01T00:01:00.000Z' : null,
  };
}
