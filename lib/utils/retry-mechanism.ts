/**
 * Retry Mechanism Utilities for Profile Management
 * Implements exponential backoff and retry logic for database operations
 * Requirements: 1.2 - Add retry logic for failed profile creation in triggers
 */

export interface RetryConfig {
  maxRetries: number
  baseDelay: number // milliseconds
  maxDelay: number // milliseconds
  backoffMultiplier: number
  jitter: boolean
}

export interface RetryResult<T> {
  success: boolean
  result?: T
  error?: Error
  attempts: number
  totalDuration: number
}

export interface RetryAttempt {
  attemptNumber: number
  delay: number
  error?: Error
  timestamp: Date
}

/**
 * Default retry configuration for profile operations
 */
export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000, // 1 second
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
  jitter: true
}

/**
 * Calculates the delay for the next retry attempt using exponential backoff
 */
export function calculateRetryDelay(
  attemptNumber: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): number {
  // Handle edge cases
  if (attemptNumber < 1) return 0
  if (isNaN(config.backoffMultiplier) || config.backoffMultiplier <= 0) {
    config.backoffMultiplier = 2 // Default fallback
  }
  
  const exponentialDelay = config.baseDelay * Math.pow(config.backoffMultiplier, attemptNumber - 1)
  
  // Handle NaN or invalid calculations
  if (isNaN(exponentialDelay) || exponentialDelay < 0) {
    return config.baseDelay
  }
  
  const cappedDelay = Math.min(exponentialDelay, config.maxDelay)
  
  if (config.jitter) {
    // Add random jitter to prevent thundering herd
    const jitterAmount = cappedDelay * 0.1 // 10% jitter
    const jitter = (Math.random() - 0.5) * 2 * jitterAmount
    return Math.max(0, cappedDelay + jitter)
  }
  
  return cappedDelay
}

/**
 * Executes an async operation with retry logic and exponential backoff
 */
