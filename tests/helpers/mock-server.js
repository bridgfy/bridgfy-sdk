"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MOCK_API_KEY = exports.MOCK_BASE_URL = void 0;
exports.mockCreateDepositIntent = mockCreateDepositIntent;
exports.mockGetDepositIntent = mockGetDepositIntent;
exports.mockSimulateDeposit = mockSimulateDeposit;
exports.mockGetExecutions = mockGetExecutions;
exports.mockApiError = mockApiError;
exports.mockTimeout = mockTimeout;
exports.mockHealthCheck = mockHealthCheck;
exports.cleanupMocks = cleanupMocks;
exports.createMockExecution = createMockExecution;
/**
 * Mock HTTP server utilities for testing
 */
const nock_1 = __importDefault(require("nock"));
exports.MOCK_BASE_URL = 'https://api.bridgfy.xyz';
exports.MOCK_API_KEY = 'bfy_test_key_12345';
/**
 * Mock successful deposit intent creation
 */
function mockCreateDepositIntent(userId) {
    const response = {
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
    return (0, nock_1.default)(exports.MOCK_BASE_URL)
        .post('/api/deposit-intents')
        .matchHeader('x-api-key', exports.MOCK_API_KEY)
        .reply(200, { data: response });
}
/**
 * Mock get deposit intent
 */
function mockGetDepositIntent(userId) {
    const response = {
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
    return (0, nock_1.default)(exports.MOCK_BASE_URL)
        .get(`/api/users/${encodeURIComponent(userId)}/deposit-intent`)
        .matchHeader('x-api-key', exports.MOCK_API_KEY)
        .reply(200, { data: response });
}
/**
 * Mock deposit simulation
 */
function mockSimulateDeposit() {
    const response = {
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
    return (0, nock_1.default)(exports.MOCK_BASE_URL)
        .post('/api/routing/simulate-deposit')
        .matchHeader('x-api-key', exports.MOCK_API_KEY)
        .reply(200, { data: response });
}
/**
 * Mock get executions
 */
function mockGetExecutions(userId, executions = []) {
    return (0, nock_1.default)(exports.MOCK_BASE_URL)
        .get(`/api/users/${encodeURIComponent(userId)}/executions`)
        .query(true) // Match any query parameters
        .matchHeader('x-api-key', exports.MOCK_API_KEY)
        .reply(200, { data: executions });
}
/**
 * Mock API error response
 */
function mockApiError(method, path, statusCode, message) {
    return (0, nock_1.default)(exports.MOCK_BASE_URL)[method](path)
        .matchHeader('x-api-key', exports.MOCK_API_KEY)
        .reply(statusCode, {
        statusCode,
        message,
        error: statusCode === 401 ? 'Unauthorized' : 'Bad Request',
    });
}
/**
 * Mock network timeout
 */
function mockTimeout(method, path) {
    return (0, nock_1.default)(exports.MOCK_BASE_URL)[method](path)
        .matchHeader('x-api-key', exports.MOCK_API_KEY)
        .delayConnection(5000)
        .reply(200, {});
}
/**
 * Mock health check
 */
function mockHealthCheck(success = true) {
    return (0, nock_1.default)(exports.MOCK_BASE_URL)
        .get('/api/health')
        .reply(success ? 200 : 500, { data: success });
}
/**
 * Clean up all mocks after tests
 */
function cleanupMocks() {
    nock_1.default.cleanAll();
}
/**
 * Create a sample execution object
 */
function createMockExecution(id, status = 'SUCCESS') {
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
//# sourceMappingURL=mock-server.js.map