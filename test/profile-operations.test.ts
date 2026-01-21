/**
 * Property-based tests for Profile Operations
 * Feature: user-profile-management, Property 4: Default Role Assignment
 * Feature: user-profile-management, Property 5: Metadata Propagation
 * Validates: Requirements 1.4, 1.5, 2.3, 2.2
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import * as fc from 'fast-check'
import { ProfileService } from '@/lib/services/profile-service'
import { UserMetadata, UserRole } from '@/lib/types/profile'
import { DatabaseUtils } from '@/lib/utils/database'

// Mock the database utilities and Supabase
vi.mock('@/lib/utils/database')
vi.mock('@/lib/supabase/server')

const VALID_ROLES: UserRole[] = ['admin', 'production', 'artisan', 'engineering_clerk']

// Generators for property-based testing
const userIdGenerator = fc.uuid()

const userMetadataGenerator = fc.record({
  email: fc.emailAddress(),
  full_name: fc.option(fc.string({ minLength: 1, maxLength: 100 })),
  phone: fc.option(fc.string({ minLength: 10, maxLength: 15 })),
  role: fc.option(fc.constantFrom(...VALID_ROLES))
})

const userMetadataWithoutRoleGenerator = fc.record({
  email: fc.emailAddress(),
  full_name: fc.option(fc.string({ minLength: 1, maxLength: 100 })),
  phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }))
})

describe('Profile Operations - Property Tests', () => {
  let profileService: ProfileService

  beforeEach(() => {
    profileService = new ProfileService()
    vi.clearAllMocks()
  })

  /**
   * Property 4: Default Role Assignment
   * For any profile creation (signup or recovery), when no role is explicitly specified, 
   * the profile should be assigned the 'artisan' role
   * Validates: Requirements 1.4, 2.3
   */
  describe('Property 4: Default Role Assignment', () => {
    it('should assign artisan role when no role is specified', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          userMetadataWithoutRoleGenerator,
          async (userId, metadata) => {
            // Mock successful profile creation
            const expectedProfile = {
              id: userId,
              email: metadata.email,
              full_name: metadata.full_name || null,
              phone: metadata.phone || null,
              role: 'artisan' as UserRole,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            const result = await profileService.createProfile(userId, metadata)

            // Verify that the default role 'artisan' was assigned
            expect(result.role).toBe('artisan')
            
            // Verify that DatabaseUtils was called with the correct metadata including default role
            expect(DatabaseUtils.createProfile).toHaveBeenCalledWith(
              userId,
              expect.objectContaining({
                ...metadata,
                role: undefined // Original metadata should not have role
              })
            )
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should preserve explicitly specified roles', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          userMetadataGenerator,
          async (userId, metadata) => {
            // Skip test cases where role is not specified
            fc.pre(metadata.role !== undefined)

            const expectedProfile = {
              id: userId,
              email: metadata.email,
              full_name: metadata.full_name || null,
              phone: metadata.phone || null,
              role: metadata.role!,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            const result = await profileService.createProfile(userId, metadata)

            // Verify that the specified role was preserved
            expect(result.role).toBe(metadata.role)
            
            // Verify that DatabaseUtils was called with the specified role
            expect(DatabaseUtils.createProfile).toHaveBeenCalledWith(
              userId,
              expect.objectContaining({
                role: metadata.role
              })
            )
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should default to artisan for recovery operations', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          fc.record({
            email: fc.emailAddress(),
            user_metadata: fc.record({
              full_name: fc.option(fc.string()),
              phone: fc.option(fc.string())
              // Intentionally no role specified
            })
          }),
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

            const expectedProfile = {
              id: userId,
              email: authUserData.email,
              full_name: authUserData.user_metadata.full_name || null,
              phone: authUserData.user_metadata.phone || null,
              role: 'artisan' as UserRole,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            const result = await profileService.recoverMissingProfile(userId)

            // Verify that the default role 'artisan' was assigned during recovery
            expect(result.role).toBe('artisan')
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  /**
   * Property 5: Metadata Propagation
   * For any profile creation, all available user metadata from the authentication system 
   * should be correctly populated in the profile record
   * Validates: Requirements 1.5, 2.2
   */
  describe('Property 5: Metadata Propagation', () => {
    it('should propagate all metadata fields correctly during profile creation', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          userMetadataGenerator,
          async (userId, metadata) => {
            const expectedProfile = {
              id: userId,
              email: metadata.email,
              full_name: metadata.full_name || null,
              phone: metadata.phone || null,
              role: metadata.role || 'artisan' as UserRole,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            const result = await profileService.createProfile(userId, metadata)

            // Verify all metadata fields are correctly propagated
            expect(result.email).toBe(metadata.email)
            expect(result.full_name).toBe(metadata.full_name || null)
            expect(result.phone).toBe(metadata.phone || null)
            expect(result.role).toBe(metadata.role || 'artisan')

            // Verify DatabaseUtils was called with complete metadata
            expect(DatabaseUtils.createProfile).toHaveBeenCalledWith(
              userId,
              expect.objectContaining({
                email: metadata.email,
                full_name: metadata.full_name,
                phone: metadata.phone,
                role: metadata.role
              })
            )
          }
        ),
        { numRuns: 100 }
      )
    })

    it('should propagate metadata from auth system during recovery', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          fc.record({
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
          }),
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

            // Determine expected values (user_metadata takes precedence over raw_user_meta_data)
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

            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            const result = await profileService.recoverMissingProfile(userId)

            // Verify all metadata was correctly propagated from auth system
            expect(result.email).toBe(authUserData.email)
            expect(result.full_name).toBe(expectedFullName || null)
            expect(result.phone).toBe(expectedPhone || null)
            expect(result.role).toBe(expectedRole)

            // Verify the metadata extraction logic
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

    it('should handle missing metadata gracefully', () => {
      fc.assert(
        fc.property(
          userIdGenerator,
          fc.record({
            email: fc.emailAddress()
            // Intentionally minimal metadata
          }),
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

            const expectedProfile = {
              id: userId,
              email: authUserData.email,
              full_name: null,
              phone: null,
              role: 'artisan' as UserRole,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }

            vi.mocked(DatabaseUtils.createProfile).mockResolvedValue({
              userId,
              success: true,
              profile: expectedProfile,
              retryCount: 0
            })

            const result = await profileService.recoverMissingProfile(userId)

            // Verify graceful handling of missing metadata
            expect(result.email).toBe(authUserData.email)
            expect(result.full_name).toBe(null)
            expect(result.phone).toBe(null)
            expect(result.role).toBe('artisan')

            // Verify proper defaults were used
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
  })
})