export async function executeWithRetry<T>(
  operation: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
  onRetry?: (attempt: RetryAttempt) => void
): Promise<RetryResult<T>> {
  const startTime = Date.now()
  let lastError: Error | undefined
  const attempts: RetryAttempt[] = []

  for (let attempt = 1; attempt <= config.maxRetries + 1; attempt++) {
    const attemptStart = Date.now()
    
    try {
      const result = await operation()
      
      return {
        success: true,
        result,
        attempts: attempt,
        totalDuration: Date.now() - startTime
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      
      const attemptInfo: RetryAttempt = {
        attemptNumber: attempt,
        delay: 0,
        error: lastError,
        timestamp: new Date(attemptStart)
      }
      
      attempts.push(attemptInfo)
      
      // If this was the last attempt, don't retry
      if (attempt > config.maxRetries) {
        break
      }
      
      // Calculate delay for next attempt
      const delay = calculateRetryDelay(attempt, config)
      attemptInfo.delay = delay
      
      // Call retry callback if provided
      if (onRetry) {
        onRetry(attemptInfo)
      }
      
      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }

  return {
    success: false,
    error: lastError,
    attempts: attempts.length,
    totalDuration: Date.now() - startTime
  }
}

/**
 * Specialized retry function for database operations
 */
export async function retryDatabaseOperation<T>(
  operation: () => Promise<T>,
  operationName: string,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): Promise<T> {
  const result = await executeWithRetry(
    operation,
    config,
    (attempt) => {
      console.log(
        `Retrying ${operationName} - Attempt ${attempt.attemptNumber}/${config.maxRetries + 1}, ` +
        `delay: ${attempt.delay}ms, error: ${attempt.error?.message}`
      )
    }
  )

  if (result.success && result.result !== undefined) {
    if (result.attempts > 1) {
      console.log(
        `${operationName} succeeded after ${result.attempts} attempts ` +
        `(${result.totalDuration}ms total)`
      )
    }
    return result.result
  }

  throw new Error(
    `${operationName} failed after ${result.attempts} attempts: ${result.error?.message}`
  )
}

/**
 * Retry function specifically for profile creation operations
 */
export async function retryProfileCreation<T>(
  operation: () => Promise<T>,
  userId: string,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): Promise<T> {
  return retryDatabaseOperation(
    operation,
    `Profile creation for user ${userId}`,
    config
  )
}

/**
 * Checks if an error is retryable based on common database error patterns
 */
export function isRetryableError(error: Error): boolean {
  const retryablePatterns = [
    /connection/i,
    /timeout/i,
    /temporary/i,
    /transient/i,
    /deadlock/i,
    /lock/i,
    /busy/i,
    /unavailable/i,
    /network/i,
    /ECONNRESET/i,
    /ENOTFOUND/i,
    /ETIMEDOUT/i
  ]

  const errorMessage = error.message.toLowerCase()
  return retryablePatterns.some(pattern => pattern.test(errorMessage))
}

/**
 * Enhanced retry function that only retries on retryable errors
 */
export async function executeWithSmartRetry<T>(
  operation: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
  onRetry?: (attempt: RetryAttempt) => void
): Promise<RetryResult<T>> {
  const startTime = Date.now()
  let lastError: Error | undefined
  const attempts: RetryAttempt[] = []

  for (let attempt = 1; attempt <= config.maxRetries + 1; attempt++) {
    const attemptStart = Date.now()
    
    try {
      const result = await operation()
      
      return {
        success: true,
        result,
        attempts: attempt,
        totalDuration: Date.now() - startTime
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
      
      const attemptInfo: RetryAttempt = {
        attemptNumber: attempt,
        delay: 0,
        error: lastError,
        timestamp: new Date(attemptStart)
      }
      
      attempts.push(attemptInfo)
      
      // Check if error is retryable
      if (!isRetryableError(lastError)) {
        console.log(`Non-retryable error encountered: ${lastError.message}`)
        break
      }
      
      // If this was the last attempt, don't retry
      if (attempt > config.maxRetries) {
        break
      }
      
      // Calculate delay for next attempt
      const delay = calculateRetryDelay(attempt, config)
      attemptInfo.delay = delay
      
      // Call retry callback if provided
      if (onRetry) {
        onRetry(attemptInfo)
      }
      
      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }

  return {
    success: false,
    error: lastError,
    attempts: attempts.length,
    totalDuration: Date.now() - startTime
  }
}

/**
 * Circuit breaker pattern for preventing cascading failures
 */
export class CircuitBreaker {
  private failures = 0
  private lastFailureTime = 0
  private state: 'closed' | 'open' | 'half-open' = 'closed'

  constructor(
    private failureThreshold: number = 5,
    private recoveryTimeout: number = 60000 // 1 minute
  ) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailureTime > this.recoveryTimeout) {
        this.state = 'half-open'
      } else {
        throw new Error('Circuit breaker is open - operation not allowed')
      }
    }

    try {
      const result = await operation()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()
      throw error
    }
  }

  private onSuccess(): void {
    this.failures = 0
    this.state = 'closed'
  }

  private onFailure(): void {
    this.failures++
    this.lastFailureTime = Date.now()
    
    if (this.failures >= this.failureThreshold) {
      this.state = 'open'
    }
  }

  getState(): string {
    return this.state
  }

  getFailureCount(): number {
    return this.failures
  }
}

/**
 * Global circuit breaker instance for profile operations
 */
export const profileOperationCircuitBreaker = new CircuitBreaker(5, 60000)

/**
 * Combines retry logic with circuit breaker pattern
 */
export async function executeWithRetryAndCircuitBreaker<T>(
  operation: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
  circuitBreaker: CircuitBreaker = profileOperationCircuitBreaker
): Promise<T> {
  const result = await executeWithSmartRetry(
    () => circuitBreaker.execute(operation),
    config
  )

  if (result.success && result.result !== undefined) {
    return result.result
  }

  throw result.error || new Error('Operation failed')
}