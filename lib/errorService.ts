// Error Handling Service
// Centralized error handling and retry logic

import { ApiError } from './apiService';

export interface ErrorInfo {
  message: string;
  code?: string;
  status?: number;
  timestamp: string;
  context?: any;
  retryable: boolean;
}

export interface RetryOptions {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

class ErrorService {
  private errorLog: ErrorInfo[] = [];
  private maxLogSize = 100;

  // Default retry options
  private defaultRetryOptions: RetryOptions = {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
  };

  // Log error
  logError(error: Error | ApiError, context?: any): ErrorInfo {
    const errorInfo: ErrorInfo = {
      message: error.message,
      code: 'code' in error ? error.code : undefined,
      status: 'status' in error ? error.status : undefined,
      timestamp: new Date().toISOString(),
      context,
      retryable: this.isRetryableError(error),
    };

    this.errorLog.unshift(errorInfo);
    
    // Keep only the most recent errors
    if (this.errorLog.length > this.maxLogSize) {
      this.errorLog = this.errorLog.slice(0, this.maxLogSize);
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', errorInfo);
    }

    return errorInfo;
  }

  // Check if error is retryable
  private isRetryableError(error: Error | ApiError): boolean {
    // Network errors are retryable
    if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
      return true;
    }

    // API errors with specific status codes are retryable
    if ('status' in error) {
      const retryableStatuses = [408, 429, 500, 502, 503, 504];
      return retryableStatuses.includes(error.status);
    }

    // Timeout errors are retryable
    if (error.message.includes('timeout') || error.message.includes('Timeout')) {
      return true;
    }

    return false;
  }

  // Retry function with exponential backoff
  async retry<T>(
    fn: () => Promise<T>,
    options: Partial<RetryOptions> = {}
  ): Promise<T> {
    const retryOptions = { ...this.defaultRetryOptions, ...options };
    let lastError: Error | ApiError | null = null;

    for (let attempt = 1; attempt <= retryOptions.maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error | ApiError;
        
        // Log the error
        this.logError(lastError, { attempt, maxAttempts: retryOptions.maxAttempts });

        // Don't retry if it's the last attempt or error is not retryable
        if (attempt === retryOptions.maxAttempts || !this.isRetryableError(lastError)) {
          throw lastError;
        }

        // Calculate delay with exponential backoff
        const delay = Math.min(
          retryOptions.baseDelay * Math.pow(retryOptions.backoffMultiplier, attempt - 1),
          retryOptions.maxDelay
        );

        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  // Handle API errors with user-friendly messages
  getErrorMessage(error: Error | ApiError): string {
    if ('status' in error) {
      switch (error.status) {
        case 400:
          return 'Invalid request. Please check your input and try again.';
        case 401:
          return 'You are not authorized. Please log in again.';
        case 403:
          return 'Access denied. You do not have permission to perform this action.';
        case 404:
          return 'The requested resource was not found.';
        case 408:
          return 'Request timeout. Please try again.';
        case 429:
          return 'Too many requests. Please wait a moment and try again.';
        case 500:
          return 'Server error. Please try again later.';
        case 502:
        case 503:
        case 504:
          return 'Service temporarily unavailable. Please try again later.';
        default:
          return error.message || 'An unexpected error occurred.';
      }
    }

    // Network errors
    if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
      return 'Network error. Please check your internet connection and try again.';
    }

    // Timeout errors
    if (error.message.includes('timeout') || error.message.includes('Timeout')) {
      return 'Request timeout. Please try again.';
    }

    // Default to original message
    return error.message || 'An unexpected error occurred.';
  }

  // Get error logs
  getErrorLogs(limit?: number): ErrorInfo[] {
    return limit ? this.errorLog.slice(0, limit) : this.errorLog;
  }

  // Clear error logs
  clearErrorLogs(): void {
    this.errorLog = [];
  }

  // Get error statistics
  getErrorStats(): {
    totalErrors: number;
    retryableErrors: number;
    recentErrors: number;
    errorTypes: Record<string, number>;
  } {
    const totalErrors = this.errorLog.length;
    const retryableErrors = this.errorLog.filter(error => error.retryable).length;
    const recentErrors = this.errorLog.filter(
      error => new Date().getTime() - new Date(error.timestamp).getTime() < 24 * 60 * 60 * 1000
    ).length;

    const errorTypes: Record<string, number> = {};
    this.errorLog.forEach(error => {
      const type = error.code || 'unknown';
      errorTypes[type] = (errorTypes[type] || 0) + 1;
    });

    return {
      totalErrors,
      retryableErrors,
      recentErrors,
      errorTypes,
    };
  }

  // Handle sync errors specifically
  handleSyncError(error: Error | ApiError, context?: any): {
    shouldRetry: boolean;
    userMessage: string;
    technicalMessage: string;
  } {
    const errorInfo = this.logError(error, { ...context, type: 'sync' });
    
    let shouldRetry = false;
    let userMessage = 'Sync failed. ';
    let technicalMessage = error.message;

    if (errorInfo.retryable) {
      shouldRetry = true;
      userMessage += 'Will retry automatically when connection is restored.';
    } else if ('status' in error && error.status === 401) {
      userMessage += 'Please log in again to continue syncing.';
    } else if ('status' in error && error.status === 403) {
      userMessage += 'You do not have permission to sync.';
    } else {
      userMessage += 'Please try again later or contact support if the problem persists.';
    }

    return {
      shouldRetry,
      userMessage,
      technicalMessage,
    };
  }

  // Handle authentication errors
  handleAuthError(error: Error | ApiError): {
    shouldLogout: boolean;
    userMessage: string;
  } {
    const errorInfo = this.logError(error, { type: 'auth' });
    
    let shouldLogout = false;
    let userMessage = 'Authentication error. ';

    if ('status' in error) {
      switch (error.status) {
        case 401:
          shouldLogout = true;
          userMessage += 'Your session has expired. Please log in again.';
          break;
        case 403:
          shouldLogout = true;
          userMessage += 'Access denied. Please log in with a valid account.';
          break;
        default:
          userMessage += 'Please try logging in again.';
      }
    } else {
      userMessage += 'Please check your credentials and try again.';
    }

    return {
      shouldLogout,
      userMessage,
    };
  }
}

// Export singleton instance
export const errorService = new ErrorService();
export default errorService;
