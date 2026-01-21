# Username-Based Authentication System with Admin Approval

## Overview

The system has been updated from email-based authentication to username-based authentication with mandatory admin approval for new users. This provides better security and control over user access.

## Key Changes Made

### 1. Database Schema Updates (`scripts/username_auth_migration.sql`)

**New Columns Added to `profiles` table:**
- `username` - Unique username for login (replaces email as primary identifier)
- `employee_id` - Company employee ID for verification
- `approval_status` - 'pending', 'approved', or 'rejected'
- `approved_by` - Admin who approved/rejected the user
- `approved_at` - Timestamp of approval/rejection
- `rejection_reason` - Reason for rejection (if applicable)

**New Functions:**
- `generate_username_from_employee_id()` - Auto-generates usernames from employee IDs
- `approve_user()` - Admin function to approve/reject users
- `is_username_available()` - Check username availability
- `update_username()` - Update username with validation

**New Tables:**
- `user_approval_notifications` - Notifications for admins about new registrations

**New Views:**
- `pending_user_approvals` - View for admins to see users awaiting approval

### 2. Authentication Pages Updates

**Login Page (`app/auth/login/page.tsx`):**
- Changed from email input to username input
- Added username-to-email lookup before authentication
- Added approval status check before allowing login
- Updated error messages and user feedback

**Sign-up Page (`app/auth/sign-up/page.tsx`):**
- Added username field with real-time availability checking
- Made email optional (but recommended)
- Added employee ID field (required)
- Added approval process explanation
- Updated form validation

**New Success Page (`app/auth/sign-up-success/page.tsx`):**
- Explains the approval process to new users
- Sets proper expectations about wait times
- Provides clear next steps

### 3. Admin Management System

**User Approvals Page (`app/protected/admin/user-approvals/page.tsx`):**
- Complete admin interface for managing user approvals
- Shows pending users with all relevant information
- Approve/reject functionality with reason tracking
- Real-time updates and notifications

**Admin Dashboard Updates (`app/protected/admin/page.tsx`):**
- Added link to user approvals page
- Updated user management section

### 4. Components and Utilities

**Username Checker (`components/username-checker.tsx`):**
- Real-time username availability checking
- Visual feedback (green checkmark, red X)
- Format validation
- Debounced API calls for performance

**Type Definitions (`lib/types/profile.ts`):**
- Updated Profile interface with new fields
- Added PendingUser interface
- Added ApprovalAction interface
- Updated authentication-related types

**API Updates (`app/api/auth/create-profile/route.ts`):**
- Updated to handle username-based profile creation
- Added approval status initialization
- Enhanced error handling

### 5. Security Improvements

**Row Level Security (RLS) Updates:**
- Only approved users can access most resources
- Admins can view all profiles for management
- Pending users can only see their own profile
- Enhanced job access policies

**Audit Trail:**
- All approvals/rejections are logged with admin details
- Timestamps for all approval actions
- Rejection reasons are stored and can be reviewed

## New User Flow

### For New Users:
1. **Registration:** User provides username, employee ID, full name, phone, and optional email
2. **Username Validation:** Real-time checking for availability and format
3. **Account Creation:** Account created with 'pending' status
4. **Notification:** Admin receives notification of new registration
5. **Waiting:** User sees success page explaining approval process
6. **Approval:** Admin reviews and approves/rejects the account
7. **Access:** Once approved, user can login with username and password

### For Admins:
1. **Notification:** Receive notification when new users register
2. **Review:** Access `/protected/admin/user-approvals` to see pending users
3. **Verification:** Review employee ID, contact information, and other details
4. **Decision:** Approve or reject with optional reason
5. **Tracking:** All decisions are logged for audit purposes

## Security Benefits

1. **Admin Control:** All new users must be approved by administrators
2. **Employee Verification:** Employee ID links accounts to company records
3. **Username Security:** Usernames are more secure than email-based login
4. **Audit Trail:** Complete logging of all approval decisions
5. **Access Control:** Unapproved users cannot access system resources

## Migration Guide

See `scripts/run_username_migration.md` for detailed migration instructions.

## Key Features

### Username System:
- 3-20 characters, alphanumeric and underscores only
- Real-time availability checking
- Auto-generation from employee ID if needed
- Unique constraint enforcement

### Approval System:
- Pending status for all new registrations
- Admin dashboard for approval management
- Rejection with reason tracking
- Notification system for admins

### Backward Compatibility:
- Existing users can be migrated with auto-generated usernames
- Email field maintained for notifications (optional)
- Existing authentication flow preserved for approved users

## Files Modified/Created

### New Files:
- `scripts/username_auth_migration.sql`
- `scripts/run_username_migration.md`
- `app/auth/sign-up-success/page.tsx`
- `app/protected/admin/user-approvals/page.tsx`
- `components/username-checker.tsx`
- `USERNAME_AUTH_SYSTEM_SUMMARY.md`

### Modified Files:
- `app/auth/login/page.tsx`
- `app/auth/sign-up/page.tsx`
- `app/protected/admin/page.tsx`
- `app/api/auth/create-profile/route.ts`
- `lib/types/profile.ts`

## Next Steps

1. **Run Migration:** Execute the database migration script
2. **Test System:** Verify all functionality works as expected
3. **Train Admins:** Ensure administrators know how to use the approval system
4. **Update Documentation:** Update user guides and training materials
5. **Monitor:** Watch for any issues during the transition period

## Support and Troubleshooting

Common issues and solutions are documented in `scripts/run_username_migration.md`. The system includes comprehensive error handling and user feedback to minimize confusion during the transition.

The new system provides enhanced security while maintaining ease of use for both regular users and administrators.