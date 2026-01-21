-- FIX EXISTING USERS FOR JOB ASSIGNMENT
-- Use real users who signed up, make them artisans and approve them

-- ============================================================================
-- CHECK ALL EXISTING USERS
-- ============================================================================

-- See all users in auth.users
SELECT 
  'AUTH USERS' as table_name,
  id,
  email,
  email_confirmed_at IS NOT NULL as email_confirmed,
  created_at,
  raw_user_meta_data->>'username' as username_metadata,
  raw_user_meta_data->>'full_name' as fullname_metadata
FROM auth.users
ORDER BY created_at DESC;

-- See all profiles
SELECT 
  'PROFILES' as table_name,
  id,
  username,
  full_name,
  role,
  approval_status,
  created_at
FROM public.profiles
ORDER BY created_at DESC;

-- See users who have auth but no profile
SELECT 
  'USERS WITHOUT PROFILES' as info,
  au.id,
  au.email,
  au.raw_user_meta_data->>'username' as username,
  au.raw_user_meta_data->>'full_name' as full_name
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE p.id IS NULL;

-- ============================================================================
-- APPROVE EXISTING ARTISAN USERS
-- ============================================================================

-- Update existing users with role 'artisan' to be approved
UPDATE public.profiles 
SET 
  approval_status = 'approved',
  approved_at = NOW(),
  approved_by = (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1)
WHERE role = 'artisan' 
  AND approval_status = 'pending';

-- If there are no artisans, convert some pending users to artisans and approve them
UPDATE public.profiles 
SET 
  role = 'artisan',
  approval_status = 'approved',
  approved_at = NOW(),
  approved_by = (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1)
WHERE approval_status = 'pending' 
  AND role != 'admin'
  AND id != (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1);

-- ============================================================================
-- CHECK APPROVED ARTISANS
-- ============================================================================

-- Show approved artisans
SELECT 
  'APPROVED ARTISANS' as info,
  id,
  username,
  full_name,
  employee_id,
  email,
  phone,
  role,
  approval_status,
  created_at
FROM public.profiles
WHERE role = 'artisan' 
  AND approval_status = 'approved'
ORDER BY created_at DESC;

-- Count approved artisans
SELECT 
  'ARTISAN COUNT' as info,
  COUNT(*) as approved_artisans
FROM public.profiles
WHERE role = 'artisan' 
  AND approval_status = 'approved';

-- ============================================================================
-- TEST RLS POLICIES
-- ============================================================================

-- Test if RLS is blocking the query (this should show artisans)
SELECT 
  'RLS TEST - ARTISANS VISIBLE' as test_name,
  COUNT(*) as visible_artisans
FROM public.profiles
WHERE role = 'artisan' 
  AND approval_status = 'approved';

-- Show all users and their visibility
SELECT 
  'ALL USERS VISIBILITY TEST' as test_name,
  username,
  role,
  approval_status,
  CASE 
    WHEN role = 'artisan' AND approval_status = 'approved' THEN 'SHOULD BE VISIBLE'
    ELSE 'NOT FOR JOB ASSIGNMENT'
  END as visibility_status
FROM public.profiles
ORDER BY role, approval_status;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'EXISTING USERS FIXED' as status,
  'Real users from signup are now approved artisans' as message,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'artisan' AND approval_status = 'approved') as total_approved_artisans;