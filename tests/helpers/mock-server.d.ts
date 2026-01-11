/**
 * Mock HTTP server utilities for testing
 */
import nock from 'nock';
import { Execution } from '../../src/types';
export declare const MOCK_BASE_URL = "https://api.bridgfy.xyz";
export declare const MOCK_API_KEY = "bfy_test_key_12345";
/**
 * Mock successful deposit intent creation
 */
export declare function mockCreateDepositIntent(userId: string): nock.Scope;
/**
 * Mock get deposit intent
 */
export declare function mockGetDepositIntent(userId: string): nock.Scope;
/**
 * Mock deposit simulation
 */
export declare function mockSimulateDeposit(): nock.Scope;
/**
 * Mock get executions
 */
export declare function mockGetExecutions(userId: string, executions?: Execution[]): nock.Scope;
/**
 * Mock API error response
 */
export declare function mockApiError(method: 'get' | 'post', path: string, statusCode: number, message: string): nock.Scope;
/**
 * Mock network timeout
 */
export declare function mockTimeout(method: 'get' | 'post', path: string): nock.Scope;
/**
 * Mock health check
 */
export declare function mockHealthCheck(success?: boolean): nock.Scope;
/**
 * Clean up all mocks after tests
 */
export declare function cleanupMocks(): void;
/**
 * Create a sample execution object
 */
export declare function createMockExecution(id: string, status?: Execution['status']): Execution;
//# sourceMappingURL=mock-server.d.ts.map