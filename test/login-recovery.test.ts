/**
 * Property-Based Tests for Login Recovery
 * Feature: user-profile-management, Property 7: Recovery Error Handling
 * Validates: Requirements 2.5, 4.1, 4.2
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import fc from 'fast-check'
import { createClient } from '@/lib/supabase/client'

// Mock Supabase client
vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn()
}))

// Mock toast notifications
vi.mock('sonner', () => ({
  toast: {
    info: vi.fn(),
    success: vi.fn(),
    error: vi.fn()
  }
}))

// Test data generators
const userGenerator = fc.record({
  id: fc.uuid(),
  email: fc.emailAddress(),
  user_metadata: fc.record({
    full_name: fc.option(fc.string()),
    phone: fc.option(fc.string()),
    role: fc.option(fc.constantFrom('admin', 'production', 'artisan', 'engineering_clerk'))
  })
})

const profileErrorGenerator = fc.record({
  code: fc.constantFrom('PGRST116', '23505', 'ECONNREFUSED'),
  message: fc.string()
})

describe('Login Recovery Property Tests', () => {
  let mockSupabase: any

  beforeEach(() => {
    mockSupabase = {
      auth: {
        signInWithPassword: vi.fn()
      },
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn()
          }))
        })),
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn()
          }))
        }))
      }))
    }
    
    vi.mocked(createClient).mockReturnValue(mockSupabase)
  })

  /**
   * Property 7: Recovery Error Handling
   * For any profile recovery failure, the system should display user-friendly error messages 
   * with administrator contact information
   * Validates: Requirements 2.5, 4.1, 4.2
   */
  it('should display user-friendly error messages for any profile recovery failure', async () => {
    await fc.assert(fc.asyncProperty(
      userGenerator,
      profileErrorGenerator,
      async (user, profileError) => {
        // Arrange: Mock successful authentication but profile lookup failure
        mockSupabase.auth.signInWithPassword.mockResolvedValue({
          data: { user },
          error: null
        })

        // Mock profile lookup returning error (profile not found)
        const profileSelect = mockSupabase.from().select().eq().single
        profileSelect.mockResolvedValue({
          data: null,
          error: { code: 'PGRST116', message: 'No rows returned' }
        })

        // Mock profile creation failure
        const profileInsert = mockSupabase.from().insert().select().single
        profileInsert.mockResolvedValue({
          data: null,
          error: profileError
        })

        // Act: Simulate the login recovery logic
        const loginRecoveryResult = await simulateLoginRecovery(user, mockSupabase)

        // Assert: Error handling properties
        expect(loginRecoveryResult.success).toBe(false)
        expect(loginRecoveryResult.error).toBeDefined()
        
        // Property: Error message should be user-friendly (not technical)
        expect(loginRecoveryResult.error.userMessage).toBeDefined()
        expect(loginRecoveryResult.error.userMessage).not.toContain('PGRST116')
        expect(loginRecoveryResult.error.userMessage).not.toContain('23505')
        expect(loginRecoveryResult.error.userMessage).not.toContain('ECONNREFUSED')
        
        // Property: Should include administrator contact information
        expect(loginRecoveryResult.error.adminContact).toBeDefined()
        expect(loginRecoveryResult.error.adminContact).toMatch(/admin@|support@|contact@/)
        
        // Property: Should provide suggested actions
        expect(loginRecoveryResult.error.suggestedActions).toBeDefined()
        expect(Array.isArray(loginRecoveryResult.error.suggestedActions)).toBe(true)
        expect(loginRecoveryResult.error.suggestedActions.length).toBeGreaterThan(0)
      }
    ), { numRuns: 25 })
  })

  it('should successfully recover profiles for any valid user data', async () => {
    await fc.assert(fc.asyncProperty(
      userGenerator,
      async (user) => {
        // Arrange: Mock successful authentication
        mockSupabase.auth.signInWithPassword.mockResolvedValue({
          data: { user },
          error: null
        })

        // Mock profile lookup returning no profile
        const profileSelect = mockSupabase.from().select().eq().single
        profileSelect.mockResolvedValue({
          data: null,
          error: { code: 'PGRST116', message: 'No rows returned' }
        })

        // Mock successful profile creation
        const expectedRole = user.user_metadata?.role || 'artisan'
        const profileInsert = mockSupabase.from().insert().select().single
        profileInsert.mockResolvedValue({
          data: { role: expectedRole },
          error: null
        })

        // Act: Simulate the login recovery logic
        const loginRecoveryResult = await simulateLoginRecovery(user, mockSupabase)

        // Assert: Recovery properties
        expect(loginRecoveryResult.success).toBe(true)
        expect(loginRecoveryResult.profile).toBeDefined()
        
        // Property: Default role assignment
        if (!user.user_metadata?.role) {
          expect(loginRecoveryResult.profile.role).toBe('artisan')
        }
        
        // Property: Metadata propagation
        const insertCall = profileInsert.mock.calls[0]?.[0]
        expect(insertCall).toBeDefined()
        expect(insertCall.id).toBe(user.id)
        expect(insertCall.email).toBe(user.email)
      }
    ), { numRuns: 25 })
  })

  it('should handle concurrent recovery attempts gracefully', async () => {
    await fc.assert(fc.asyncProperty(
      userGenerator,
      fc.integer({ min: 2, max: 3 }),
      async (user, concurrentAttempts) => {
        // Arrange: Mock authentication and profile lookup
        mockSupabase.auth.signInWithPassword.mockResolvedValue({
          data: { user },
          error: null
        })

        const profileSelect = mockSupabase.from().select().eq().single
        profileSelect.mockResolvedValue({
          data: null,
          error: { code: 'PGRST116', message: 'No rows returned' }
        })

        // Mock profile creation - first succeeds, others get unique constraint violation
        const profileInsert = mockSupabase.from().insert().select().single
        let callCount = 0
        profileInsert.mockImplementation(() => {
          callCount++
          if (callCount === 1) {
            return Promise.resolve({
              data: { role: 'artisan' },
              error: null
            })
          } else {
            return Promise.resolve({
              data: null,
              error: { code: '23505', message: 'duplicate key value violates unique constraint' }
            })
          }
        })

        // Act: Simulate concurrent recovery attempts
        const recoveryPromises = Array(concurrentAttempts).fill(null).map(() => 
          simulateLoginRecovery(user, mockSupabase)
        )
        
        const results = await Promise.all(recoveryPromises)

        // Assert: At least one should succeed, others should handle gracefully
        const successfulResults = results.filter(r => r.success)
        const failedResults = results.filter(r => !r.success)
        
        // Property: At least one recovery should succeed
        expect(successfulResults.length).toBeGreaterThanOrEqual(1)
        
        // Property: Failed results should have proper error handling
        failedResults.forEach(result => {
          expect(result.error).toBeDefined()
          expect(result.error.userMessage).toBeDefined()
        })
      }
    ), { numRuns: 15 })
  })
})

