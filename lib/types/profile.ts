/**
 * Core types for the User Profile Management System
 * These types define the structure for profile management, error handling, and validation
 */

export type UserRole = 'admin' | 'production' | 'artisan' | 'engineering_clerk' | 'supervisor' | 'worker'

export interface Profile {
  id: string              // UUID matching auth.users.id
  username: string        // Unique username for login
  email: string | null    // User's email address (optional now)
  employee_id: string | null // Company employee ID
  full_name: string | null // User's full name
  phone: string | null    // Phone number for SMS
  role: UserRole          // System role
  approval_status: 'pending' | 'approved' | 'rejected' // Admin approval status
  approved_by: string | null // Admin who approved/rejected
  approved_at: string | null // When approval/rejection happened
  rejection_reason: string | null // Reason for rejection
  created_at: string      // Profile creation timestamp
  updated_at: string      // Last update timestamp
}

export interface UserMetadata {
  username: string
  employee_id?: string | null
  email?: string | null
  full_name?: string | null
  phone?: string | null
  role?: UserRole
  [key: string]: any      // Additional metadata from auth system
}

export interface ProfileCreationResult {
  userId: string
  success: boolean
  profile?: Profile
  error?: string
  retryCount: number
}

export interface ValidationReport {
  totalUsers: number
  usersWithProfiles: number
  usersWithoutProfiles: number
  missingProfileIds: string[]
  invalidProfiles: ProfileIssue[]
  timestamp: string
}

export interface ProfileIssue {
  userId: string
  email?: string
  issueType: 'missing_profile' | 'invalid_role' | 'missing_metadata' | 'constraint_violation'
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
}

export interface ProfileStatistics {
  totalProfiles: number
  profilesByRole: Record<UserRole, number>
  recentCreations: number
  issuesFound: number
  lastValidation: string | null
}

export interface ProfileReport {
  statistics: ProfileStatistics
  issues: ProfileIssue[]
  recommendations: string[]
  generatedAt: string
}

export interface RepairResult {
  userId: string
  success: boolean
  action: 'created' | 'updated' | 'skipped' | 'failed'
  error?: string
  profile?: Profile
}

export interface ProfileValidationResult {
  isValid: boolean
  profile?: Profile
  issues: ProfileIssue[]
}

// Error handling types
export type ErrorType = 'temporary' | 'permanent' | 'user_action_required'

export interface ErrorResponse {
  type: ErrorType
  message: string
  userMessage: string
  adminContact: string
  suggestedActions: string[]
  retryable: boolean
}

// Authentication result types
export interface AuthResult {
  success: boolean
  user?: any
  profile?: Profile
  error?: ErrorResponse
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface SignupData {
  username: string
  employee_id: string
  email?: string
  password: string
  full_name?: string
  phone?: string
  role?: UserRole
}

export interface PendingUser {
  id: string
  username: string
  employee_id: string | null
  email: string | null
  full_name: string | null
  phone: string | null
  role: UserRole
  created_at: string
}

export interface ApprovalAction {
  userId: string
  action: 'approve' | 'reject'
  reason?: string
}