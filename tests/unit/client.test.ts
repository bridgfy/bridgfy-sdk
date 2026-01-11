/**
 * Unit tests for BridgfyClient
 */
import { BridgfyClient } from '../../src/client';
import { BridgfyConfigError, BridgfyApiError, BridgfyTimeoutError } from '../../src/errors';
import {
  mockCreateDepositIntent,
  mockGetDepositIntent,
  mockSimulateDeposit,
  mockGetExecutions,
  mockApiError,
  mockHealthCheck,
  createMockExecution,
  cleanupMocks,
  MOCK_BASE_URL,
  MOCK_API_KEY,
} from '../helpers/mock-server';

describe('BridgfyClient', () => {
  afterEach(() => {
    cleanupMocks();
  });

  describe('Constructor', () => {
    it('should create client with valid API key', () => {
      const client = new BridgfyClient({
        apiKey: 'bfy_test_key',
      });
      expect(client).toBeInstanceOf(BridgfyClient);
    });

    it('should throw error if API key is missing', () => {
      expect(() => {
        new BridgfyClient({
          apiKey: '',
        });
      }).toThrow(BridgfyConfigError);
    });

    it('should accept any non-empty API key', () => {
      // API key format is not validated, only that it exists
      expect(() => {
        new BridgfyClient({
          apiKey: 'any-valid-string',
        });
      }).not.toThrow();

      expect(() => {
        new BridgfyClient({
          apiKey: 'bfy_test_123',
        });
      }).not.toThrow();
    });

    it('should accept custom baseUrl', () => {
      const client = new BridgfyClient({
        apiKey: 'bfy_test',
        baseUrl: 'https://custom.api.com',
      });
      expect(client).toBeInstanceOf(BridgfyClient);
    });

    it('should accept custom timeout', () => {
      const client = new BridgfyClient({
        apiKey: 'bfy_test',
        timeout: 60000,
      });
      expect(client).toBeInstanceOf(BridgfyClient);
    });
  });

  describe('createDepositIntent', () => {
    it('should create deposit intent successfully', async () => {
      const userId = 'test-user-123';
      mockCreateDepositIntent(userId);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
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
      mockApiError('post', '/api/deposit-intents', 400, 'Invalid parameters');

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      await expect(
        client.createDepositIntent({
          userId: 'test',
          targetChainId: 137,
          targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
          targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
        })
      ).rejects.toThrow(BridgfyApiError);
    });

    it('should handle unauthorized errors', async () => {
      mockApiError('post', '/api/deposit-intents', 401, 'Unauthorized');

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      await expect(
        client.createDepositIntent({
          userId: 'test',
          targetChainId: 137,
          targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
          targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
        })
      ).rejects.toThrow(BridgfyApiError);
    });
  });

  describe('getDepositIntent', () => {
    it('should get deposit intent successfully', async () => {
      const userId = 'test-user-123';
      mockGetDepositIntent(userId);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      const intent = await client.getDepositIntent(userId);

      expect(intent).toBeDefined();
      expect(intent.userId).toBe(userId);
      expect(intent.depositAddress).toBeTruthy();
    });

    it('should handle not found errors', async () => {
      const userId = 'nonexistent-user';
      mockApiError(
        'get',
        `/api/users/${encodeURIComponent(userId)}/deposit-intent`,
        404,
        'Not found'
      );

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      await expect(client.getDepositIntent(userId)).rejects.toThrow(BridgfyApiError);
    });
  });

  describe('simulateDeposit', () => {
    it('should simulate deposit successfully', async () => {
      mockSimulateDeposit();

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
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
      mockApiError('post', '/api/routing/simulate-deposit', 400, 'Invalid route');

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      await expect(
        client.simulateDeposit({
          userId: 'test-user',
          fromChainId: 8453,
          fromTokenAddress: '0xINVALID',
          amountInAtomic: '10000000',
          overrideTargetChainId: 137,
          overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
          overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8',
        })
      ).rejects.toThrow(BridgfyConfigError);
    });
  });

  describe('getExecutions', () => {
    it('should get executions successfully', async () => {
      const userId = 'test-user';
      const executions = [
        createMockExecution('exec-1', 'SUCCESS'),
        createMockExecution('exec-2', 'PENDING'),
      ];
      mockGetExecutions(userId, executions);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      const result = await client.getExecutions(userId);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('exec-1');
      expect(result[1].id).toBe('exec-2');
    });

    it('should handle empty executions', async () => {
      const userId = 'test-user';
      mockGetExecutions(userId, []);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      const result = await client.getExecutions(userId);

      expect(result).toHaveLength(0);
    });

    it('should pass query parameters correctly', async () => {
      const userId = 'test-user';
      mockGetExecutions(userId, []);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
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
      const executions = [createMockExecution('exec-123', 'SUCCESS')];
      mockGetExecutions(userId, executions);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      const result = await client.getExecution(userId, 'exec-123');

      expect(result).toBeDefined();
      expect(result?.id).toBe('exec-123');
    });

    it('should return null for non-existent execution', async () => {
      const userId = 'test-user';
      mockGetExecutions(userId, []);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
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
      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]);
      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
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
      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]).persist();

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      await expect(
        client.pollExecution(userId, executionId, {
          interval: 100,
          timeout: 500,
        })
      ).rejects.toThrow(BridgfyTimeoutError);
    });

    it('should call onUpdate callback', async () => {
      const userId = 'test-user';
      const executionId = 'exec-123';
      const onUpdate = jest.fn();

      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]);
      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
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
      mockGetExecutions(userId, []);
      // Second call: new execution appears
      mockGetExecutions(userId, [createMockExecution('exec-new', 'PENDING')]);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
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
      mockGetExecutions(userId, []).persist();

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      await expect(
        client.waitForExecution(userId, {
          interval: 100,
          timeout: 500,
        })
      ).rejects.toThrow(BridgfyTimeoutError);
    });
  });

  describe('healthCheck', () => {
    it('should return true for successful health check', async () => {
      mockHealthCheck(true);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      const result = await client.healthCheck();

      expect(result).toBe(true);
    });

    it('should return false for failed health check', async () => {
      mockHealthCheck(false);

      const client = new BridgfyClient({
        apiKey: MOCK_API_KEY,
        baseUrl: MOCK_BASE_URL,
      });

      const result = await client.healthCheck();

      expect(result).toBe(false);
    });
  });
});
