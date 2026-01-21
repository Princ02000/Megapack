# Fresh Database Installation Guide

This guide provides a complete fresh installation of the Mega Pak Zimbabwe Job Card System with username-based authentication and admin approval.

## 🚨 WARNING
These scripts will **DELETE ALL EXISTING DATA**. Make sure you have a backup if you need to preserve any data.

## 📋 Installation Steps

### Step 1: Drop Everything (Clean Slate)
```sql
-- Run in Supabase SQL Editor
-- Copy and paste the entire content of scripts/000_drop_everything.sql
```
This will remove all existing tables, functions, triggers, and policies.

### Step 2: Create Fresh Schema
```sql
-- Run in Supabase SQL Editor
-- Copy and paste the entire content of scripts/001_fresh_schema_with_username_auth.sql
```
This creates the complete database schema with:
- Username-based authentication
- Admin approval system
- All necessary tables, functions, and triggers
- Proper RLS policies for security

### Step 3: Create Sample Users
```sql
-- Run in Supabase SQL Editor
-- Copy and paste the entire content of scripts/002_create_admin_user.sql
```
This creates sample user profiles for testing:
- `admin` - System Administrator
- `production_manager` - Production Manager
- `john_artisan` - Sample Artisan
- `eng_clerk` - Engineering Clerk

### Step 4: Add Sample Data (Optional)
```sql
-- Run in Supabase SQL Editor
-- Copy and paste the entire content of scripts/003_sample_data.sql
```
This adds sample data for testing:
- Machines and equipment
- Inventory items
- Sample jobs and job steps

### Step 5: Test the System
```sql
-- Run in Supabase SQL Editor
-- Copy and paste the entire content of scripts/004_test_system.sql
```
This runs comprehensive tests to verify everything is working correctly.

## 🔐 Create Auth Users

After running the database scripts, you need to create corresponding auth users in Supabase:

1. Go to your Supabase dashboard
2. Navigate to Authentication > Users
3. Create users with these details:

| Username | Email | Role | Status |
|----------|-------|------|--------|
| admin | admin@megapak.local | admin | approved |
| production_manager | production@megapak.local | production | approved |
| john_artisan | john@megapak.local | artisan | approved |
| eng_clerk | clerk@megapak.local | engineering_clerk | approved |

Set passwords for each user. The profiles will be automatically linked when they sign in.

## 🎯 What's Included

### Database Schema:
- ✅ **profiles** - User profiles with username authentication
- ✅ **jobs** - Digital job cards with tracking
- ✅ **job_steps** - Individual job steps and progress
- ✅ **machines** - Equipment and machinery tracking
- ✅ **inventory** - Parts and materials management
- ✅ **user_approval_notifications** - Admin notification system

### Key Features:
- ✅ **Username Authentication** - Login with username instead of email
- ✅ **Admin Approval System** - All new users require admin approval
- ✅ **Employee Verification** - Employee ID linking for security
- ✅ **Job Code System** - Unique job codes for SMS authentication
- ✅ **Role-Based Access** - Different permissions for each role
- ✅ **Audit Trail** - Complete logging of approvals and actions

### Security:
- ✅ **Row Level Security (RLS)** - Comprehensive access control
- ✅ **Approval-Based Access** - Only approved users can access resources
- ✅ **Admin Controls** - Full user management capabilities
- ✅ **Secure Functions** - All functions use SECURITY DEFINER

## 🧪 Testing the System

### Test New User Registration:
1. Go to `/auth/sign-up` in your frontend
2. Register a new user with username and employee ID
3. Check that user appears as 'pending' in admin dashboard

### Test Admin Approval:
1. Login as admin user
2. Go to `/protected/admin/user-approvals`
3. Approve or reject the pending user
4. Verify status changes in database

### Test Username Login:
1. Go to `/auth/login`
2. Login with approved username and password
3. Verify role-based redirection works

## 🔧 Customization

### Adding New Roles:
1. Update the CHECK constraint in profiles table
2. Add new role to frontend type definitions
3. Update RLS policies as needed

### Modifying Approval Process:
1. Update the `approve_user` function
2. Modify notification triggers
3. Adjust frontend approval interface

### Adding New Tables:
1. Create table with proper RLS policies
2. Add approval-based access controls
3. Update relevant functions and triggers

## 📊 Database Structure

```
profiles (users with username auth)
├── jobs (digital job cards)
│   └── job_steps (individual tasks)
├── machines (equipment tracking)
├── inventory (parts management)
└── user_approval_notifications (admin alerts)
```

## 🚀 Production Deployment

### Before Going Live:
1. ✅ Run all installation scripts
2. ✅ Test all functionality thoroughly
3. ✅ Create real admin users
4. ✅ Configure email notifications (optional)
5. ✅ Set up backup procedures
6. ✅ Deploy frontend with updated code

### Security Checklist:
- ✅ All RLS policies are active
- ✅ Admin users are properly configured
- ✅ Service role key is secure
- ✅ Database backups are configured
- ✅ Environment variables are set

## 🆘 Troubleshooting

### Common Issues:

**Script Execution Errors:**
- Ensure you have proper database permissions
- Run scripts in the correct order
- Check for any existing data conflicts

**Authentication Issues:**
- Verify auth users exist in Supabase Auth
- Check that profiles have 'approved' status
- Ensure usernames match between auth and profiles

**Permission Errors:**
- Verify RLS policies are active
- Check user approval status
- Ensure admin users have correct role

### Getting Help:
1. Check the test script output for specific errors
2. Review Supabase logs for detailed error messages
3. Verify all environment variables are set correctly
4. Check browser console for frontend errors

## ✅ Success Criteria

Your installation is successful when:
- ✅ All test scripts pass without errors
- ✅ You can register new users (they appear as pending)
- ✅ Admin can approve/reject users
- ✅ Approved users can login with username
- ✅ Role-based access works correctly
- ✅ Job management functions properly

## 📝 Notes

- The system uses username as the primary identifier
- Email is optional but recommended for notifications
- All new registrations require admin approval
- Existing data will be lost when dropping tables
- Sample data is provided for testing purposes

This fresh installation provides a clean, secure, and fully functional username-based authentication system with comprehensive user management capabilities.