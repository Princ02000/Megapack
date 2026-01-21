# Step-by-Step Migration Guide

Follow these steps to migrate your system to username-based authentication:

## Step 1: Backup Your Database
Before running any migration, create a backup of your current database.

## Step 2: Run the Migration Script
1. Open your Supabase dashboard
2. Go to the SQL Editor
3. Copy the entire content of `scripts/username_auth_migration_fixed.sql`
4. Paste it into the SQL Editor
5. Click "Run" to execute the migration

## Step 3: Verify the Migration
1. Copy the content of `scripts/test_username_migration.sql`
2. Paste it into the SQL Editor
3. Run it to verify everything was created correctly

## Step 4: Auto-approve Existing Users (Optional)
If you have existing users, run this SQL to auto-approve them:

```sql
-- Auto-approve existing users
UPDATE public.profiles 
SET approval_status = 'approved', 
    approved_at = NOW()
WHERE approval_status = 'pending' 
  AND created_at < NOW() - INTERVAL '1 hour';

-- Generate usernames for existing users
UPDATE public.profiles 
SET username = COALESCE(
  username, 
  CASE 
    WHEN employee_id IS NOT NULL THEN public.generate_username_from_employee_id(employee_id)
    ELSE split_part(email, '@', 1)
  END
)
WHERE username IS NULL;
```

## Step 5: Test the System
1. Try registering a new user at `/auth/sign-up`
2. Login as an admin and go to `/protected/admin/user-approvals`
3. Approve the new user
4. Test login with the approved username

## Troubleshooting

### If you get function errors:
Make sure you're using the fixed migration script (`username_auth_migration_fixed.sql`) which properly defines all functions with the `public.` schema prefix.

### If policies fail:
The script drops existing policies before creating new ones, so this should not be an issue.

### If you need to rollback:
```sql
-- Remove new columns (WARNING: This will lose data)
ALTER TABLE public.profiles 
DROP COLUMN IF EXISTS username,
DROP COLUMN IF EXISTS employee_id,
DROP COLUMN IF EXISTS approval_status,
DROP COLUMN IF EXISTS approved_by,
DROP COLUMN IF EXISTS approved_at,
DROP COLUMN IF EXISTS rejection_reason;

-- Drop notification table
DROP TABLE IF EXISTS public.user_approval_notifications;

-- Drop functions
DROP FUNCTION IF EXISTS public.generate_username_from_employee_id;
DROP FUNCTION IF EXISTS public.approve_user;
DROP FUNCTION IF EXISTS public.is_username_available;
DROP FUNCTION IF EXISTS public.update_username;
DROP FUNCTION IF EXISTS public.notify_admins_new_user;
```

## What the Migration Does

1. **Adds new columns** to the profiles table for username-based auth
2. **Creates utility functions** for username management
3. **Updates RLS policies** to require approval for access
4. **Creates notification system** for admin alerts
5. **Updates triggers** to handle new user registration flow
6. **Maintains backward compatibility** with existing data

The migration is designed to be safe and reversible if needed.