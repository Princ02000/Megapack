/**
 * Property-based tests for Retry Logic Compliance
 * Feature: user-profile-management, Property 2: Retry Logic Compliance
 * Validates: Requirements 1.2
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import * as fc from 'fast-check'
import {
  executeWithRetry,
  calculateRetryDelay,
  retryDatabaseOperation,
  isRetryableError,
  executeWithSmartRetry,
  CircuitBreaker,
  DEFAULT_RETRY_CONFIG,
  type RetryConfig,
  type RetryResult
} from '@/lib/utils/retry-mechanism'

// Generator for retry configurations
const retryConfigGenerator = fc.record({
  maxRetries: fc.integer({ min: 1, max: 10 }),
  baseDelay: fc.integer({ min: 100, max: 5000 }),
  maxDelay: fc.integer({ min: 1000, max: 30000 }),
  backoffMultiplier: fc.float({ min: Math.fround(1.1), max: Math.fround(5.0) }),
  jitter: fc.boolean()
})

// Generator for error types
const retryableErrorGenerator = fc.oneof(
  fc.constant(new Error('Connection timeout')),
  fc.constant(new Error('Database connection lost')),
  fc.constant(new Error('Temporary network failure')),
  fc.constant(new Error('Deadlock detected')),
  fc.constant(new Error('Resource temporarily unavailable')),
  fc.constant(new Error('ECONNRESET: Connection reset by peer')),
  fc.constant(new Error('ETIMEDOUT: Operation timed out'))
)

const nonRetryableErrorGenerator = fc.oneof(
  fc.constant(new Error('Invalid syntax')),
  fc.constant(new Error('Permission denied')),
  fc.constant(new Error('Table does not exist')),
  fc.constant(new Error('Constraint violation')),
  fc.constant(new Error('Authentication failed')),
  fc.constant(new Error('Invalid configuration'))
)

// Generator for operation outcomes
const operationOutcomeGenerator = fc.oneof(
  fc.constant('success'),
  fc.constant('retryable_error'),
  fc.constant('non_retryable_error')
)

describe('Retry Logic Compliance - Property 2', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Property 2: Retry Logic Compliance
   * For any profile creation failure during signup, the system should attempt 
   * exactly 3 retries before giving up
   * Validates: Requirements 1.2
   */

  it('Property 2: should attempt exactly maxRetries + 1 total attempts for failing operations', () => {
    fc.assert(
      fc.property(retryConfigGenerator, async (config) => {
        let attemptCount = 0
        const failingOperation = async () => {
          attemptCount++
          throw new Error('Simulated failure')
        }

        const result = await executeWithRetry(failingOperation, config)

        // Property: Total attempts should be maxRetries + 1 (initial + retries)
        expect(result.success).toBe(false)
        expect(result.attempts).toBe(config.maxRetries + 1)
        expect(attemptCount).toBe(config.maxRetries + 1)
      }),
      { numRuns: 100 }
    )
  })

  it('Property 2: should succeed on first attempt when operation succeeds', () => {
    fc.assert(
      fc.property(retryConfigGenerator, fc.string(), async (config, expectedResult) => {
        let attemptCount = 0
        const succeedingOperation = async () => {
          attemptCount++
          return expectedResult
        }

        const result = await executeWithRetry(succeedingOperation, config)

        // Property: Should succeed immediately without retries
        expect(result.success).toBe(true)
        expect(result.result).toBe(expectedResult)
        expect(result.attempts).toBe(1)
        expect(attemptCount).toBe(1)
      }),
      { numRuns: 100 }
    )
  })

  it('Property 2: should calculate exponential backoff delays correctly', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        retryConfigGenerator,
        (attemptNumber, config) => {
          const delay = calculateRetryDelay(attemptNumber, config)

          // Property: Delay should be within expected bounds
          expect(delay).toBeGreaterThanOrEqual(0)
          expect(delay).toBeLessThanOrEqual(config.maxDelay * 1.1) // Allow for jitter

          // Property: Without jitter, delay should follow exponential pattern
          if (!config.jitter) {
            const expectedDelay = Math.min(
              config.baseDelay * Math.pow(config.backoffMultiplier, attemptNumber - 1),
              config.maxDelay
            )
            expect(delay).toBe(expectedDelay)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 2: should respect maximum delay cap', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 5, max: 20 }), // High attempt numbers
        retryConfigGenerator,
        (attemptNumber, config) => {
          const delay = calculateRetryDelay(attemptNumber, config)

          // Property: Delay should never exceed maxDelay (plus jitter tolerance)
          expect(delay).toBeLessThanOrEqual(config.maxDelay * 1.1)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 2: should correctly identify retryable vs non-retryable errors', () => {
    fc.assert(
      fc.property(retryableErrorGenerator, (error) => {
        // Property: All retryable errors should be identified as retryable
        expect(isRetryableError(error)).toBe(true)
      }),
      { numRuns: 50 }
    )

    fc.assert(
      fc.property(nonRetryableErrorGenerator, (error) => {
        // Property: All non-retryable errors should be identified as non-retryable
        expect(isRetryableError(error)).toBe(false)
      }),
      { numRuns: 50 }
    )
  })

  it('Property 2: should only retry on retryable errors with smart retry', () => {
    fc.assert(
      fc.property(
        fc.oneof(retryableErrorGenerator, nonRetryableErrorGenerator),
        retryConfigGenerator,
        async (error, config) => {
          let attemptCount = 0
          const failingOperation = async () => {
            attemptCount++
            throw error
          }

          const result = await executeWithSmartRetry(failingOperation, config)

          expect(result.success).toBe(false)

          if (isRetryableError(error)) {
            // Property: Should retry retryable errors up to maxRetries
            expect(result.attempts).toBe(config.maxRetries + 1)
            expect(attemptCount).toBe(config.maxRetries + 1)
          } else {
            // Property: Should not retry non-retryable errors
            expect(result.attempts).toBe(1)
            expect(attemptCount).toBe(1)
          }
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 2: should succeed after random number of failures', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }), // Failures before success
        retryConfigGenerator,
        fc.string(),
        async (failuresBeforeSuccess, config, expectedResult) => {
          // Skip if failures exceed max retries (would never succeed)
          fc.pre(failuresBeforeSuccess <= config.maxRetries)

          let attemptCount = 0
          const eventuallySucceedingOperation = async () => {
            attemptCount++
            if (attemptCount <= failuresBeforeSuccess) {
              throw new Error('Temporary failure')
            }
            return expectedResult
          }

          const result = await executeWithRetry(eventuallySucceedingOperation, config)

          // Property: Should succeed after the specified number of failures
          expect(result.success).toBe(true)
          expect(result.result).toBe(expectedResult)
          expect(result.attempts).toBe(failuresBeforeSuccess + 1)
          expect(attemptCount).toBe(failuresBeforeSuccess + 1)
        }
      ),
      { numRuns: 100 }
    )
  })

  it('Property 2: should handle database operation retries with proper naming', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string(),
        async (operationName, expectedResult) => {
          const succeedingOperation = async () => expectedResult

          const result = await retryDatabaseOperation(
            succeedingOperation,
            operationName,
            { ...DEFAULT_RETRY_CONFIG, maxRetries: 2 }
          )

          // Property: Should return expected result for successful operations
          expect(result).toBe(expectedResult)
        }
      ),
      { numRuns: 50 }
    )
  })

  it('Property 2: should track retry attempts and timing accurately', () => {
    fc.assert(
      fc.property(retryConfigGenerator, async (config) => {
        const startTime = Date.now()
        let attemptCount = 0
        const retryAttempts: number[] = []

        const failingOperation = async () => {
          attemptCount++
          throw new Error('Simulated failure')
        }

        const result = await executeWithRetry(
          failingOperation,
          config,
          (attempt) => {
            retryAttempts.push(attempt.attemptNumber)
          }
        )

        const endTime = Date.now()

        // Property: Timing and attempt tracking should be accurate
        expect(result.success).toBe(false)
        expect(result.attempts).toBe(config.maxRetries + 1)
        expect(result.totalDuration).toBeGreaterThan(0)
        expect(result.totalDuration).toBeLessThan(endTime - startTime + 100) // Allow small margin

        // Property: Retry callback should be called for each retry (not initial attempt)
        expect(retryAttempts).toHaveLength(config.maxRetries)
        for (let i = 0; i < config.maxRetries; i++) {
          expect(retryAttempts[i]).toBe(i + 2) // Retry attempts start from 2
        }
      }),
      { numRuns: 50 }
    )
  })

  // Circuit Breaker Tests
  it('Property 2: circuit breaker should open after failure threshold', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 10 }),
        fc.integer({ min: 1000, max: 5000 }),
        async (failureThreshold, recoveryTimeout) => {
          const circuitBreaker = new CircuitBreaker(failureThreshold, recoveryTimeout)
          const failingOperation = async () => {
            throw new Error('Operation failed')
          }

          // Fail up to threshold
          for (let i = 0; i < failureThreshold; i++) {
            try {
              await circuitBreaker.execute(failingOperation)
            } catch {
              // Expected to fail
            }
          }

          // Property: Circuit breaker should be open after threshold failures
          expect(circuitBreaker.getState()).toBe('open')
          expect(circuitBreaker.getFailureCount()).toBe(failureThreshold)

          // Property: Should reject operations when open
          await expect(circuitBreaker.execute(failingOperation)).rejects.toThrow(
            'Circuit breaker is open'
          )
        }
      ),
      { numRuns: 50 }
    )
  })

  it('Property 2: circuit breaker should reset on success', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2, max: 5 }),
        fc.string(),
        async (failureThreshold, successResult) => {
          const circuitBreaker = new CircuitBreaker(failureThreshold, 1000)
          
          // Fail a few times (but not enough to open)
          const failingOperation = async () => {
            throw new Error('Operation failed')
          }
          
          for (let i = 0; i < failureThreshold - 1; i++) {
            try {
              await circuitBreaker.execute(failingOperation)
            } catch {
              // Expected to fail
            }
          }

          // Then succeed
          const succeedingOperation = async () => successResult
          const result = await circuitBreaker.execute(succeedingOperation)

          // Property: Success should reset failure count and keep circuit closed
          expect(result).toBe(successResult)
          expect(circuitBreaker.getState()).toBe('closed')
          expect(circuitBreaker.getFailureCount()).toBe(0)
        }
      ),
      { numRuns: 50 }
    )
  })

  // Edge case testing
  it('Property 2: should handle zero and negative retry configurations gracefully', () => {
    const edgeCaseConfigs = [
      { ...DEFAULT_RETRY_CONFIG, maxRetries: 0 },
      { ...DEFAULT_RETRY_CONFIG, baseDelay: 0 },
      { ...DEFAULT_RETRY_CONFIG, maxDelay: 0 }
    ]

    edgeCaseConfigs.forEach(async (config) => {
      let attemptCount = 0
      const failingOperation = async () => {
        attemptCount++
        throw new Error('Simulated failure')
      }

      const result = await executeWithRetry(failingOperation, config)

      // Property: Should handle edge cases without crashing
      expect(result.success).toBe(false)
      expect(result.attempts).toBeGreaterThan(0)
      expect(attemptCount).toBeGreaterThan(0)
    })
  })

  it('Property 2: should maintain operation isolation between retry attempts', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string(), { minLength: 1, maxLength: 5 }),
        async (operationResults) => {
          let attemptCount = 0
          const statefulOperation = async () => {
            const result = operationResults[attemptCount] || 'default'
            attemptCount++
            
            if (attemptCount <= operationResults.length - 1) {
              throw new Error(`Failure on attempt ${attemptCount}`)
            }
            
            return result
          }

          const config = { ...DEFAULT_RETRY_CONFIG, maxRetries: operationResults.length }
          const result = await executeWithRetry(statefulOperation, config)

          // Property: Should eventually succeed with the last result
          if (operationResults.length <= config.maxRetries + 1) {
            expect(result.success).toBe(true)
            expect(result.result).toBe(operationResults[operationResults.length - 1] || 'default')
          }
        }
      ),
      { numRuns: 50 }
    )
  })
})