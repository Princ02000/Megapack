/**
 * Database utility functions for profile operations
 * Provides low-level database operations with error handling and retry logic
 */

import { createServerClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/client'
import { Profile, UserMetadata, ProfileCreationResult, UserRole } from '@/lib/types/profile'
import { ProfileError, ErrorLogger } from './error-handler'

export class DatabaseUtils {
  /**
   * Creates a profile with retry logic and comprehensive error handling
   */
  static async createProfile(
    userId: string,
    metadata: UserMetadata,
    retryCount: number = 0
  ): Promise<ProfileCreationResult> {
    const maxRetries = 3
    const operation = 'createProfile'

    try {
      ErrorLogger.logProfileSuccess(operation, {
        userId,
        metadata: { attempt: retryCount + 1, maxRetries }
      })

      const supabase = await createServerClient()
      
      // Validate role if provided
      if (metadata.role && !this.isValidRole(metadata.role)) {
        throw new ProfileError(
          `Invalid role: ${metadata.role}`,
          'user_action_required',
          true,
          ['Use a valid role: admin, production, artisan, or engineering_clerk']
        )
      }

      const profileData = {
        id: userId,
        email: metadata.email,
        full_name: metadata.full_name || null,
        phone: metadata.phone || null,
        role: metadata.role || 'artisan' as UserRole
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .insert(profileData)
        .select()
        .single()

      if (error) {
        throw error
      }

      ErrorLogger.logProfileSuccess(operation, {
        userId,
        metadata: { profileCreated: true, role: profile.role }
      })

      return {
        userId,
        success: true,
        profile,
        retryCount
      }

    } catch (error) {
      ErrorLogger.logProfileError(error, {
        userId,
        operation,
        metadata: { retryCount, metadata }
      })

      // Retry logic for retryable errors
      if (retryCount < maxRetries && this.isRetryableError(error)) {
        const delay = Math.pow(2, retryCount) * 1000 // Exponential backoff
        await this.sleep(delay)
        return this.createProfile(userId, metadata, retryCount + 1)
      }

      return {
        userId,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        retryCount
      }
    }
  }

  /**
   * Retrieves a profile by user ID
   */
  static async getProfile(userId: string): Promise<Profile | null> {
    try {
      const supabase = await createServerClient()
      
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') { // No rows returned
          return null
        }
        throw error
      }

      return profile
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        userId,
        operation: 'getProfile'
      })
      throw error
    }
  }

  /**
   * Updates a profile with the provided data
   */
  static async updateProfile(
    userId: string,
    updates: Partial<Profile>
  ): Promise<Profile> {
    try {
      const supabase = await createServerClient()

      // Validate role if being updated
      if (updates.role && !this.isValidRole(updates.role)) {
        throw new ProfileError(
          `Invalid role: ${updates.role}`,
          'user_action_required',
          true
        )
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single()

      if (error) {
        throw error
      }

      ErrorLogger.logProfileSuccess('updateProfile', {
        userId,
        metadata: { updatedFields: Object.keys(updates) }
      })

      return profile
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        userId,
        operation: 'updateProfile',
        metadata: { updates }
      })
      throw error
    }
  }

  /**
   * Finds all authenticated users without profiles
   */
  static async findUsersWithoutProfiles(): Promise<string[]> {
    try {
      const supabase = await createServerClient()

      // Get all auth users
      const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
      if (authError) throw authError

      // Get all profile IDs
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id')

      if (profileError) throw profileError

      const profileIds = new Set(profiles?.map(p => p.id) || [])
      const usersWithoutProfiles = authUsers.users
        .filter(user => !profileIds.has(user.id))
        .map(user => user.id)

      ErrorLogger.logProfileSuccess('findUsersWithoutProfiles', {
        metadata: { 
          totalAuthUsers: authUsers.users.length,
          totalProfiles: profiles?.length || 0,
          usersWithoutProfiles: usersWithoutProfiles.length
        }
      })

      return usersWithoutProfiles
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        operation: 'findUsersWithoutProfiles'
      })
      throw error
    }
  }

  /**
   * Validates that all active users have profiles
   */
  static async validateAllProfiles(): Promise<{
    isValid: boolean
    missingProfiles: string[]
    totalUsers: number
    totalProfiles: number
  }> {
    try {
      const missingProfiles = await this.findUsersWithoutProfiles()
      const supabase = await createServerClient()

      const { data: authUsers } = await supabase.auth.admin.listUsers()
      const { data: profiles } = await supabase.from('profiles').select('id')

      const result = {
        isValid: missingProfiles.length === 0,
        missingProfiles,
        totalUsers: authUsers?.users.length || 0,
        totalProfiles: profiles?.length || 0
      }

      ErrorLogger.logProfileSuccess('validateAllProfiles', {
        metadata: result
      })

      return result
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        operation: 'validateAllProfiles'
      })
      throw error
    }
  }

  /**
   * Creates profiles for multiple users in batch
   */
  static async batchCreateProfiles(userIds: string[]): Promise<ProfileCreationResult[]> {
    const results: ProfileCreationResult[] = []
    const supabase = await createServerClient()

    try {
      // Get user metadata for all users
      const { data: authUsers } = await supabase.auth.admin.listUsers()
      const userMap = new Map(authUsers?.users.map(u => [u.id, u]) || [])

      for (const userId of userIds) {
        const authUser = userMap.get(userId)
        if (!authUser) {
          results.push({
            userId,
            success: false,
            error: 'User not found in auth system',
            retryCount: 0
          })
          continue
        }

        const metadata: UserMetadata = {
          email: authUser.email || '',
          full_name: authUser.user_metadata?.full_name || authUser.raw_user_meta_data?.full_name,
          phone: authUser.user_metadata?.phone || authUser.raw_user_meta_data?.phone,
          role: (authUser.user_metadata?.role || authUser.raw_user_meta_data?.role || 'artisan') as UserRole
        }

        const result = await this.createProfile(userId, metadata)
        results.push(result)
      }

      ErrorLogger.logProfileSuccess('batchCreateProfiles', {
        metadata: {
          totalRequested: userIds.length,
          successful: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length
        }
      })

      return results
    } catch (error) {
      ErrorLogger.logProfileError(error, {
        operation: 'batchCreateProfiles',
        metadata: { userIds }
      })
      throw error
    }
  }

  /**
   * Utility functions
   */
  private static isValidRole(role: string): role is UserRole {
    return ['admin', 'production', 'artisan', 'engineering_clerk'].includes(role)
  }

  private static isRetryableError(error: any): boolean {
    // Network errors, timeouts, and temporary database issues
    return error?.code === 'ECONNREFUSED' ||
           error?.code === 'ETIMEDOUT' ||
           error?.message?.includes('timeout') ||
           error?.message?.includes('connection') ||
           (error?.code && error.code.toString().startsWith('5')) // 5xx server errors
  }

  private static sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * Client-side utilities for browser contexts
   */
  static createClientUtils() {
    return {
      async getProfile(userId: string): Promise<Profile | null> {
        try {
          const supabase = createClient()
          
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single()

          if (error) {
            if (error.code === 'PGRST116') { // No rows returned
              return null
            }
            throw error
          }

          return profile
        } catch (error) {
          ErrorLogger.logProfileError(error, {
            userId,
            operation: 'getProfile (client)'
          })
          throw error
        }
      },

      async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
        try {
          const supabase = createClient()

          const { data: profile, error } = await supabase
            .from('profiles')
            .update({
              ...updates,
              updated_at: new Date().toISOString()
            })
            .eq('id', userId)
            .select()
            .single()

          if (error) {
            throw error
          }

          return profile
        } catch (error) {
          ErrorLogger.logProfileError(error, {
            userId,
            operation: 'updateProfile (client)',
            metadata: { updates }
          })
          throw error
        }
      }
    }
  }
}