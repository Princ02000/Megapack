-- MANUAL ADMIN SETUP SCRIPT
-- Use this to check existing users and manually approve an admin

-- ============================================================================
-- CHECK EXISTING USERS AND PROFILES
-- ============================================================================

-- Check all auth users
SELECT 
  'AUTH USERS' as table_name,
  id,
  email,
  email_confirmed_at,
  created_at,
  raw_user_meta_data->>'username' as usernaacme_from_metadata
FROM auth.users 
ORDER BY created_at DESC;

-- Check all profiles
SELECT 
  'PROFILES' as table_name,
  id,
  username,
  employee_id,
  email,
  full_name,
  phone,
  role,
  approval_status,
  created_at
FROM public.profiles 
ORDER BY created_at DESC;

-- ============================================================================
-- MANUAL ADMIN APPROVAL
-- ============================================================================

-- STEP 1: Find the user you want to make admin (replace the email/username)
-- Look at the results above and find your user

-- STEP 2: Update a user to be admin and approved
-- REPLACE 'your-username-here' with the actual username from the results above
UPDATE public.profiles 
SET 
  role = 'admin',
  approval_status = 'approved',
  approved_at = NOW(),
  approved_by = id  -- Self-approved for bootstrap
WHERE username = 'your-username-here';  -- CHANGE THIS TO YOUR USERNAME

-- STEP 3: Verify the update worked
SELECT 
  'UPDATED ADMIN' as info,
  username,
  role,
  approval_status,
  approved_at
FROM public.profiles 
WHERE role = 'admin' AND approval_status = 'approved';

-- ============================================================================
-- CHECK PENDING USERS (should work after admin is approved)
-- ============================================================================

SELECT 
  'PENDING USERS' as info,
  username,
  employee_id,
  full_name,
  role,
  approval_status,
  created_at
FROM public.profiles 
WHERE approval_status = 'pending'
ORDER BY created_at DESC;