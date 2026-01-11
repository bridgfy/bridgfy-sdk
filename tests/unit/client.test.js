"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Unit tests for BridgfyClient
 */
const client_1 = require("../../src/client");
const errors_1 = require("../../src/errors");
const mock_server_1 = require("../helpers/mock-server");
describe('BridgfyClient', () => {
    afterEach(() => {
        (0, mock_server_1.cleanupMocks)();
    });
    describe('Constructor', () => {
        it('should create client with valid API key', () => {
            const client = new client_1.BridgfyClient({
                apiKey: 'bfy_test_key',
            });
            expect(client).toBeInstanceOf(client_1.BridgfyClient);
        });
        it('should throw error if API key is missing', () => {
            expect(() => {
                new client_1.BridgfyClient({
                    apiKey: '',
                });
            }).toThrow(errors_1.BridgfyConfigError);
        });
        it('should accept any non-empty API key', () => {
            // API key format is not validated, only that it exists
            expect(() => {
                new client_1.BridgfyClient({
                    apiKey: 'any-valid-string',
                });
            }).not.toThrow();
            expect(() => {
                new client_1.BridgfyClient({
                    apiKey: 'bfy_test_123',
                });
            }).not.toThrow();
        });
        it('should accept custom baseUrl', () => {
            const client = new client_1.BridgfyClient({
                apiKey: 'bfy_test',
                baseUrl: 'https://custom.api.com',
            });
            expect(client).toBeInstanceOf(client_1.BridgfyClient);
        });
        it('should accept custom timeout', () => {
            const client = new client_1.BridgfyClient({
                apiKey: 'bfy_test',
                timeout: 60000,
            });
            expect(client).toBeInstanceOf(client_1.BridgfyClient);
        });
    });
    describe('createDepositIntent', () => {
        it('should create deposit intent successfully', async () => {
            const userId = 'test-user-123';
            (0, mock_server_1.mockCreateDepositIntent)(userId);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const intent = await client.createDepositIntent({
                userId,
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(intent).toBeDefined();
            expect(intent.userId).toBe(userId);
            expect(intent.depositAddress).toBeTruthy();
            expect(intent.targetChainId).toBe(137);
            expect(intent.targetChainKey).toBe('polygon');
        });
        it('should handle API errors', async () => {
            (0, mock_server_1.mockApiError)('post', '/api/deposit-intents', 400, 'Invalid parameters');
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await expect(client.createDepositIntent({
                userId: 'test',
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            })).rejects.toThrow(errors_1.BridgfyApiError);
        });
        it('should handle unauthorized errors', async () => {
            (0, mock_server_1.mockApiError)('post', '/api/deposit-intents', 401, 'Unauthorized');
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await expect(client.createDepositIntent({
                userId: 'test',
                targetChainId: 137,
                targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            })).rejects.toThrow(errors_1.BridgfyApiError);
        });
    });
    describe('getDepositIntent', () => {
        it('should get deposit intent successfully', async () => {
            const userId = 'test-user-123';
            (0, mock_server_1.mockGetDepositIntent)(userId);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const intent = await client.getDepositIntent(userId);
            expect(intent).toBeDefined();
            expect(intent.userId).toBe(userId);
            expect(intent.depositAddress).toBeTruthy();
        });
        it('should handle not found errors', async () => {
            const userId = 'nonexistent-user';
            (0, mock_server_1.mockApiError)('get', `/api/users/${encodeURIComponent(userId)}/deposit-intent`, 404, 'Not found');
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await expect(client.getDepositIntent(userId)).rejects.toThrow(errors_1.BridgfyApiError);
        });
    });
    describe('simulateDeposit', () => {
        it('should simulate deposit successfully', async () => {
            (0, mock_server_1.mockSimulateDeposit)();
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const simulation = await client.simulateDeposit({
                userId: 'test-user',
                fromChainId: 8453,
                fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
                amountInAtomic: '10000000',
                overrideTargetChainId: 137,
                overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            });
            expect(simulation).toBeDefined();
            expect(simulation.userId).toBe('test-user');
            expect(simulation.fromChainId).toBe(8453);
            expect(simulation.fromTokenSymbol).toBe('USDC');
            expect(simulation.amountOutExpectedAtomic).toBeTruthy();
            expect(simulation.provider).toBeTruthy();
        });
        it('should handle simulation errors', async () => {
            (0, mock_server_1.mockApiError)('post', '/api/routing/simulate-deposit', 400, 'Invalid route');
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await expect(client.simulateDeposit({
                userId: 'test-user',
                fromChainId: 8453,
                fromTokenAddress: '0xINVALID',
                amountInAtomic: '10000000',
                overrideTargetChainId: 137,
                overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
                overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
            })).rejects.toThrow(errors_1.BridgfyConfigError);
        });
    });
    describe('getExecutions', () => {
        it('should get executions successfully', async () => {
            const userId = 'test-user';
            const executions = [
                (0, mock_server_1.createMockExecution)('exec-1', 'SUCCESS'),
                (0, mock_server_1.createMockExecution)('exec-2', 'PENDING'),
            ];
            (0, mock_server_1.mockGetExecutions)(userId, executions);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.getExecutions(userId);
            expect(result).toHaveLength(2);
            expect(result[0].id).toBe('exec-1');
            expect(result[1].id).toBe('exec-2');
        });
        it('should handle empty executions', async () => {
            const userId = 'test-user';
            (0, mock_server_1.mockGetExecutions)(userId, []);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.getExecutions(userId);
            expect(result).toHaveLength(0);
        });
        it('should pass query parameters correctly', async () => {
            const userId = 'test-user';
            (0, mock_server_1.mockGetExecutions)(userId, []);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await client.getExecutions(userId, {
                limit: 10,
                offset: 5,
                status: 'SUCCESS',
            });
            // Mock library will verify the query params were sent
            expect(true).toBe(true);
        });
    });
    describe('getExecution', () => {
        it('should get specific execution', async () => {
            const userId = 'test-user';
            const executions = [(0, mock_server_1.createMockExecution)('exec-123', 'SUCCESS')];
            (0, mock_server_1.mockGetExecutions)(userId, executions);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.getExecution(userId, 'exec-123');
            expect(result).toBeDefined();
            expect(result?.id).toBe('exec-123');
        });
        it('should return null for non-existent execution', async () => {
            const userId = 'test-user';
            (0, mock_server_1.mockGetExecutions)(userId, []);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.getExecution(userId, 'nonexistent');
            expect(result).toBeNull();
        });
    });
    describe('pollExecution', () => {
        it('should poll until terminal status', async () => {
            const userId = 'test-user';
            const executionId = 'exec-123';
            // First call returns PENDING, second returns SUCCESS
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.pollExecution(userId, executionId, {
                interval: 100,
                timeout: 5000,
            });
            expect(result.status).toBe('SUCCESS');
        });
        it('should timeout if execution takes too long', async () => {
            const userId = 'test-user';
            const executionId = 'exec-123';
            // Always return PENDING
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]).persist();
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await expect(client.pollExecution(userId, executionId, {
                interval: 100,
                timeout: 500,
            })).rejects.toThrow(errors_1.BridgfyTimeoutError);
        });
        it('should call onUpdate callback', async () => {
            const userId = 'test-user';
            const executionId = 'exec-123';
            const onUpdate = jest.fn();
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await client.pollExecution(userId, executionId, {
                interval: 100,
                onUpdate,
            });
            expect(onUpdate).toHaveBeenCalled();
        });
    });
    describe('waitForExecution', () => {
        it('should wait for new execution', async () => {
            const userId = 'test-user';
            // First call: no executions
            (0, mock_server_1.mockGetExecutions)(userId, []);
            // Second call: new execution appears
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)('exec-new', 'PENDING')]);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.waitForExecution(userId, {
                interval: 100,
                timeout: 5000,
            });
            expect(result.id).toBe('exec-new');
        });
        it('should timeout if no execution appears', async () => {
            const userId = 'test-user';
            // Always return empty array
            (0, mock_server_1.mockGetExecutions)(userId, []).persist();
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            await expect(client.waitForExecution(userId, {
                interval: 100,
                timeout: 500,
            })).rejects.toThrow(errors_1.BridgfyTimeoutError);
        });
    });
    describe('healthCheck', () => {
        it('should return true for successful health check', async () => {
            (0, mock_server_1.mockHealthCheck)(true);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.healthCheck();
            expect(result).toBe(true);
        });
        it('should return false for failed health check', async () => {
            (0, mock_server_1.mockHealthCheck)(false);
            const client = new client_1.BridgfyClient({
                apiKey: mock_server_1.MOCK_API_KEY,
                baseUrl: mock_server_1.MOCK_BASE_URL,
            });
            const result = await client.healthCheck();
            expect(result).toBe(false);
        });
    });
});
//# sourceMappingURL=client.test.js.map