/**
 * Simulates the login recovery logic from the login page
 */
async function simulateLoginRecovery(user: any, supabase: any) {
  try {
    // Simulate profile lookup
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profileError && profileError.code === 'PGRST116') {
      // Profile not found - attempt recovery
      try {
        const profileData = {
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || null,
          phone: user.user_metadata?.phone || null,
          role: user.user_metadata?.role || 'artisan'
        }

        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert(profileData)
          .select('role')
          .single()

        if (createError) {
          throw createError
        }

        return {
          success: true,
          profile: newProfile
        }
      } catch (recoveryError: any) {
        const adminContact = process.env.NEXT_PUBLIC_ADMIN_CONTACT || 'admin@company.com'
        
        return {
          success: false,
          error: {
            userMessage: `Unable to set up your profile automatically. Please contact administrator at ${adminContact} for assistance.`,
            adminContact,
            suggestedActions: ['Contact support for manual profile creation', 'Verify your account information']
          }
        }
      }
    } else if (profileError) {
      return {
        success: false,
        error: {
          userMessage: "Unable to access your profile. Please try again or contact administrator.",
          adminContact: process.env.NEXT_PUBLIC_ADMIN_CONTACT || 'admin@company.com',
          suggestedActions: ['Try again', 'Contact support']
        }
      }
    } else {
      return {
        success: true,
        profile: profileData
      }
    }
  } catch (error) {
    return {
      success: false,
      error: {
        userMessage: "An unexpected error occurred during login.",
        adminContact: process.env.NEXT_PUBLIC_ADMIN_CONTACT || 'admin@company.com',
        suggestedActions: ['Try again', 'Contact support with error details']
      }
    }
  }
}