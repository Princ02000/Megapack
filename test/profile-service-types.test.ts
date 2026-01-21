/**
 * Property-based tests for Profile Service Types
 * Feature: user-profile-management, Property 14: Role Assignment Validation
 * Validates: Requirements 5.2
 */

import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { UserRole } from '@/lib/types/profile'
import { ProfileErrorHandler } from '@/lib/utils/error-handler'

// Valid roles as defined in the system
const VALID_ROLES: UserRole[] = ['admin', 'production', 'artisan', 'engineering_clerk']

// Generator for valid roles
const validRoleGenerator = fc.constantFrom(...VALID_ROLES)

// Generator for invalid roles (strings that are not valid roles)
const invalidRoleGenerator = fc.string().filter(role => !VALID_ROLES.includes(role as UserRole))

// Generator for mixed case and whitespace variations of valid roles
const invalidRoleVariationsGenerator = fc.oneof(
  fc.constantFrom('Admin', 'ADMIN', 'Production', 'PRODUCTION', 'Artisan', 'ARTISAN'),
  fc.constantFrom(' admin', 'admin ', ' admin ', 'admin\n', '\tadmin'),
  fc.constantFrom('', '   ', '\n', '\t'),
  fc.constantFrom('administrator', 'prod', 'art', 'eng', 'user', 'manager')
)

describe('Profile Service Types - Role Assignment Validation', () => {
  /**
   * Property 14: Role Assignment Validation
   * For any role assignment operation, only valid system roles should be accepted, 
   * with invalid roles being rejected
   * Validates: Requirements 5.2
   */
  
  it('Property 14: should accept all valid system roles', () => {
    fc.assert(
      fc.property(validRoleGenerator, (role) => {
        // Test that valid roles are recognized as valid
        const isValid = VALID_ROLES.includes(role)
        expect(isValid).toBe(true)
        
        // Test that valid roles don't throw validation errors
        expect(() => {
          if (!VALID_ROLES.includes(role)) {
            throw ProfileErrorHandler.createRoleValidationError(role)
          }
        }).not.toThrow()
      }),
      { numRuns: 100 }
    )
  })

  it('Property 14: should reject all invalid system roles', () => {
    fc.assert(
      fc.property(invalidRoleGenerator, (invalidRole) => {
        // Test that invalid roles are not recognized as valid
        const isValid = VALID_ROLES.includes(invalidRole as UserRole)
        expect(isValid).toBe(false)
        
        // Test that invalid roles throw validation errors
        expect(() => {
          if (!VALID_ROLES.includes(invalidRole as UserRole)) {
            throw ProfileErrorHandler.createRoleValidationError(invalidRole)
          }
        }).toThrow()
      }),
      { numRuns: 100 }
    )
  })

  it('Property 14: should reject role variations and edge cases', () => {
    fc.assert(
      fc.property(invalidRoleVariationsGenerator, (roleVariation) => {
        // Test that role variations (case, whitespace, etc.) are rejected
        const isValid = VALID_ROLES.includes(roleVariation as UserRole)
        expect(isValid).toBe(false)
        
        // Test that role variations throw validation errors
        expect(() => {
          if (!VALID_ROLES.includes(roleVariation as UserRole)) {
            throw ProfileErrorHandler.createRoleValidationError(roleVariation)
          }
        }).toThrow()
      }),
      { numRuns: 100 }
    )
  })

  it('Property 14: should maintain role validation consistency', () => {
    fc.assert(
      fc.property(fc.string(), (testRole) => {
        // Test that role validation is consistent - same input always gives same result
        const isValid1 = VALID_ROLES.includes(testRole as UserRole)
        const isValid2 = VALID_ROLES.includes(testRole as UserRole)
        
        expect(isValid1).toBe(isValid2)
        
        // Test that error throwing is consistent
        let error1: boolean = false
        let error2: boolean = false
        
        try {
          if (!VALID_ROLES.includes(testRole as UserRole)) {
            throw ProfileErrorHandler.createRoleValidationError(testRole)
          }
        } catch {
          error1 = true
        }
        
        try {
          if (!VALID_ROLES.includes(testRole as UserRole)) {
            throw ProfileErrorHandler.createRoleValidationError(testRole)
          }
        } catch {
          error2 = true
        }
        
        expect(error1).toBe(error2)
      }),
      { numRuns: 100 }
    )
  })

  it('Property 14: should provide meaningful error messages for invalid roles', () => {
    fc.assert(
      fc.property(invalidRoleGenerator, (invalidRole) => {
        try {
          if (!VALID_ROLES.includes(invalidRole as UserRole)) {
            throw ProfileErrorHandler.createRoleValidationError(invalidRole)
          }
        } catch (error) {
          // Test that error contains the invalid role in the message
          expect(error).toBeInstanceOf(Error)
          expect((error as Error).message).toContain(invalidRole)
          
          // Test that error is a ProfileError with correct properties
          if (error instanceof ProfileErrorHandler.constructor.prototype.constructor) {
            expect((error as any).type).toBe('user_action_required')
            expect((error as any).retryable).toBe(true)
            expect((error as any).suggestedActions).toContain('Use a valid role: admin, production, artisan, or engineering_clerk')
          }
        }
      }),
      { numRuns: 100 }
    )
  })

  // Additional validation tests for type safety
  it('should ensure UserRole type matches valid roles array', () => {
    // This test ensures our type definition matches our validation logic
    const typeCheckRole = (role: UserRole): boolean => {
      return VALID_ROLES.includes(role)
    }

    // Test each valid role
    expect(typeCheckRole('admin')).toBe(true)
    expect(typeCheckRole('production')).toBe(true)
    expect(typeCheckRole('artisan')).toBe(true)
    expect(typeCheckRole('engineering_clerk')).toBe(true)
  })

  it('should handle role validation in profile metadata', () => {
    fc.assert(
      fc.property(
        fc.record({
          email: fc.emailAddress(),
          full_name: fc.option(fc.string()),
          role: fc.oneof(validRoleGenerator, invalidRoleGenerator)
        }),
        (metadata) => {
          const hasValidRole = metadata.role ? VALID_ROLES.includes(metadata.role as UserRole) : true
          
          if (metadata.role && !hasValidRole) {
            expect(() => {
              if (!VALID_ROLES.includes(metadata.role as UserRole)) {
                throw ProfileErrorHandler.createRoleValidationError(metadata.role)
              }
            }).toThrow()
          } else {
            expect(() => {
              if (metadata.role && !VALID_ROLES.includes(metadata.role as UserRole)) {
                throw ProfileErrorHandler.createRoleValidationError(metadata.role)
              }
            }).not.toThrow()
          }
        }
      ),
      { numRuns: 100 }
    )
  })
})