/**
 * Integration tests for polling mechanisms
 */
import { BridgfyClient } from '../../src/client';
import { BridgfyTimeoutError } from '../../src/errors';
import type { ExecutionStatus } from '../../src/types';
import {
  mockGetExecutions,
  createMockExecution,
  cleanupMocks,
  MOCK_BASE_URL,
  MOCK_API_KEY,
} from '../helpers/mock-server';

describe('Polling Integration Tests', () => {
  let client: BridgfyClient;

  beforeEach(() => {
    client = new BridgfyClient({
      apiKey: MOCK_API_KEY,
      baseUrl: MOCK_BASE_URL,
    });
  });

  afterEach(() => {
    cleanupMocks();
  });

  describe('pollExecution', () => {
    it('should poll until execution completes', async () => {
      const userId = 'poll-user';
      const executionId = 'exec-poll-1';

      // First poll: PENDING
      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]);

      // Second poll: RUNNING
      mockGetExecutions(userId, [createMockExecution(executionId, 'RUNNING')]);

      // Third poll: SUCCESS
      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      const result = await client.pollExecution(userId, executionId, {
        interval: 50,
        timeout: 5000,
      });

      expect(result.status).toBe('SUCCESS');
      expect(result.id).toBe(executionId);
    });

    it('should return immediately if already terminal', async () => {
      const userId = 'poll-user';
      const executionId = 'exec-success';

      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      const startTime = Date.now();
      const result = await client.pollExecution(userId, executionId, {
        interval: 1000,
      });
      const duration = Date.now() - startTime;

      expect(result.status).toBe('SUCCESS');
      expect(duration).toBeLessThan(500); // Should return almost immediately
    });

    it('should call onUpdate callback on each poll', async () => {
      const userId = 'poll-user';
      const executionId = 'exec-callback';
      const updates: string[] = [];

      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]);
      mockGetExecutions(userId, [createMockExecution(executionId, 'RUNNING')]);
      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      await client.pollExecution(userId, executionId, {
        interval: 50,
        onUpdate: (exec) => {
          updates.push(exec.status);
        },
      });

      expect(updates).toContain('PENDING');
      expect(updates).toContain('RUNNING');
      expect(updates).toContain('SUCCESS');
      expect(updates.length).toBeGreaterThanOrEqual(3);
    });

    it('should timeout if execution never completes', async () => {
      const userId = 'poll-user';
      const executionId = 'exec-timeout';

      // Always return PENDING
      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]).persist();

      await expect(
        client.pollExecution(userId, executionId, {
          interval: 50,
          timeout: 300,
        })
      ).rejects.toThrow(BridgfyTimeoutError);
    });

    it('should handle execution not found', async () => {
      const userId = 'poll-user';
      const executionId = 'nonexistent';

      mockGetExecutions(userId, []);

      await expect(
        client.pollExecution(userId, executionId, {
          interval: 50,
          timeout: 1000,
        })
      ).rejects.toThrow();
    });

    it('should poll with custom interval and timeout', async () => {
      const userId = 'poll-user';
      const executionId = 'exec-custom';

      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      const result = await client.pollExecution(userId, executionId, {
        interval: 100,
        timeout: 10000,
      });

      expect(result.status).toBe('SUCCESS');
    });

    it('should handle failed terminal status', async () => {
      const userId = 'poll-user';
      const executionId = 'exec-failed';

      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]);
      mockGetExecutions(userId, [
        createMockExecution(executionId, 'FAILED_INSUFFICIENT_AFTER_FEES'),
      ]);

      const result = await client.pollExecution(userId, executionId, {
        interval: 50,
      });

      expect(result.status).toBe('FAILED_INSUFFICIENT_AFTER_FEES');
    });
  });

  describe('waitForExecution', () => {
    it('should wait for new execution to appear', async () => {
      const userId = 'wait-user';

      // First call: no executions
      mockGetExecutions(userId, []);

      // Second call: new execution appears
      mockGetExecutions(userId, [createMockExecution('exec-new', 'PENDING')]);

      const result = await client.waitForExecution(userId, {
        interval: 50,
        timeout: 5000,
      });

      expect(result.id).toBe('exec-new');
      expect(result.status).toBe('PENDING');
    });

    it('should detect when execution count changes', async () => {
      const userId = 'wait-user';

      // Initial state: 1 execution
      mockGetExecutions(userId, [createMockExecution('exec-old', 'SUCCESS')]);

      // New execution appears
      mockGetExecutions(userId, [
        createMockExecution('exec-new', 'PENDING'),
        createMockExecution('exec-old', 'SUCCESS'),
      ]);

      const result = await client.waitForExecution(userId, {
        interval: 50,
      });

      expect(result.id).toBe('exec-new');
    });

    it('should call onUpdate when execution detected', async () => {
      const userId = 'wait-user';
      let callbackInvoked = false;

      mockGetExecutions(userId, []);
      mockGetExecutions(userId, [createMockExecution('exec-new', 'PENDING')]);

      await client.waitForExecution(userId, {
        interval: 50,
        onUpdate: (exec) => {
          callbackInvoked = true;
          expect(exec.id).toBe('exec-new');
        },
      });

      expect(callbackInvoked).toBe(true);
    });

    it('should timeout if no execution appears', async () => {
      const userId = 'wait-user';

      mockGetExecutions(userId, []).persist();

      await expect(
        client.waitForExecution(userId, {
          interval: 50,
          timeout: 300,
        })
      ).rejects.toThrow(BridgfyTimeoutError);
    });

    it('should use default intervals and timeouts', async () => {
      const userId = 'wait-user';

      mockGetExecutions(userId, []);
      mockGetExecutions(userId, [createMockExecution('exec-new', 'PENDING')]);

      const result = await client.waitForExecution(userId);

      expect(result).toBeDefined();
    });
  });

  describe('Combined polling workflow', () => {
    it('should wait for execution then poll to completion', async () => {
      const userId = 'workflow-user';
      const executionId = 'exec-workflow';

      // Wait phase: no executions initially
      mockGetExecutions(userId, []);

      // Execution appears
      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]);

      // Wait for execution
      const newExecution = await client.waitForExecution(userId, {
        interval: 50,
        timeout: 2000,
      });

      expect(newExecution.id).toBe(executionId);

      // Poll phase: transition to completion
      mockGetExecutions(userId, [createMockExecution(executionId, 'RUNNING')]);
      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      const completed = await client.pollExecution(userId, executionId, {
        interval: 50,
        timeout: 2000,
      });

      expect(completed.status).toBe('SUCCESS');
    });
  });

  describe('Edge cases', () => {
    it('should handle rapid status changes', async () => {
      const userId = 'rapid-user';
      const executionId = 'exec-rapid';

      mockGetExecutions(userId, [createMockExecution(executionId, 'PENDING')]);
      mockGetExecutions(userId, [createMockExecution(executionId, 'RUNNING')]);
      mockGetExecutions(userId, [createMockExecution(executionId, 'SUCCESS')]);

      const result = await client.pollExecution(userId, executionId, {
        interval: 10, // Very short interval
      });

      expect(result.status).toBe('SUCCESS');
    });

    it('should handle different terminal statuses', async () => {
      const userId = 'terminal-user';

      const terminalStatuses = [
        'SUCCESS',
        'DEAD_LETTER',
        'TOKEN_BLACKLISTED',
        'FAILED_UNROUTABLE_MAIN',
        'FAILED_INSUFFICIENT_AFTER_FEES',
      ];

      for (const status of terminalStatuses) {
        const executionId = `exec-${status}`;
        mockGetExecutions(userId, [createMockExecution(executionId, status as ExecutionStatus)]);

        const result = await client.pollExecution(userId, executionId, {
          interval: 50,
        });

        expect(result.status).toBe(status);
      }
    });
  });
});
