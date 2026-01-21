# MEGA PAK ZIMBABWE JOB CARD SYSTEM - DATABASE SETUP

## Overview
This directory contains all the SQL scripts needed to set up the complete Mega Pak Zimbabwe Job Card System database with username-based authentication and admin approval workflow.

## Prerequisites
- PostgreSQL 13+ with Supabase extensions
- Access to Supabase dashboard or PostgreSQL command line
- Admin privileges to create tables, functions, and policies

## Installation Order

**IMPORTANT**: Run these scripts in the exact order listed below:

### 0. Fix Existing Constraints (If Needed)
```sql
-- Run: scripts/000_fix_constraints.sql
-- ONLY run this if you already created tables and are getting NOT NULL constraint errors
-- This fixes existing tables to make created_by and performed_by nullable
-- Estimated time: 10 seconds
```

### 1. Database Schema
```sql
-- Run: scripts/001_database_schema.sql
-- Creates all tables, indexes, and constraints
-- Estimated time: 2-3 minutes
```

### 2. Functions and Triggers
```sql
-- Run: scripts/002_functions_and_triggers.sql
-- Creates all database functions, triggers, and stored procedures
-- Estimated time: 1-2 minutes
```

### 3. Security Policies
```sql
-- Run: scripts/003_security_policies.sql
-- Enables Row Level Security and creates all policies
-- Estimated time: 1-2 minutes
```

### 4. Seed Data (Optional)
```sql
-- Run: scripts/004_seed_data.sql
-- Populates database with sample machines, inventory, jobs, and notifications
-- NOTE: Does NOT create user profiles (they must be created through auth)
-- Estimated time: 30 seconds
```

## Installation Methods

### Method 1: Supabase Dashboard
1. Open your Supabase project dashboard
2. Go to SQL Editor
3. Copy and paste each script content
4. Run scripts in order (001 → 002 → 003 → 004)
5. Check for any errors in the output

### Method 2: Command Line (psql)
```bash
# Connect to your database
psql "postgresql://[username]:[password]@[host]:[port]/[database]"

# Run scripts in order
\i scripts/001_database_schema.sql
\i scripts/002_functions_and_triggers.sql
\i scripts/003_security_policies.sql
\i scripts/004_seed_data.sql
```

### Method 3: Supabase CLI
```bash
# Make sure you're in the project root
supabase db reset

# Or run individual migrations
supabase db push
```

## Verification

After running all scripts, verify the installation:

```sql
-- Check tables were created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Check sample data (if seed script was run)
SELECT 
  'profiles' as table_name, COUNT(*) as count FROM public.profiles
UNION ALL
SELECT 'machines', COUNT(*) FROM public.machines
UNION ALL
SELECT 'inventory', COUNT(*) FROM public.inventory
UNION ALL
SELECT 'jobs', COUNT(*) FROM public.jobs;

-- Check functions were created
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_type = 'FUNCTION'
ORDER BY routine_name;
```

## Sample Login Credentials

**IMPORTANT**: The seed data script does NOT create user profiles because they must be created through Supabase Auth first. Instead, you should:

1. **Create your first admin user** through the signup page
2. **Manually approve the first admin** in the database
3. **Use the admin interface** to approve other users

### Creating Your First Admin User

1. Go to your app's signup page
2. Register with these details:
   - **Username**: `admin_john`
   - **Employee ID**: `ADM001`
   - **Full Name**: `John Administrator`
   - **Phone**: `+263 77 123 4567`
   - **Email**: `john.admin@megapak.co.zw` (optional)

3. After signup, manually approve the user in your database:
```sql
-- Find the user ID from the auth.users table
SELECT id, email FROM auth.users WHERE email LIKE '%john.admin%';

-- Update their profile to admin and approved status
UPDATE public.profiles 
SET role = 'admin', approval_status = 'approved', approved_at = NOW()
WHERE id = '[USER_ID_FROM_ABOVE]';
```

4. Now you can login as admin and approve other users through the UI!

### Test User Registration Flow

After setting up your first admin, test the complete workflow:
1. Register new users through the signup page
2. Login as admin to see pending approvals
3. Approve/reject users through the admin interface
4. Test login with approved users

## Key Features Included

### ✅ Username-Based Authentication
- No email requirement for login
- Unique username system with validation
- Email is optional for notifications

### ✅ Admin Approval System
- All new registrations require admin approval
- Approval/rejection workflow with reasons
- Notification system for admins

### ✅ Complete Job Card System
- Digital job cards with step-by-step tracking
- Machine and inventory management
- Maintenance scheduling
- Role-based access control

### ✅ Security Features
- Row Level Security (RLS) enabled
- Role-based permissions
- Audit logging
- Data validation and constraints

## Troubleshooting

### Common Issues

1. **Permission Errors**
   - Ensure you have admin privileges
   - Check if RLS is properly configured

2. **Function Not Found Errors**
   - Make sure scripts are run in correct order
   - Verify functions were created successfully

3. **Foreign Key Constraint Errors**
   - Check if all tables were created
   - Verify seed data references valid IDs

4. **Authentication Issues**
   - Remember: login uses username, not email
   - Check user approval status
   - Verify password is correct

### Getting Help

If you encounter issues:
1. Check the Supabase logs for detailed error messages
2. Verify each script completed without errors
3. Ensure all prerequisites are met
4. Check that the frontend is configured for username authentication

## Next Steps

After successful database setup:
1. Update your frontend environment variables
2. Test the authentication flow
3. Verify role-based access works
4. Test the admin approval workflow
5. Create your first real users and jobs

## Database Schema Overview

The system includes these main components:
- **User Management**: Profiles, approvals, notifications
- **Asset Management**: Machines, inventory, maintenance schedules
- **Work Management**: Jobs, job steps, assignments
- **System Management**: Audit logs, system notifications
- **Security**: RLS policies, role-based access

All tables are properly indexed for performance and include comprehensive audit trails.