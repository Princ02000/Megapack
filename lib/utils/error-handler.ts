/**
 * Error handling utilities for the User Profile Management System
 * Provides error classification, user-friendly messages, and admin notifications
 */

import { ErrorResponse, ErrorType, ProfileIssue } from '@/lib/types/profile'

export class ProfileError extends Error {
  public readonly type: ErrorType
  public readonly retryable: boolean
  public readonly adminContact: string
  public readonly suggestedActions: string[]

  constructor(
    message: string,
    type: ErrorType = 'temporary',
    retryable: boolean = false,
    suggestedActions: string[] = []
  ) {
    super(message)
    this.name = 'ProfileError'
    this.type = type
    this.retryable = retryable
    this.adminContact = process.env.ADMIN_CONTACT_EMAIL || 'admin@company.com'
    this.suggestedActions = suggestedActions
  }
}

export class ProfileErrorHandler {
  private static readonly DEFAULT_ADMIN_CONTACT = 'admin@company.com'

  /**
   * Classifies an error and returns appropriate error response
   */
  static classifyError(error: unknown): ErrorResponse {
    if (error instanceof ProfileError) {
      return {
        type: error.type,
        message: error.message,
        userMessage: this.generateUserMessage(error),
        adminContact: error.adminContact,
        suggestedActions: error.suggestedActions,
        retryable: error.retryable
      }
    }

    // Handle database errors
    if (this.isDatabaseError(error)) {
      return this.handleDatabaseError(error)
    }

    // Handle network errors
    if (this.isNetworkError(error)) {
      return this.handleNetworkError(error)
    }

    // Handle validation errors
    if (this.isValidationError(error)) {
      return this.handleValidationError(error)
    }

    // Default error handling
    return this.handleUnknownError(error)
  }

  /**
   * Generates user-friendly error messages
   */
  private static generateUserMessage(error: ProfileError): string {
    switch (error.type) {
      case 'temporary':
        return 'We\'re experiencing temporary issues. Please try again in a few moments.'
      case 'permanent':
        return 'There\'s an issue with your account that requires administrator assistance.'
      case 'user_action_required':
        return 'Please complete the required actions to continue.'
      default:
        return 'An unexpected error occurred. Please contact support if this continues.'
    }
  }

  /**
   * Handles database-related errors
   */
  private static handleDatabaseError(error: any): ErrorResponse {
    const message = error?.message || 'Database operation failed'
    
    // Check for specific database error codes
    if (error?.code === '23505') { // Unique constraint violation
      return {
        type: 'permanent',
        message: 'Profile already exists',
        userMessage: 'An account with this information already exists.',
        adminContact: this.DEFAULT_ADMIN_CONTACT,
        suggestedActions: ['Try logging in instead', 'Contact support if you believe this is an error'],
        retryable: false
      }
    }

    if (error?.code === '23503') { // Foreign key constraint violation
      return {
        type: 'permanent',
        message: 'Invalid reference in profile data',
        userMessage: 'There\'s an issue with your account data. Please contact support.',
        adminContact: this.DEFAULT_ADMIN_CONTACT,
        suggestedActions: ['Contact administrator for account verification'],
        retryable: false
      }
    }

    // Connection or timeout errors
    if (error?.code === 'ECONNREFUSED' || error?.code === 'ETIMEDOUT') {
      return {
        type: 'temporary',
        message: 'Database connection failed',
        userMessage: 'We\'re experiencing connectivity issues. Please try again shortly.',
        adminContact: this.DEFAULT_ADMIN_CONTACT,
        suggestedActions: ['Wait a few minutes and try again', 'Check your internet connection'],
        retryable: true
      }
    }

    return {
      type: 'temporary',
      message,
      userMessage: 'We\'re experiencing database issues. Please try again shortly.',
      adminContact: this.DEFAULT_ADMIN_CONTACT,
      suggestedActions: ['Try again in a few minutes', 'Contact support if the issue persists'],
      retryable: true
    }
  }

  /**
   * Handles network-related errors
   */
  private static handleNetworkError(error: any): ErrorResponse {
    return {
      type: 'temporary',
      message: error?.message || 'Network error occurred',
      userMessage: 'Connection issues detected. Please check your internet connection and try again.',
      adminContact: this.DEFAULT_ADMIN_CONTACT,
      suggestedActions: ['Check your internet connection', 'Try again in a few moments'],
      retryable: true
    }
  }

  /**
   * Handles validation errors
   */
  private static handleValidationError(error: any): ErrorResponse {
    return {
      type: 'user_action_required',
      message: error?.message || 'Validation failed',
      userMessage: 'Please check your information and try again.',
      adminContact: this.DEFAULT_ADMIN_CONTACT,
      suggestedActions: ['Verify all required fields are filled', 'Ensure email format is correct'],
      retryable: true
    }
  }

  /**
   * Handles unknown errors
   */
  private static handleUnknownError(error: unknown): ErrorResponse {
    const message = error instanceof Error ? error.message : 'Unknown error occurred'
    
    return {
      type: 'temporary',
      message,
      userMessage: 'An unexpected error occurred. Please try again or contact support.',
      adminContact: this.DEFAULT_ADMIN_CONTACT,
      suggestedActions: ['Try again', 'Contact support with error details'],
      retryable: true
    }
  }

