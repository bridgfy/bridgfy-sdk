import fetch, { Response } from 'node-fetch';
import {
  ApiErrorResponse,
  BridgfyConfig,
  CreateDepositIntentRequest,
  DepositIntent,
  Execution,
  GetExecutionsOptions,
  PollExecutionOptions,
  SimulateDepositRequest,
  SimulationResult,
} from './types';
import {
  BridgfyApiError,
  BridgfyConfigError,
  BridgfyNetworkError,
  BridgfyTimeoutError,
} from './errors';
import {
  DEFAULT_BASE_URL,
  DEFAULT_TIMEOUT,
  DEFAULT_POLL_INTERVAL,
  DEFAULT_POLL_TIMEOUT,
} from './constants';
import { isTerminalStatus, sleep, toChecksumAddress } from './utils';

/**
 * Bridgfy SDK Client
 *
 * Main class for interacting with the Bridgfy API.
 * Provides methods for creating deposit intents, simulating routes,
 * and tracking executions.
 */
export class BridgfyClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number;

  /**
   * Create a new Bridgfy client
   * @param config - Configuration options
   */
  constructor(config: BridgfyConfig) {
    if (!config.apiKey) {
      throw new BridgfyConfigError('API key is required');
    }

    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || DEFAULT_BASE_URL;
    this.timeout = config.timeout || DEFAULT_TIMEOUT;
  }

  /**
   * Make an HTTP request to the Bridgfy API
   */
  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      'x-api-key': this.apiKey,
    };

    if (body) {
      headers['Content-Type'] = 'application/json';
    }

    let response: Response;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new BridgfyNetworkError('Request timeout');
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      throw new BridgfyNetworkError(`Network error: ${message}`);
    }

    // Parse response
    let data: unknown;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = (await response.json()) as unknown;
    } else {
      data = await response.text();
    }

    // Handle errors
    if (!response.ok) {
      if (typeof data === 'object' && data !== null && 'statusCode' in data) {
        throw new BridgfyApiError(data as ApiErrorResponse);
      }
      throw new BridgfyApiError({
        statusCode: response.status,
        message: typeof data === 'string' ? data : 'Unknown error',
        error: response.statusText,
      });
    }

    return data as T;
  }

  // ==================== DEPOSIT INTENTS ====================

  /**
   * Create or update a deposit intent for a user
   *
   * @param request - Deposit intent configuration
   * @returns Created/updated deposit intent with unique deposit address
   *
   * @example
   * ```typescript
   * const intent = await client.createDepositIntent({
   *   userId: 'user-123',
   *   targetChainId: 137, // Polygon
   *   targetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // USDC
   *   targetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8'
   * });
   *
   * console.log('Deposit to:', intent.depositAddress);
   * ```
   */
  async createDepositIntent(request: CreateDepositIntentRequest): Promise<DepositIntent> {
    // Ensure addresses are properly checksummed
    const checksummedRequest = {
      ...request,
      targetTokenAddress: toChecksumAddress(request.targetTokenAddress),
      targetAddress: toChecksumAddress(request.targetAddress),
    };

    return this.request<{ data: DepositIntent }>(
      'POST',
      '/api/deposit-intents',
      checksummedRequest
    ).then((response) => response.data);
  }

  /**
   * Get the active deposit intent for a user
   *
   * @param userId - User identifier
   * @returns Current deposit intent configuration
   *
   * @example
   * ```typescript
   * const intent = await client.getDepositIntent('user-123');
   * console.log('Current deposit address:', intent.depositAddress);
   * ```
   */
  async getDepositIntent(userId: string): Promise<DepositIntent> {
    return this.request<{ data: DepositIntent }>(
      'GET',
      `/api/users/${encodeURIComponent(userId)}/deposit-intent`
    ).then((response) => response.data);
  }

  // ==================== ROUTING ====================

  /**
   * Simulate a deposit to preview fees and output amount
   *
   * @param request - Simulation parameters
   * @returns Simulation result with expected output and fees
   *
   * @example
   * ```typescript
   * const simulation = await client.simulateDeposit({
   *   userId: 'user-123',
   *   fromChainId: 8453, // Base
   *   fromTokenAddress: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // USDC on Base
   *   amountInAtomic: '10000000', // 10 USDC
   *   overrideTargetChainId: 137, // Polygon
   *   overrideTargetTokenAddress: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', // USDC on Polygon
   *   overrideTargetAddress: '0x742D35cC6634C0532925A3b844bc9E7595f0BEb8'
   * });
   *
   * console.log('Expected output:', simulation.amountOutExpectedAtomic);
   * console.log('Gas fee:', simulation.gasFeeRaw);
   * ```
   */
  async simulateDeposit(request: SimulateDepositRequest): Promise<SimulationResult> {
    // Ensure addresses are properly checksummed
    const checksummedRequest = {
      ...request,
      fromTokenAddress: toChecksumAddress(request.fromTokenAddress),
      overrideTargetTokenAddress: request.overrideTargetTokenAddress
        ? toChecksumAddress(request.overrideTargetTokenAddress)
        : undefined,
      overrideTargetAddress: request.overrideTargetAddress
        ? toChecksumAddress(request.overrideTargetAddress)
        : undefined,
    };

    return this.request<{ data: SimulationResult }>(
      'POST',
      '/api/routing/simulate-deposit',
      checksummedRequest
    ).then((response) => response.data);
  }

  // ==================== EXECUTIONS ====================

  /**
   * Get execution history for a user
   *
   * @param userId - User identifier
   * @param options - Query options (pagination, filtering)
   * @returns Array of executions
   *
   * @example
   * ```typescript
   * // Get all executions
   * const executions = await client.getExecutions('user-123');
   *
   * // Get only successful executions
   * const successful = await client.getExecutions('user-123', {
   *   status: 'SUCCESS'
   * });
   *
   * // Paginate results
   * const page2 = await client.getExecutions('user-123', {
   *   limit: 10,
   *   offset: 10
   * });
   * ```
   */
  async getExecutions(userId: string, options: GetExecutionsOptions = {}): Promise<Execution[]> {
    const params = new URLSearchParams();

    if (options.limit !== undefined) {
      params.append('limit', options.limit.toString());
    }
    if (options.offset !== undefined) {
      params.append('offset', options.offset.toString());
    }
    if (options.status) {
      params.append('status', options.status);
    }

    const queryString = params.toString();
    const path = `/api/users/${encodeURIComponent(userId)}/executions${
      queryString ? `?${queryString}` : ''
    }`;

    return this.request<{ data: Execution[] }>('GET', path).then((response) => response.data);
  }

  /**
   * Get a specific execution by ID
   *
   * @param userId - User identifier
   * @param executionId - Execution ID
   * @returns Execution details
   *
   * @example
   * ```typescript
   * const execution = await client.getExecution('user-123', 'exec_abc123');
   * console.log('Status:', execution.status);
   * ```
   */
  async getExecution(userId: string, executionId: string): Promise<Execution | null> {
    const executions = await this.getExecutions(userId);
    return executions.find((e) => e.id === executionId) || null;
  }

  /**
   * Poll an execution until it reaches a terminal status
   *
   * @param userId - User identifier
   * @param executionId - Execution ID
   * @param options - Polling options
   * @returns Completed execution
   *
   * @example
   * ```typescript
   * const execution = await client.pollExecution('user-123', 'exec_abc123', {
   *   interval: 5000, // Check every 5 seconds
   *   timeout: 300000, // Give up after 5 minutes
   *   onUpdate: (exec) => console.log('Status:', exec.status)
   * });
   *
   * console.log('Final status:', execution.status);
   * ```
   */
  async pollExecution(
    userId: string,
    executionId: string,
    options: PollExecutionOptions = {}
  ): Promise<Execution> {
    const interval = options.interval || DEFAULT_POLL_INTERVAL;
    const timeout = options.timeout || DEFAULT_POLL_TIMEOUT;
    const startTime = Date.now();

    // eslint-disable-next-line no-constant-condition
    while (true) {
      // Check timeout
      if (Date.now() - startTime > timeout) {
        throw new BridgfyTimeoutError(`Execution polling timeout after ${timeout}ms`);
      }

      // Fetch current execution state
      const execution = await this.getExecution(userId, executionId);

      if (!execution) {
        throw new BridgfyApiError({
          statusCode: 404,
          message: `Execution not found: ${executionId}`,
          error: 'Not Found',
        });
      }

      // Call update callback
      if (options.onUpdate) {
        options.onUpdate(execution);
      }

      // Check if terminal
      if (isTerminalStatus(execution.status)) {
        return execution;
      }

      // Wait before next poll
      await sleep(interval);
    }
  }

  /**
   * Wait for any new execution for a user (useful after creating deposit intent)
   *
   * @param userId - User identifier
   * @param options - Polling options
   * @returns First detected execution
   *
   * @example
   * ```typescript
   * // After user sends deposit
   * const execution = await client.waitForExecution('user-123', {
   *   timeout: 120000, // Wait up to 2 minutes
   *   onUpdate: (exec) => console.log('Detected:', exec.id)
   * });
   * ```
   */
  async waitForExecution(userId: string, options: PollExecutionOptions = {}): Promise<Execution> {
    const interval = options.interval || DEFAULT_POLL_INTERVAL;
    const timeout = options.timeout || DEFAULT_POLL_TIMEOUT;
    const startTime = Date.now();

    // Get initial execution count
    const initialExecutions = await this.getExecutions(userId, { limit: 1 });
    const initialCount = initialExecutions.length;
    const latestId = initialExecutions[0]?.id;

    // eslint-disable-next-line no-constant-condition
    while (true) {
      // Check timeout
      if (Date.now() - startTime > timeout) {
        throw new BridgfyTimeoutError(`Wait for execution timeout after ${timeout}ms`);
      }

      // Check for new executions
      const executions = await this.getExecutions(userId, { limit: 1 });

      if (executions.length > initialCount || (executions[0] && executions[0].id !== latestId)) {
        const newExecution = executions[0];

        if (options.onUpdate) {
          options.onUpdate(newExecution);
        }

        return newExecution;
      }

      // Wait before next check
      await sleep(interval);
    }
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Check API connectivity and authentication
   *
   * @returns True if API is accessible
   *
   * @example
   * ```typescript
   * const isConnected = await client.healthCheck();
   * console.log('API connected:', isConnected);
   * ```
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.request<{ data: boolean }>('GET', '/api/health').then((response) => response.data);
      return true;
    } catch (error) {
      return false;
    }
  }
}
