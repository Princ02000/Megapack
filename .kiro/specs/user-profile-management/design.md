# Design Document: User Profile Management System

## Overview

The user profile management system addresses critical authentication issues where users can successfully authenticate but lack corresponding profile records, resulting in "User profile not found" errors. The design implements a robust, multi-layered approach to ensure profile consistency through automatic creation, recovery mechanisms, validation tools, and enhanced error handling.

The system leverages Supabase's authentication triggers, client-side recovery logic, and administrative tools to maintain profile integrity across all user interactions.

## Architecture

### System Components

```mermaid
graph TB
    A[Authentication System] --> B[Profile Sync Service]
    B --> C[Profile Database]
    B --> D[Error Handler]
    D --> E[Admin Notification]
    B --> F[Recovery Service]
    F --> G[Batch Repair Tools]
    
    subgraph "Client Layer"
        H[Login Component]
        I[Signup Component]
    end
    
    subgraph "Server Layer"
        J[Database Triggers]
        K[Profile API]
        L[Admin Tools]
    end
    
    H --> A
    I --> A
    A --> J
    K --> C
    L --> G
```

### Data Flow

1. **Signup Flow**: User registration → Auth user creation → Trigger fires → Profile creation → Success/Retry logic
2. **Login Flow**: Authentication → Profile lookup → Recovery if missing → Role-based redirect
3. **Recovery Flow**: Missing profile detected → Automatic creation → Metadata population → Continue login
4. **Admin Flow**: Profile validation → Issue identification → Batch repair → Monitoring

## Components and Interfaces

### 1. Profile Service Interface

```typescript
interface ProfileService {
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
```

### 2. Enhanced Authentication Hook

```typescript
interface AuthenticationHook {
  // Login with profile recovery
  signInWithRecovery(credentials: LoginCredentials): Promise<AuthResult>
  
  // Signup with profile creation
  signUpWithProfile(userData: SignupData): Promise<AuthResult>
  
  // Profile validation during auth
  validateUserProfile(userId: string): Promise<ProfileValidationResult>
}
```

### 3. Admin Tools Interface

```typescript
interface AdminTools {
  // Profile management
  listProfileIssues(): Promise<ProfileIssue[]>
  repairProfiles(userIds: string[]): Promise<RepairResult[]>
  
  // Monitoring
  getProfileStats(): Promise<ProfileStatistics>
  generateProfileReport(): Promise<ProfileReport>
}
```

## Data Models

### Profile Model

```typescript
interface Profile {
  id: string              // UUID matching auth.users.id
  email: string           // User's email address
  full_name: string | null // User's full name
  phone: string | null    // Phone number for SMS
  role: UserRole          // System role
  created_at: string      // Profile creation timestamp
  updated_at: string      // Last update timestamp
}

type UserRole = 'admin' | 'production' | 'artisan' | 'engineering_clerk'
```

### Profile Creation Result

```typescript
interface ProfileCreationResult {
  userId: string
  success: boolean
  profile?: Profile
  error?: string
  retryCount: number
}
```

### Validation Report