  /**
   * Error type detection helpers
   */
  private static isDatabaseError(error: any): boolean {
    return error?.code && (
      typeof error.code === 'string' && 
      (error.code.startsWith('23') || error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT')
    )
  }

  private static isNetworkError(error: any): boolean {
    return error?.name === 'NetworkError' || 
           error?.message?.includes('fetch') ||
           error?.message?.includes('network')
  }

  private static isValidationError(error: any): boolean {
    return error?.name === 'ValidationError' ||
           error?.message?.includes('validation') ||
           error?.message?.includes('invalid')
  }

  /**
   * Creates profile-specific errors
   */
  static createProfileNotFoundError(): ProfileError {
    return new ProfileError(
      'User profile not found',
      'permanent',
      false,
      ['Contact administrator for profile creation', 'Verify your account status']
    )
  }

  static createProfileCreationError(retryCount: number = 0): ProfileError {
    const isRetryable = retryCount < 3
    return new ProfileError(
      'Failed to create user profile',
      isRetryable ? 'temporary' : 'permanent',
      isRetryable,
      isRetryable 
        ? ['System will automatically retry', 'Please wait a moment']
        : ['Contact administrator for manual profile creation']
    )
  }

  static createRoleValidationError(role: string): ProfileError {
    return new ProfileError(
      `Invalid role: ${role}`,
      'user_action_required',
      true,
      ['Use a valid role: admin, production, artisan, or engineering_clerk']
    )
  }

  static createUserNotFoundError(userId: string): ProfileError {
    return new ProfileError(
      `User account not found in authentication system: ${userId}`,
      'permanent',
      false,
      [
        'Contact administrator to verify your account status',
        'Ensure you are using the correct login credentials',
        'Your account may need to be reactivated'
      ]
    )
  }

  static createMissingEmailError(): ProfileError {
    return new ProfileError(
      'User account is missing required email address',
      'permanent',
      false,
      [
        'Contact administrator to update your account information',
        'Your account may need to be recreated with proper email address'
      ]
    )
  }

  static createRecoveryError(originalError: ErrorResponse): ProfileError {
    const baseMessage = 'Unable to automatically create your user profile'
    
    switch (originalError.type) {
      case 'temporary':
        return new ProfileError(
          `${baseMessage} due to temporary system issues`,
          'temporary',
          true,
          [
            'Please try logging in again in a few minutes',
            'If the issue persists, contact support',
            ...originalError.suggestedActions
          ]
        )
      
      case 'permanent':
        return new ProfileError(
          `${baseMessage} due to account configuration issues`,
          'permanent',
          false,
          [
            'Contact administrator for manual profile creation',
            'Provide your login email and this error message',
            'Your account may need additional setup',
            ...originalError.suggestedActions
          ]
        )
      
      case 'user_action_required':
        return new ProfileError(
          `${baseMessage} - additional information required`,
          'user_action_required',
          true,
          [
            'Please complete your account setup',
            'Ensure all required fields are properly filled',
            ...originalError.suggestedActions
          ]
        )
      
      default:
        return new ProfileError(
          `${baseMessage} due to an unexpected error`,
          'temporary',
          true,
          [
            'Please try again or contact support',
            'Provide this error message when contacting support'
          ]
        )
    }
  }
}

/**
 * Utility functions for error logging and admin notifications
 */
export class ErrorLogger {
  /**
   * Logs profile-related errors with context
   */
  static logProfileError(
    error: unknown,
    context: {
      userId?: string
      operation: string
      metadata?: Record<string, any>
    }
  ): void {
    const timestamp = new Date().toISOString()
    const errorInfo = {
      timestamp,
      operation: context.operation,
      userId: context.userId,
      error: error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : error,
      metadata: context.metadata
    }

    // In production, this would integrate with your logging service
    console.error('[PROFILE_ERROR]', JSON.stringify(errorInfo, null, 2))
  }

  /**
   * Logs successful profile operations
   */
  static logProfileSuccess(
    operation: string,
    context: {
      userId?: string
      metadata?: Record<string, any>
    }
  ): void {
    const timestamp = new Date().toISOString()
    const successInfo = {
      timestamp,
      operation,
      userId: context.userId,
      metadata: context.metadata
    }

    console.log('[PROFILE_SUCCESS]', JSON.stringify(successInfo, null, 2))
  }

  /**
   * Triggers admin notifications for critical errors
   */
  static async notifyAdmins(
    error: ErrorResponse,
    context: {
      userId?: string
      operation: string
    }
  ): Promise<void> {
    // In production, this would integrate with your notification system
    // (email, Slack, SMS, etc.)
    if (error.type === 'permanent' || error.type === 'user_action_required') {
      console.warn('[ADMIN_NOTIFICATION]', {
        timestamp: new Date().toISOString(),
        error,
        context
      })
    }
  }
}