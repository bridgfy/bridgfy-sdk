/**
 * Unit tests for error classes
 */
import {
  BridgfyError,
  BridgfyApiError,
  BridgfyConfigError,
  BridgfyNetworkError,
  BridgfyTimeoutError,
} from '../../src/errors';

describe('Error Classes', () => {
  describe('BridgfyError', () => {
    it('should create base error', () => {
      const error = new BridgfyError('Test error');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(BridgfyError);
      expect(error.message).toBe('Test error');
      expect(error.name).toBe('BridgfyError');
    });
  });

  describe('BridgfyApiError', () => {
    it('should create API error with response', () => {
      const error = new BridgfyApiError({
        statusCode: 400,
        message: 'Invalid request',
        error: 'Bad Request',
      });

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(BridgfyError);
      expect(error).toBeInstanceOf(BridgfyApiError);
      expect(error.message).toBe('Invalid request');
      expect(error.statusCode).toBe(400);
      expect(error.errorType).toBe('Bad Request');
    });

    it('should include details if provided', () => {
      const error = new BridgfyApiError({
        statusCode: 400,
        message: 'Validation failed',
        error: 'Bad Request',
        details: {
          field: 'userId',
          reason: 'Required',
        },
      });

      expect(error.details).toBeDefined();
      expect(error.details?.field).toBe('userId');
    });

    describe('isAuthError', () => {
      it('should return true for 401 status', () => {
        const error = new BridgfyApiError({
          statusCode: 401,
          message: 'Unauthorized',
          error: 'Unauthorized',
        });
        expect(error.isAuthError()).toBe(true);
      });

      it('should return false for other statuses', () => {
        const error = new BridgfyApiError({
          statusCode: 400,
          message: 'Bad request',
          error: 'Bad Request',
        });
        expect(error.isAuthError()).toBe(false);
      });
    });

    describe('isValidationError', () => {
      it('should return true for 400 status', () => {
        const error = new BridgfyApiError({
          statusCode: 400,
          message: 'Invalid input',
          error: 'Bad Request',
        });
        expect(error.isValidationError()).toBe(true);
      });

      it('should return false for other statuses', () => {
        const error = new BridgfyApiError({
          statusCode: 404,
          message: 'Not found',
          error: 'Not Found',
        });
        expect(error.isValidationError()).toBe(false);
      });
    });

    describe('isNotFoundError', () => {
      it('should return true for 404 status', () => {
        const error = new BridgfyApiError({
          statusCode: 404,
          message: 'Resource not found',
          error: 'Not Found',
        });
        expect(error.isNotFoundError()).toBe(true);
      });

      it('should return false for other statuses', () => {
        const error = new BridgfyApiError({
          statusCode: 500,
          message: 'Server error',
          error: 'Internal Server Error',
        });
        expect(error.isNotFoundError()).toBe(false);
      });
    });

    describe('isRateLimitError', () => {
      it('should return true for 429 status', () => {
        const error = new BridgfyApiError({
          statusCode: 429,
          message: 'Too many requests',
          error: 'Too Many Requests',
        });
        expect(error.isRateLimitError()).toBe(true);
      });

      it('should return false for other statuses', () => {
        const error = new BridgfyApiError({
          statusCode: 400,
          message: 'Bad request',
          error: 'Bad Request',
        });
        expect(error.isRateLimitError()).toBe(false);
      });
    });
  });

  describe('BridgfyConfigError', () => {
    it('should create config error', () => {
      const error = new BridgfyConfigError('Invalid configuration');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(BridgfyError);
      expect(error).toBeInstanceOf(BridgfyConfigError);
      expect(error.message).toBe('Invalid configuration');
      expect(error.name).toBe('BridgfyConfigError');
    });
  });

  describe('BridgfyNetworkError', () => {
    it('should create network error', () => {
      const error = new BridgfyNetworkError('Connection failed');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(BridgfyError);
      expect(error).toBeInstanceOf(BridgfyNetworkError);
      expect(error.message).toBe('Connection failed');
      expect(error.name).toBe('BridgfyNetworkError');
    });
  });

  describe('BridgfyTimeoutError', () => {
    it('should create timeout error', () => {
      const error = new BridgfyTimeoutError('Request timeout after 30000ms');
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(BridgfyError);
      expect(error).toBeInstanceOf(BridgfyTimeoutError);
      expect(error.message).toBe('Request timeout after 30000ms');
      expect(error.name).toBe('BridgfyTimeoutError');
    });
  });

  describe('Error inheritance', () => {
    it('should maintain proper prototype chain', () => {
      const errors = [
        new BridgfyApiError({
          statusCode: 400,
          message: 'Test',
          error: 'Bad Request',
        }),
        new BridgfyConfigError('Test'),
        new BridgfyNetworkError('Test'),
        new BridgfyTimeoutError('Test'),
      ];

      errors.forEach((error) => {
        expect(error).toBeInstanceOf(Error);
        expect(error).toBeInstanceOf(BridgfyError);
      });
    });

    it('should be catchable as Error', () => {
      try {
        throw new BridgfyApiError({
          statusCode: 400,
          message: 'Test error',
          error: 'Bad Request',
        });
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      }
    });

    it('should be catchable as BridgfyError', () => {
      try {
        throw new BridgfyConfigError('Test error');
      } catch (error) {
        expect(error).toBeInstanceOf(BridgfyError);
      }
    });
  });
});
