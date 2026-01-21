/**
 * Property-based tests for Profile Recovery Mechanisms
 * Feature: user-profile-management, Property 6: Login Recovery
 * Validates: Requirements 2.1, 2.4
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'
import { ProfileService } from '@/lib/services/profile-service'
import { UserRole } from '@/lib/types/profile'
import { DatabaseUtils } from '@/lib/utils/database'
import { ProfileErrorHandler } from '@/lib/utils/error-handler'

// Mock the database utilities and Supabase
vi.mock('@/lib/utils/database')
vi.mock('@/lib/supabase/server')

const VALID_ROLES: UserRole[] = ['admin', 'production', 'artisan', 'engineering_clerk']

// Generators for property-based testing
const userIdGenerator = fc.uuid()

const authUserDataGenerator = fc.record({
  email: fc.emailAddress(),
  user_metadata: fc.record({
    full_name: fc.option(fc.string({ minLength: 1, maxLength: 100 })),
    phone: fc.option(fc.string({ minLength: 10, maxLength: 15 })),
    role: fc.option(fc.constantFrom(...VALID_ROLES))
  }),
  raw_user_meta_data: fc.record({
    full_name: fc.option(fc.string({ minLength: 1, maxLength: 100 })),
    phone: fc.option(fc.string({ minLength: 10, maxLength: 15 })),
    role: fc.option(fc.constantFrom(...VALID_ROLES))
  })
})

const minimalAuthUserDataGenerator = fc.record({
  email: fc.emailAddress(),
  user_metadata: fc.constant({}),
  raw_user_meta_data: fc.constant({})
})

describe('Profile Recovery Mechanisms - Property Tests', () => {
  let profileService: ProfileService

  beforeEach(() => {
    profileService = new ProfileService()
    vi.clearAllMocks()
  })

  /**
   * Property 6: Login Recovery
   * For any authenticated user without a profile, the login process should 
   * automatically create a profile and continue normally
   * Validates: Requirements 2.1, 2.4
   */
  describe('Property 6: Login Recovery', () => {
    it('should automatically create profile for any authenticated user without one', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          authUserDataGenerator,
          async (userId, authUserData) => {
            // Mock Supabase auth response with valid user data
            const mockSupabase = {
              auth: {
                admin: {
                  getUserById: vi.fn().mockResolvedValue({
                    data: {
                      user: {
                        id: userId,
                        email: authUserData.email,
                        user_metadata: authUserData.user_metadata,
                        raw_user_meta_data: authUserData.raw_user_meta_data
                      }
                    },
                    error: null
                  })
                }
              }
            }

            // Mock createServerClient to return our mock
            const { createServerClient } = await import('@/lib/supabase/server')
            vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any)

            // Determine expected values (user_metadata takes precedence)
            const expectedFullName = authUserData.user_metadata.full_name || authUserData.raw_user_meta_data.full_name
            const expectedPhone = authUserData.user_metadata.phone || authUserData.raw_user_meta_data.phone
            const expectedRole = authUserData.user_metadata.role || authUserData.raw_user_meta_data.role || 'artisan'

            const expectedProfile = {
              id: userId,
              email: authUserData.email,
              full_name: expectedFullName || null,
              phone: expectedPhone || null,
              role: expectedRole,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            // Mock successful profile creation
            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            // Execute recovery
            const result = await profileService.recoverMissingProfile(userId)

            // Verify profile was created successfully
            expect(result).toBeDefined()
            expect(result.id).toBe(userId)
            expect(result.email).toBe(authUserData.email)
            expect(result.role).toBe(expectedRole)

            // Verify that profile creation was attempted with correct metadata
            expect(DatabaseUtils.createProfile).toHaveBeenCalledWith(
              userId,
              expect.objectContaining({
                email: authUserData.email,
                full_name: expectedFullName,
                phone: expectedPhone,
                role: expectedRole
              })
            )
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should handle recovery with minimal user data', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          minimalAuthUserDataGenerator,
          async (userId, authUserData) => {
            // Mock Supabase auth response with minimal data
            const mockSupabase = {
              auth: {
                admin: {
                  getUserById: vi.fn().mockResolvedValue({
                    data: {
                      user: {
                        id: userId,
                        email: authUserData.email,
                        user_metadata: authUserData.user_metadata,
                        raw_user_meta_data: authUserData.raw_user_meta_data
                      }
                    },
                    error: null
                  })
                }
              }
            }

            // Mock createServerClient to return our mock
            const { createServerClient } = await import('@/lib/supabase/server')
            vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any)

            const expectedProfile = {
              id: userId,
              email: authUserData.email,
              full_name: null,
              phone: null,
              role: 'artisan' as UserRole,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            // Mock successful profile creation
            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            // Execute recovery
            const result = await profileService.recoverMissingProfile(userId)

            // Verify profile was created with defaults for missing data
            expect(result).toBeDefined()
            expect(result.id).toBe(userId)
            expect(result.email).toBe(authUserData.email)
            expect(result.full_name).toBe(null)
            expect(result.phone).toBe(null)
            expect(result.role).toBe('artisan')

            // Verify that profile creation used appropriate defaults
            expect(DatabaseUtils.createProfile).toHaveBeenCalledWith(
              userId,
              expect.objectContaining({
                email: authUserData.email,
                full_name: undefined,
                phone: undefined,
                role: 'artisan'
              })
            )
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should handle auth system errors gracefully', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          fc.string({ minLength: 1, maxLength: 100 }), // Error message
          async (userId, errorMessage) => {
            // Mock Supabase auth error
            const mockSupabase = {
              auth: {
                admin: {
                  getUserById: vi.fn().mockResolvedValue({
                    data: null,
                    error: new Error(errorMessage)
                  })
                }
              }
            }

            // Mock createServerClient to return our mock
            const { createServerClient } = await import('@/lib/supabase/server')
            vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any)

            // Execute recovery and expect it to throw a user-friendly error
            await expect(profileService.recoverMissingProfile(userId)).rejects.toThrow()

            // Verify that no profile creation was attempted
            expect(DatabaseUtils.createProfile).not.toHaveBeenCalled()
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should handle missing email gracefully', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          async (userId) => {
            // Mock Supabase auth response with user but no email
            const mockSupabase = {
              auth: {
                admin: {
                  getUserById: vi.fn().mockResolvedValue({
                    data: {
                      user: {
                        id: userId,
                        email: null, // Missing email
                        user_metadata: {},
                        raw_user_meta_data: {}
                      }
                    },
                    error: null
                  })
                }
              }
            }

            // Mock createServerClient to return our mock
            const { createServerClient } = await import('@/lib/supabase/server')
            vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any)

            // Execute recovery and expect it to throw a user-friendly error
            await expect(profileService.recoverMissingProfile(userId)).rejects.toThrow()

            // Verify that no profile creation was attempted
            expect(DatabaseUtils.createProfile).not.toHaveBeenCalled()
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should handle profile creation failures with user-friendly errors', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          authUserDataGenerator,
          fc.string({ minLength: 1, maxLength: 100 }), // Error message
          async (userId, authUserData, errorMessage) => {
            // Mock Supabase auth response with valid user data
            const mockSupabase = {
              auth: {
                admin: {
                  getUserById: vi.fn().mockResolvedValue({
                    data: {
                      user: {
                        id: userId,
                        email: authUserData.email,
                        user_metadata: authUserData.user_metadata,
                        raw_user_meta_data: authUserData.raw_user_meta_data
                      }
                    },
                    error: null
                  })
                }
              }
            }

            // Mock createServerClient to return our mock
            const { createServerClient } = await import('@/lib/supabase/server')
            vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any)

            // Mock profile creation failure
            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: false,
              error: errorMessage,
              retryCount: 0
            })

            // Execute recovery and expect it to throw a user-friendly error
            await expect(profileService.recoverMissingProfile(userId)).rejects.toThrow()

            // Verify that profile creation was attempted
            expect(DatabaseUtils.createProfile).toHaveBeenCalledWith(
              userId,
              expect.objectContaining({
                email: authUserData.email
              })
            )
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should maintain recovery consistency across multiple attempts', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          authUserDataGenerator,
          async (userId, authUserData) => {
            // Mock Supabase auth response
            const mockSupabase = {
              auth: {
                admin: {
                  getUserById: vi.fn().mockResolvedValue({
                    data: {
                      user: {
                        id: userId,
                        email: authUserData.email,
                        user_metadata: authUserData.user_metadata,
                        raw_user_meta_data: authUserData.raw_user_meta_data
                      }
                    },
                    error: null
                  })
                }
              }
            }

            // Mock createServerClient to return our mock
            const { createServerClient } = await import('@/lib/supabase/server')
            vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any)

            const expectedRole = authUserData.user_metadata.role || authUserData.raw_user_meta_data.role || 'artisan'
            const expectedProfile = {
              id: userId,
              email: authUserData.email,
              full_name: authUserData.user_metadata.full_name || authUserData.raw_user_meta_data.full_name || null,
              phone: authUserData.user_metadata.phone || authUserData.raw_user_meta_data.phone || null,
              role: expectedRole,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            // Mock successful profile creation
            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            // Execute recovery multiple times
            const result1 = await profileService.recoverMissingProfile(userId)
            
            // Reset mocks for second call
            vi.clearAllMocks()
            vi.mocked(createServerClient).mockResolvedValue(mockSupabase as any)
            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })
            
            const result2 = await profileService.recoverMissingProfile(userId)

            // Verify both results are consistent
            expect(result1.email).toBe(result2.email)
            expect(result1.role).toBe(result2.role)
            expect(result1.full_name).toBe(result2.full_name)
            expect(result1.phone).toBe(result2.phone)

            // Verify the same metadata extraction logic was used both times
            expect(DatabaseUtils.createProfile).toHaveBeenCalledWith(
              userId,
              expect.objectContaining({
                email: authUserData.email,
                role: expectedRole
              })
            )
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})