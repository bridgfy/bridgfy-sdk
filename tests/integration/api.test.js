"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Integration tests for API interactions
 */
const client_1 = require("../../src/client");
const errors_1 = require("../../src/errors");
const mock_server_1 = require("../helpers/mock-server");
const nock_1 = __importDefault(require("nock"));
describe('API Integration Tests', () => {
    let client;
    beforeEach(() => {
        client = new client_1.BridgfyClient({
            apiKey: mock_server_1.MOCK_API_KEY,
            baseUrl: mock_server_1.MOCK_BASE_URL,
        });
    });
    afterEach(() => {
        (0, mock_server_1.cleanupMocks)();
    });
    describe('Deposit Intent Flow', () => {
        it('should complete full deposit intent creation flow', async () => {
            const userId = 'integration-test-user';
            // Step 1: Create deposit intent
            (0, mock_server_1.mockCreateDepositIntent)(userId);
            const intent = await client.createDepositIntent({
                userId,
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(intent.depositAddress).toBeTruthy();
            expect(intent.userId).toBe(userId);
            // Step 2: Retrieve deposit intent
            (0, mock_server_1.mockGetDepositIntent)(userId);
            const retrieved = await client.getDepositIntent(userId);
            expect(retrieved.depositAddress).toBe(intent.depositAddress);
            expect(retrieved.userId).toBe(userId);
        });
        it('should handle updating existing deposit intent', async () => {
            const userId = 'update-test-user';
            // Create initial intent
            (0, mock_server_1.mockCreateDepositIntent)(userId);
            const intent1 = await client.createDepositIntent({
                userId,
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(intent1).toBeDefined();
            // Update with new parameters
            (0, mock_server_1.mockCreateDepositIntent)(userId);
            const intent2 = await client.createDepositIntent({
                userId,
                targetChainId: 8453, // Change to Base
                targetTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(intent2).toBeDefined();
        });
    });
    describe('Simulation Flow', () => {
        it('should simulate deposit before creating intent', async () => {
            (0, mock_server_1.mockSimulateDeposit)();
            const simulation = await client.simulateDeposit({
                userId: 'sim-user',
                fromChainId: 8453,
                fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
                amountInAtomic: '10000000',
                overrideTargetChainId: 137,
                overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(simulation.amountOutExpectedAtomic).toBeTruthy();
            expect(simulation.gasFeeRaw).toBeTruthy();
            expect(simulation.provider).toBeTruthy();
            expect(Number(simulation.amountOutExpectedAtomic)).toBeLessThan(Number(simulation.amountInAtomic));
        });
        it('should simulate with overrides', async () => {
            (0, mock_server_1.mockSimulateDeposit)();
            const simulation = await client.simulateDeposit({
                userId: 'sim-user',
                fromChainId: 8453,
                fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
                amountInAtomic: '10000000',
                overrideTargetChainId: 1,
                overrideTargetTokenAddress: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
                overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(simulation).toBeDefined();
        });
    });
    describe('Execution Tracking Flow', () => {
        it('should retrieve execution history', async () => {
            const userId = 'exec-user';
            const executions = [
                (0, mock_server_1.createMockExecution)('exec-1', 'SUCCESS'),
                (0, mock_server_1.createMockExecution)('exec-2', 'PENDING'),
                (0, mock_server_1.createMockExecution)('exec-3', 'SUCCESS'),
            ];
            (0, mock_server_1.mockGetExecutions)(userId, executions);
            const result = await client.getExecutions(userId);
            expect(result).toHaveLength(3);
            expect(result[0].status).toBe('SUCCESS');
        });
        it('should filter executions by status', async () => {
            const userId = 'filter-user';
            const successExecutions = [(0, mock_server_1.createMockExecution)('exec-1', 'SUCCESS')];
            (0, mock_server_1.mockGetExecutions)(userId, successExecutions);
            const result = await client.getExecutions(userId, {
                status: 'SUCCESS',
            });
            expect(result).toHaveLength(1);
            expect(result[0].status).toBe('SUCCESS');
        });
        it('should paginate executions', async () => {
            const userId = 'page-user';
            // Mock first page
            (0, mock_server_1.mockGetExecutions)(userId, [
                (0, mock_server_1.createMockExecution)('exec-1', 'SUCCESS'),
                (0, mock_server_1.createMockExecution)('exec-2', 'SUCCESS'),
            ]);
            const page1 = await client.getExecutions(userId, {
                limit: 2,
                offset: 0,
            });
            expect(page1).toHaveLength(2);
        });
    });
    describe('Error Handling', () => {
        it('should handle 400 validation errors', async () => {
            (0, mock_server_1.mockApiError)('post', '/api/deposit-intents', 400, 'Invalid chain ID');
            await expect(client.createDepositIntent({
                userId: 'test',
                targetChainId: 99999,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            })).rejects.toThrow(errors_1.BridgfyApiError);
        });
        it('should handle 401 authentication errors', async () => {
            (0, mock_server_1.mockApiError)('get', '/api/users/test/deposit-intent', 401, 'Invalid API key');
            await expect(client.getDepositIntent('test')).rejects.toThrow(errors_1.BridgfyApiError);
        });
        it('should handle 404 not found errors', async () => {
            (0, mock_server_1.mockApiError)('get', '/api/users/unknown/deposit-intent', 404, 'User not found');
            await expect(client.getDepositIntent('unknown')).rejects.toThrow(errors_1.BridgfyApiError);
        });
        it('should handle 429 rate limit errors', async () => {
            (0, mock_server_1.mockApiError)('post', '/api/deposit-intents', 429, 'Rate limit exceeded');
            await expect(client.createDepositIntent({
                userId: 'test',
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            })).rejects.toThrow(errors_1.BridgfyApiError);
        });
        it('should handle 500 server errors', async () => {
            (0, nock_1.default)(mock_server_1.MOCK_BASE_URL)
                .post('/api/deposit-intents')
                .matchHeader('x-api-key', mock_server_1.MOCK_API_KEY)
                .reply(500, {
                statusCode: 500,
                message: 'Internal server error',
                error: 'Internal Server Error',
            });
            await expect(client.createDepositIntent({
                userId: 'test',
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            })).rejects.toThrow(errors_1.BridgfyApiError);
        });
    });
    describe('API Error Details', () => {
        it('should extract error details from API response', async () => {
            (0, nock_1.default)(mock_server_1.MOCK_BASE_URL)
                .post('/api/deposit-intents')
                .matchHeader('x-api-key', mock_server_1.MOCK_API_KEY)
                .reply(400, {
                statusCode: 400,
                message: 'Validation failed',
                error: 'Bad Request',
                details: {
                    field: 'targetChainId',
                    reason: 'Unsupported chain',
                },
            });
            try {
                await client.createDepositIntent({
                    userId: 'test',
                    targetChainId: 99999,
                    targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                    targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
                });
                fail('Should have thrown error');
            }
            catch (error) {
                expect(error).toBeInstanceOf(errors_1.BridgfyApiError);
                if (error instanceof errors_1.BridgfyApiError) {
                    expect(error.details).toBeDefined();
                    expect(error.details?.field).toBe('targetChainId');
                    expect(error.isValidationError()).toBe(true);
                }
            }
        });
    });
    describe('Multiple API Calls', () => {
        it('should handle multiple sequential API calls', async () => {
            const userId = 'multi-user';
            // Create intent
            (0, mock_server_1.mockCreateDepositIntent)(userId);
            const intent = await client.createDepositIntent({
                userId,
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(intent).toBeDefined();
            // Simulate deposit
            (0, mock_server_1.mockSimulateDeposit)();
            const simulation = await client.simulateDeposit({
                userId,
                fromChainId: 8453,
                fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
                amountInAtomic: '10000000',
                overrideTargetChainId: 137,
                overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(simulation).toBeDefined();
            // Get executions
            (0, mock_server_1.mockGetExecutions)(userId, []);
            const executions = await client.getExecutions(userId);
            expect(executions).toHaveLength(0);
        });
    });
});
//# sourceMappingURL=api.test.js.map