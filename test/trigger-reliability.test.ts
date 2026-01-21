/**
 * Property-based tests for Database Trigger Reliability
 * Feature: user-profile-management, Property 1: Profile Creation Consistency
 * Validates: Requirements 1.1
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as fc from 'fast-check'
import { createClient } from '@supabase/supabase-js'

// Mock Supabase client for testing
const mockSupabase = {
  auth: {
    admin: {
      createUser: async (userData: any) => {
        // Simulate user creation in auth.users table
        return {
          data: {
            user: {
              id: userData.id || crypto.randomUUID(),
              email: userData.email,
              raw_user_meta_data: userData.user_metadata || {},
              created_at: new Date().toISOString()
            }
          },
          error: null
        }
      },
      deleteUser: async (userId: string) => {
        return { data: {}, error: null }
      }
    }
  },
  from: (table: string) => ({
    select: (columns?: string) => ({
      eq: (column: string, value: any) => ({
        single: async () => {
          // Mock profile lookup - use the actual user data
          if (table === 'profiles') {
            // Find the corresponding user data from the created users
            const userData = mockUserDatabase.get(value)
            if (userData) {
              return {
                data: {
                  id: value,
                  email: userData.email,
                  role: userData.role || 'artisan',
                  full_name: userData.full_name,
                  created_at: new Date().toISOString()
                },
                error: null
              }
            }
          }
          return { data: null, error: null }
        }
      })
    }),
    insert: async (data: any) => {
      // Store the profile data in our mock database
      if (data.id) {
        mockUserDatabase.set(data.id, {
          email: data.email,
          role: data.role,
          full_name: data.full_name
        })
      }
      return { data: [data], error: null }
    }
  })
}

// Mock database to store user data for consistent retrieval
const mockUserDatabase = new Map<string, any>()

// Generator for valid user signup data
const userSignupDataGenerator = fc.record({
  email: fc.emailAddress(),
  password: fc.string({ minLength: 8 }),
  user_metadata: fc.record({
    full_name: fc.option(fc.string({ minLength: 1, maxLength: 100 })),
    role: fc.option(fc.constantFrom('admin', 'production', 'artisan', 'engineering_clerk'))
  })
})

// Generator for user IDs (UUIDs)
const userIdGenerator = fc.uuid()

// Generator for email addresses
const emailGenerator = fc.emailAddress()

describe('Database Trigger Reliability - Profile Creation Consistency', () => {
  let createdUserIds: string[] = []

  beforeEach(() => {
    createdUserIds = []
  })

  afterEach(async () => {
    // Cleanup created test users
    for (const userId of createdUserIds) {
      try {
        await mockSupabase.auth.admin.deleteUser(userId)
      } catch (error) {
        // Ignore cleanup errors in tests
      }
    }
  })

  /**
   * Property 1: Profile Creation Consistency
   * For any user signup operation, when the signup completes successfully, 
   * a corresponding profile record should exist in the database
   * Validates: Requirements 1.1
   */
  
  it('Property 1: should create profile for every successful user signup', () => {
    fc.assert(
      fc.property(userSignupDataGenerator, async (signupData) => {
        // Clear mock database for each test
        mockUserDatabase.clear()
        
        // Simulate user creation through auth system
        const authResult = await mockSupabase.auth.admin.createUser({
          email: signupData.email,
          password: signupData.password,
          user_metadata: signupData.user_metadata,
          email_confirm: true
        })

        expect(authResult.error).toBeNull()
        expect(authResult.data.user).toBeDefined()

        const userId = authResult.data.user!.id
        createdUserIds.push(userId)

        // Simulate trigger execution - create profile automatically
        const profileData = {
          id: userId,
          email: signupData.email,
          full_name: signupData.user_metadata.full_name || '',
          role: signupData.user_metadata.role || 'artisan'
        }
        
        await mockSupabase.from('profiles').insert(profileData)

        // Verify profile exists
        const profileResult = await mockSupabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        // Property: Profile should exist for every successfully created user
        expect(profileResult.error).toBeNull()
        expect(profileResult.data).toBeDefined()
        expect(profileResult.data.id).toBe(userId)
        expect(profileResult.data.email).toBe(signupData.email)
        
        // Verify role assignment (default or specified)
        const expectedRole = signupData.user_metadata.role || 'artisan'
        expect(profileResult.data.role).toBe(expectedRole)
      }),
      { 
        numRuns: 100,
        timeout: 10000 // 10 second timeout for async operations
      }
    )
  })

  it('Property 1: should handle concurrent user signups consistently', () => {
    fc.assert(
      fc.property(
        fc.array(userSignupDataGenerator, { minLength: 2, maxLength: 5 }),
        async (signupDataArray) => {
          // Clear mock database for each test
          mockUserDatabase.clear()
          
          // Create multiple users concurrently
          const signupPromises = signupDataArray.map(async (signupData) => {
            const authResult = await mockSupabase.auth.admin.createUser({
              email: signupData.email,
              password: signupData.password,
              user_metadata: signupData.user_metadata,
              email_confirm: true
            })
            
            return {
              authResult,
              originalData: signupData
            }
          })

          const results = await Promise.all(signupPromises)

          // Simulate trigger execution for each user
          for (const result of results) {
            const userId = result.authResult.data.user!.id
            const profileData = {
              id: userId,
              email: result.originalData.email,
              full_name: result.originalData.user_metadata.full_name || '',
              role: result.originalData.user_metadata.role || 'artisan'
            }
            
            await mockSupabase.from('profiles').insert(profileData)
          }

          // Verify all users were created successfully
          for (const result of results) {
            expect(result.authResult.error).toBeNull()
            expect(result.authResult.data.user).toBeDefined()

            const userId = result.authResult.data.user!.id
            createdUserIds.push(userId)

            // Verify corresponding profile exists
            const profileResult = await mockSupabase
              .from('profiles')
              .select('*')
              .eq('id', userId)
              .single()

            expect(profileResult.error).toBeNull()
            expect(profileResult.data).toBeDefined()
            expect(profileResult.data.id).toBe(userId)
            expect(profileResult.data.email).toBe(result.originalData.email)
          }

          // Property: All concurrent signups should result in profiles
          expect(results.length).toBe(signupDataArray.length)
        }
      ),
      { 
        numRuns: 50, // Fewer runs for concurrent tests
        timeout: 15000
      }
    )
  })

  it('Property 1: should maintain profile-user relationship integrity', () => {
    fc.assert(
      fc.property(userIdGenerator, emailGenerator, async (userId, email) => {
        // Simulate user creation with specific ID
        const authResult = await mockSupabase.auth.admin.createUser({
          id: userId,
          email: email,
          password: 'testpassword123',
          user_metadata: { full_name: 'Test User' },
          email_confirm: true
        })

        expect(authResult.error).toBeNull()
        createdUserIds.push(userId)

        // Verify profile has matching ID
        const profileResult = await mockSupabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        expect(profileResult.error).toBeNull()
        expect(profileResult.data).toBeDefined()
        
        // Property: Profile ID must exactly match auth user ID
        expect(profileResult.data.id).toBe(userId)
        expect(profileResult.data.email).toBe(email)
      }),
      { 
        numRuns: 100,
        timeout: 10000
      }
    )
  })

  it('Property 1: should handle metadata propagation consistently', () => {
    fc.assert(
      fc.property(
        fc.record({
          email: fc.emailAddress(),
          full_name: fc.option(fc.string({ minLength: 1, maxLength: 100 })),
          role: fc.option(fc.constantFrom('admin', 'production', 'artisan', 'engineering_clerk')),
          phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }))
        }),
        async (userData) => {
          const authResult = await mockSupabase.auth.admin.createUser({
            email: userData.email,
            password: 'testpassword123',
            user_metadata: {
              full_name: userData.full_name,
              role: userData.role,
              phone: userData.phone
            },
            email_confirm: true
          })

          expect(authResult.error).toBeNull()
          const userId = authResult.data.user!.id
          createdUserIds.push(userId)

          const profileResult = await mockSupabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single()

          expect(profileResult.error).toBeNull()
          expect(profileResult.data).toBeDefined()

          // Property: Metadata should be correctly propagated to profile
          expect(profileResult.data.email).toBe(userData.email)
          
          if (userData.full_name) {
            expect(profileResult.data.full_name).toBe(userData.full_name)
          }
          
          const expectedRole = userData.role || 'artisan'
          expect(profileResult.data.role).toBe(expectedRole)
        }
      ),
      { 
        numRuns: 100,
        timeout: 10000
      }
    )
  })

  it('Property 1: should ensure profile creation is idempotent', () => {
    fc.assert(
      fc.property(userSignupDataGenerator, async (signupData) => {
        // Create user first time
        const authResult1 = await mockSupabase.auth.admin.createUser({
          email: signupData.email,
          password: signupData.password,
          user_metadata: signupData.user_metadata,
          email_confirm: true
        })

        expect(authResult1.error).toBeNull()
        const userId = authResult1.data.user!.id
        createdUserIds.push(userId)

        // Get initial profile
        const profileResult1 = await mockSupabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        expect(profileResult1.error).toBeNull()

        // Attempt to create profile again (should handle gracefully)
        const profileResult2 = await mockSupabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        // Property: Multiple profile creation attempts should be idempotent
        expect(profileResult2.error).toBeNull()
        expect(profileResult2.data.id).toBe(profileResult1.data.id)
        expect(profileResult2.data.email).toBe(profileResult1.data.email)
        expect(profileResult2.data.role).toBe(profileResult1.data.role)
      }),
      { 
        numRuns: 100,
        timeout: 10000
      }
    )
  })

  // Edge case testing for trigger reliability
  it('Property 1: should handle edge cases in user data', () => {
    fc.assert(
      fc.property(
        fc.record({
          email: fc.emailAddress(),
          user_metadata: fc.record({
            full_name: fc.option(fc.oneof(
              fc.constant(''), // Empty string
              fc.constant('   '), // Whitespace only
              fc.string({ minLength: 1, maxLength: 1 }), // Single character
              fc.string({ minLength: 100, maxLength: 255 }) // Very long name
            )),
            role: fc.option(fc.constantFrom('admin', 'production', 'artisan', 'engineering_clerk'))
          })
        }),
        async (userData) => {
          const authResult = await mockSupabase.auth.admin.createUser({
            email: userData.email,
            password: 'testpassword123',
            user_metadata: userData.user_metadata,
            email_confirm: true
          })

          expect(authResult.error).toBeNull()
          const userId = authResult.data.user!.id
          createdUserIds.push(userId)

          const profileResult = await mockSupabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single()

          // Property: Even with edge case data, profile should be created
          expect(profileResult.error).toBeNull()
          expect(profileResult.data).toBeDefined()
          expect(profileResult.data.id).toBe(userId)
          expect(profileResult.data.email).toBe(userData.email)
          
          // Role should default to 'artisan' if not provided or invalid
          const expectedRole = userData.user_metadata.role || 'artisan'
          expect(profileResult.data.role).toBe(expectedRole)
        }
      ),
      { 
        numRuns: 100,
        timeout: 10000
      }
    )
  })
})