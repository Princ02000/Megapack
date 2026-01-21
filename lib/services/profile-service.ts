/**
 * Core Profile Service
 * Main service interface for profile management operations
 */

import { 
  Profile, 
  UserMetadata, 
  ProfileCreationResult, 
  ValidationReport, 
  ProfileIssue, 
  ProfileValidationResult,
  RepairResult,
  ProfileStatistics,
  ProfileReport
} from '@/lib/types/profile'
import { DatabaseUtils } from '@/lib/utils/database'
import { ProfileErrorHandler, ErrorLogger } from '@/lib/utils/error-handler'
import { createServerClient } from '@/lib/supabase/server'

export interface ProfileServiceInterface {
  // Core profile operations
  createProfile(userId: string, metadata: UserMetadata): Promise<Profile>
  getProfile(userId: string): Promise<Profile | null>
  updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile>
  
  // Recovery operations
  recoverMissingProfile(userId: string): Promise<Profile>
  validateProfileExists(userId: string): Promise<boolean>
  
  // Batch operations
  findUsersWithoutProfiles(): Promise<string[]>
  createMissingProfiles(): Promise<ProfileCreationResult[]>
  
  // Validation
  validateAllProfiles(): Promise<ValidationReport>
}

export class ProfileService implements ProfileServiceInterface {
  /**
   * Creates a new profile with comprehensive error handling
   */
  async createProfile(userId: string, metadata: UserMetadata): Promise<Profile> {
    try {
      const result = await DatabaseUtils.createProfile(userId, metadata)
      
      if (!result.success || !result.profile) {
        throw ProfileErrorHandler.createProfileCreationError(result.retryCount)
      }

      return result.profile
    } catch (error) {
      const errorResponse = ProfileErrorHandler.classifyError(error)
      ErrorLogger.logProfileError(error, {
        userId,
        operation: 'createProfile',
        metadata
      })
      
      // Notify admins for permanent errors
      if (errorResponse.type === 'permanent') {
        await ErrorLogger.notifyAdmins(errorResponse, {
          userId,
          operation: 'createProfile'
        })
      }
      
      throw error
    }
  }

