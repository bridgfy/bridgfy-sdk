"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Integration tests for polling mechanisms
 */
const client_1 = require("../../src/client");
const errors_1 = require("../../src/errors");
const mock_server_1 = require("../helpers/mock-server");
describe('Polling Integration Tests', () => {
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
    describe('pollExecution', () => {
        it('should poll until execution completes', async () => {
            const userId = 'poll-user';
            const executionId = 'exec-poll-1';
            // First poll: PENDING
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]);
            // Second poll: RUNNING
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'RUNNING')]);
            // Third poll: SUCCESS
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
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
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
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
            const updates = [];
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'RUNNING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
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
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]).persist();
            await expect(client.pollExecution(userId, executionId, {
                interval: 50,
                timeout: 300,
            })).rejects.toThrow(errors_1.BridgfyTimeoutError);
        });
        it('should handle execution not found', async () => {
            const userId = 'poll-user';
            const executionId = 'nonexistent';
            (0, mock_server_1.mockGetExecutions)(userId, []);
            await expect(client.pollExecution(userId, executionId, {
                interval: 50,
                timeout: 1000,
            })).rejects.toThrow();
        });
        it('should poll with custom interval and timeout', async () => {
            const userId = 'poll-user';
            const executionId = 'exec-custom';
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
            const result = await client.pollExecution(userId, executionId, {
                interval: 100,
                timeout: 10000,
            });
            expect(result.status).toBe('SUCCESS');
        });
        it('should handle failed terminal status', async () => {
            const userId = 'poll-user';
            const executionId = 'exec-failed';
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [
                (0, mock_server_1.createMockExecution)(executionId, 'FAILED_INSUFFICIENT_AFTER_FEES'),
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
            (0, mock_server_1.mockGetExecutions)(userId, []);
            // Second call: new execution appears
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)('exec-new', 'PENDING')]);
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
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)('exec-old', 'SUCCESS')]);
            // New execution appears
            (0, mock_server_1.mockGetExecutions)(userId, [
                (0, mock_server_1.createMockExecution)('exec-new', 'PENDING'),
                (0, mock_server_1.createMockExecution)('exec-old', 'SUCCESS'),
            ]);
            const result = await client.waitForExecution(userId, {
                interval: 50,
            });
            expect(result.id).toBe('exec-new');
        });
        it('should call onUpdate when execution detected', async () => {
            const userId = 'wait-user';
            let callbackInvoked = false;
            (0, mock_server_1.mockGetExecutions)(userId, []);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)('exec-new', 'PENDING')]);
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
            (0, mock_server_1.mockGetExecutions)(userId, []).persist();
            await expect(client.waitForExecution(userId, {
                interval: 50,
                timeout: 300,
            })).rejects.toThrow(errors_1.BridgfyTimeoutError);
        });
        it('should use default intervals and timeouts', async () => {
            const userId = 'wait-user';
            (0, mock_server_1.mockGetExecutions)(userId, []);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)('exec-new', 'PENDING')]);
            const result = await client.waitForExecution(userId);
            expect(result).toBeDefined();
        });
    });
    describe('Combined polling workflow', () => {
        it('should wait for execution then poll to completion', async () => {
            const userId = 'workflow-user';
            const executionId = 'exec-workflow';
            // Wait phase: no executions initially
            (0, mock_server_1.mockGetExecutions)(userId, []);
            // Execution appears
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]);
            // Wait for execution
            const newExecution = await client.waitForExecution(userId, {
                interval: 50,
                timeout: 2000,
            });
            expect(newExecution.id).toBe(executionId);
            // Poll phase: transition to completion
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'RUNNING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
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
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'PENDING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'RUNNING')]);
            (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, 'SUCCESS')]);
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
                (0, mock_server_1.mockGetExecutions)(userId, [(0, mock_server_1.createMockExecution)(executionId, status)]);
                const result = await client.pollExecution(userId, executionId, {
                    interval: 50,
                });
                expect(result.status).toBe(status);
            }
        });
    });
});
//# sourceMappingURL=polling.test.js.map