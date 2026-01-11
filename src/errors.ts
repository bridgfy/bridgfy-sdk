import { ApiErrorResponse } from './types';

/**
 * Base error class for Bridgfy SDK errors
 */
export class BridgfyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BridgfyError';
    Object.setPrototypeOf(this, BridgfyError.prototype);
  }
}

/**
 * API error from Bridgfy backend
 */
export class BridgfyApiError extends BridgfyError {
  public readonly statusCode: number;
  public readonly errorType: string;
  public readonly details?: Record<string, unknown>;

  constructor(response: ApiErrorResponse) {
    super(response.message);
    this.name = 'BridgfyApiError';
    this.statusCode = response.statusCode;
    this.errorType = response.error;
    this.details = response.details;
    Object.setPrototypeOf(this, BridgfyApiError.prototype);
  }

  /**
   * Check if this is an authentication error
   */
  isAuthError(): boolean {
    return this.statusCode === 401;
  }

  /**
   * Check if this is a validation error
   */
  isValidationError(): boolean {
    return this.statusCode === 400;
  }

  /**
   * Check if this is a not found error
   */
  isNotFoundError(): boolean {
    return this.statusCode === 404;
  }

  /**
   * Check if this is a rate limit error
   */
  isRateLimitError(): boolean {
    return this.statusCode === 429;
  }
}

/**
 * Configuration error
 */
export class BridgfyConfigError extends BridgfyError {
  constructor(message: string) {
    super(message);
    this.name = 'BridgfyConfigError';
    Object.setPrototypeOf(this, BridgfyConfigError.prototype);
  }
}

/**
 * Network error
 */
export class BridgfyNetworkError extends BridgfyError {
  constructor(message: string) {
    super(message);
    this.name = 'BridgfyNetworkError';
    Object.setPrototypeOf(this, BridgfyNetworkError.prototype);
  }
}

/**
 * Timeout error for polling operations
 */
export class BridgfyTimeoutError extends BridgfyError {
  constructor(message: string) {
    super(message);
    this.name = 'BridgfyTimeoutError';
    Object.setPrototypeOf(this, BridgfyTimeoutError.prototype);
  }
}