```typescript
interface ValidationReport {
  totalUsers: number
  usersWithProfiles: number
  usersWithoutProfiles: number
  missingProfileIds: string[]
  invalidProfiles: ProfileIssue[]
  timestamp: string
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated to eliminate redundancy:
- Properties 1.4 and 2.3 both test default role assignment and can be combined into a single comprehensive property
- Properties 4.1, 4.2, and 4.4 all relate to error message quality and can be consolidated
- Properties 3.3 and 4.3 both test logging behavior and can be combined

### Core Properties

**Property 1: Profile Creation Consistency**
*For any* user signup operation, when the signup completes successfully, a corresponding profile record should exist in the database
**Validates: Requirements 1.1**

**Property 2: Retry Logic Compliance**
*For any* profile creation failure during signup, the system should attempt exactly 3 retries before giving up
**Validates: Requirements 1.2**

**Property 3: Error Handling and Notification**
*For any* persistent profile creation failure (after retries), the system should log detailed error information and trigger administrator notifications
**Validates: Requirements 1.3, 4.3**

**Property 4: Default Role Assignment**
*For any* profile creation (signup or recovery), when no role is explicitly specified, the profile should be assigned the 'artisan' role
**Validates: Requirements 1.4, 2.3**

**Property 5: Metadata Propagation**
*For any* profile creation, all available user metadata from the authentication system should be correctly populated in the profile record
**Validates: Requirements 1.5, 2.2**

**Property 6: Login Recovery**
*For any* authenticated user without a profile, the login process should automatically create a profile and continue normally
**Validates: Requirements 2.1, 2.4**

**Property 7: Recovery Error Handling**
*For any* profile recovery failure, the system should display user-friendly error messages with administrator contact information
**Validates: Requirements 2.5, 4.1, 4.2**

**Property 8: Profile Discovery**
*For any* system state, the profile validation function should correctly identify all users who lack corresponding profiles
**Validates: Requirements 3.1**

**Property 9: Batch Profile Creation**
*For any* set of users without profiles, the batch creation function should successfully create profiles for all users or report specific failures
**Validates: Requirements 3.2**

**Property 10: Comprehensive Logging**
*For any* profile repair operation, all actions taken should be logged with sufficient detail for debugging and auditing
**Validates: Requirements 3.3**

**Property 11: Profile Validation Accuracy**
*For any* system state, profile validation should correctly identify all inconsistencies between auth users and profiles
**Validates: Requirements 3.4**

**Property 12: Validation Reporting**
*For any* profile validation run, when issues are found, a detailed report should be generated containing all identified problems
**Validates: Requirements 3.5**

**Property 13: Error Classification**
*For any* profile-related error, the system should correctly classify it as temporary or permanent and provide appropriate user guidance
**Validates: Requirements 4.5, 4.4**

**Property 14: Role Assignment Validation**
*For any* role assignment operation, only valid system roles should be accepted, with invalid roles being rejected
**Validates: Requirements 5.2**

**Property 15: Role Assignment Fallback**
*For any* failed role assignment, the system should default to 'artisan' role and log the failure details
**Validates: Requirements 5.3**

**Property 16: Role Update Functionality**
*For any* administrator role update operation, the changes should be immediately reflected in user permissions without requiring re-authentication
**Validates: Requirements 5.4, 5.5**

<function_calls>
<invoke name="prework">
<parameter name="featureName">user-profile-management

## Error Handling

### Error Categories

1. **Profile Creation Errors**
   - Database connection failures
   - Constraint violations
   - Metadata parsing errors
   - Trigger execution failures

2. **Profile Recovery Errors**
   - Missing authentication context
   - Insufficient permissions
   - Concurrent modification conflicts
   - Data consistency issues

3. **Validation Errors**
   - Invalid role assignments
   - Missing required fields
   - Data type mismatches
   - Referential integrity violations

### Error Response Strategy

```typescript
interface ErrorResponse {
  type: 'temporary' | 'permanent' | 'user_action_required'
  message: string
  userMessage: string
  adminContact: string
  suggestedActions: string[]
  retryable: boolean
}
```

### Recovery Mechanisms

1. **Automatic Retry**: Up to 3 attempts for transient failures
2. **Graceful Degradation**: Continue with limited functionality when possible
3. **User Notification**: Clear, actionable error messages
4. **Admin Alerting**: Immediate notification for critical failures
5. **Audit Logging**: Comprehensive error tracking for debugging

## Testing Strategy

### Dual Testing Approach

The system requires both unit testing and property-based testing for comprehensive coverage:

**Unit Tests**: Focus on specific examples, edge cases, and error conditions
- Profile creation with various metadata combinations
- Error handling scenarios with specific failure modes
- Role assignment edge cases
- Database constraint violations

**Property-Based Tests**: Verify universal properties across all inputs
- Profile creation consistency across random user data
- Retry logic behavior with simulated failures
- Metadata propagation accuracy
- Role assignment validation

### Property-Based Testing Configuration

- **Testing Library**: fast-check for TypeScript/JavaScript
- **Minimum Iterations**: 100 per property test
- **Test Tagging**: Each property test must reference its design document property
- **Tag Format**: `Feature: user-profile-management, Property {number}: {property_text}`

### Test Data Generation

```typescript
// Example generators for property-based testing
const userDataGenerator = fc.record({
  email: fc.emailAddress(),
  full_name: fc.option(fc.string()),
  role: fc.option(fc.constantFrom('admin', 'production', 'artisan', 'engineering_clerk'))
})

const authUserGenerator = fc.record({
  id: fc.uuid(),
  email: fc.emailAddress(),
  raw_user_meta_data: fc.object()
})
```

### Integration Testing

- **Database Integration**: Test with real Supabase instances
- **Authentication Flow**: End-to-end signup and login scenarios
- **Concurrent Operations**: Multiple users signing up simultaneously
- **Error Simulation**: Network failures, database timeouts, constraint violations

### Performance Testing

- **Batch Operations**: Profile creation for large user sets
- **Recovery Performance**: Login time impact of profile recovery
- **Database Load**: Profile validation with thousands of users
- **Memory Usage**: Batch repair operations memory consumption