  /**
   * Retrieves a profile by user ID
   */
  async getProfile(userId: string): Promise<Profile | null> {
    try {
      return await DatabaseUtils.getProfile(userId)
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        userId,
        operation: 'getProfile'
      })
      throw error
    }
  }

  /**
   * Updates an existing profile
   */
  async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
    try {
      return await DatabaseUtils.updateProfile(userId, updates)
    } catch (error) {
      const errorResponse = ProfileErrorHandler.classifyError(error)
      ErrorLogger.logProfileError(error, {
        userId,
        operation: 'updateProfile',
        metadata: { updates }
      })
      
      if (errorResponse.type === 'permanent') {
        await ErrorLogger.notifyAdmins(errorResponse, {
          userId,
          operation: 'updateProfile'
        })
      }
      
      throw error
    }
  }

  /**
   * Recovers a missing profile for an authenticated user
   * Implements automatic profile creation for missing profiles during login
   * with user-friendly error messages and recovery guidance
   */
  async recoverMissingProfile(userId: string): Promise<Profile> {
    try {
      ErrorLogger.logProfileSuccess('recoverMissingProfile', {
        userId,
        metadata: { operation: 'started' }
      })

      // Get user data from auth system
      const supabase = await createServerClient()
      const { data: authUser, error: authError } = await supabase.auth.admin.getUserById(userId)
      
      if (authError || !authUser.user) {
        const userNotFoundError = ProfileErrorHandler.createUserNotFoundError(userId)
        ErrorLogger.logProfileError(userNotFoundError, {
          userId,
          operation: 'recoverMissingProfile'
        })
        throw userNotFoundError
      }

      const user = authUser.user
      
      // Validate that we have minimum required data for profile creation
      if (!user.email) {
        const missingEmailError = ProfileErrorHandler.createMissingEmailError()
        ErrorLogger.logProfileError(missingEmailError, {
          userId,
          operation: 'recoverMissingProfile'
        })
        throw missingEmailError
      }

      const metadata: UserMetadata = {
        email: user.email,
        full_name: user.user_metadata?.full_name || user.raw_user_meta_data?.full_name,
        phone: user.user_metadata?.phone || user.raw_user_meta_data?.phone,
        role: user.user_metadata?.role || user.raw_user_meta_data?.role || 'artisan'
      }

      const profile = await this.createProfile(userId, metadata)
      
      ErrorLogger.logProfileSuccess('recoverMissingProfile', {
        userId,
        metadata: { recovered: true, role: profile.role }
      })

      return profile
    } catch (error) {
      // Classify and enhance error with user-friendly messages
      const errorResponse = ProfileErrorHandler.classifyError(error)
      
      ErrorLogger.logProfileError(error, {
        userId,
        operation: 'recoverMissingProfile',
        metadata: { errorType: errorResponse.type }
      })

      // For permanent errors, notify administrators
      if (errorResponse.type === 'permanent') {
        await ErrorLogger.notifyAdmins(errorResponse, {
          userId,
          operation: 'recoverMissingProfile'
        })
      }

      // Create a recovery-specific error with user guidance
      const recoveryError = ProfileErrorHandler.createRecoveryError(errorResponse)
      throw recoveryError
    }
  }

  /**
   * Validates that a profile exists for the given user
   */
  async validateProfileExists(userId: string): Promise<boolean> {
    try {
      const profile = await this.getProfile(userId)
      return profile !== null
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        userId,
        operation: 'validateProfileExists'
      })
      return false
    }
  }

  /**
   * Finds all users without profiles
   */
  async findUsersWithoutProfiles(): Promise<string[]> {
    try {
      return await DatabaseUtils.findUsersWithoutProfiles()
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        operation: 'findUsersWithoutProfiles'
      })
      throw error
    }
  }

  /**
   * Creates profiles for all users that are missing them
   */
  async createMissingProfiles(): Promise<ProfileCreationResult[]> {
    try {
      const missingUserIds = await this.findUsersWithoutProfiles()
      
      if (missingUserIds.length === 0) {
        ErrorLogger.logProfileSuccess('createMissingProfiles', {
          metadata: { message: 'No missing profiles found' }
        })
        return []
      }

      const results = await DatabaseUtils.batchCreateProfiles(missingUserIds)
      
      // Log summary
      const successful = results.filter(r => r.success).length
      const failed = results.filter(r => !r.success).length
      
      ErrorLogger.logProfileSuccess('createMissingProfiles', {
        metadata: {
          total: results.length,
          successful,
          failed
        }
      })

      // Notify admins if there were failures
      if (failed > 0) {
        const errorResponse = {
          type: 'permanent' as const,
          message: `Failed to create ${failed} profiles`,
          userMessage: 'Some profiles could not be created automatically',
          adminContact: process.env.ADMIN_CONTACT_EMAIL || 'admin@company.com',
          suggestedActions: ['Review failed profile creations', 'Check user data integrity'],
          retryable: false
        }
        
        await ErrorLogger.notifyAdmins(errorResponse, {
          operation: 'createMissingProfiles'
        })
      }

      return results
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        operation: 'createMissingProfiles'
      })
      throw error
    }
  }

  /**
   * Validates all profiles and generates a comprehensive report
   */
  async validateAllProfiles(): Promise<ValidationReport> {
    try {
      const validation = await DatabaseUtils.validateAllProfiles()
      const issues: ProfileIssue[] = []

      // Add issues for missing profiles
      for (const userId of validation.missingProfiles) {
        issues.push({
          userId,
          issueType: 'missing_profile',
          description: 'User has auth account but no profile record',
          severity: 'high'
        })
      }

      // Additional validation could be added here
      // (e.g., checking for invalid roles, missing required fields, etc.)

      const report: ValidationReport = {
        totalUsers: validation.totalUsers,
        usersWithProfiles: validation.totalProfiles,
        usersWithoutProfiles: validation.missingProfiles.length,
        missingProfileIds: validation.missingProfiles,
        invalidProfiles: issues,
        timestamp: new Date().toISOString()
      }

      ErrorLogger.logProfileSuccess('validateAllProfiles', {
        metadata: {
          totalUsers: report.totalUsers,
          usersWithProfiles: report.usersWithProfiles,
          usersWithoutProfiles: report.usersWithoutProfiles,
          issuesFound: issues.length
        }
      })

      return report
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        operation: 'validateAllProfiles'
      })
      throw error
    }
  }

  /**
   * Generates profile statistics for monitoring
   */
  async getProfileStatistics(): Promise<ProfileStatistics> {
    try {
      const supabase = await createServerClient()
      
      // Get total profiles
      const { count: totalProfiles } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      // Get profiles by role
      const { data: roleData } = await supabase
        .from('profiles')
        .select('role')

      const profilesByRole = roleData?.reduce((acc, profile) => {
        acc[profile.role] = (acc[profile.role] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      // Get recent creations (last 24 hours)
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      
      const { count: recentCreations } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', yesterday.toISOString())

      // Check for issues
      const validation = await this.validateAllProfiles()

      return {
        totalProfiles: totalProfiles || 0,
        profilesByRole: {
          admin: profilesByRole.admin || 0,
          production: profilesByRole.production || 0,
          artisan: profilesByRole.artisan || 0,
          engineering_clerk: profilesByRole.engineering_clerk || 0
        },
        recentCreations: recentCreations || 0,
        issuesFound: validation.invalidProfiles.length,
        lastValidation: validation.timestamp
      }
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        operation: 'getProfileStatistics'
      })
      throw error
    }
  }
}

// Export singleton instance
export const profileService = new ProfileService()