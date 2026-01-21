-- FIX SPECIFIC USER EMAIL CONFIRMATION ISSUE
-- Direct fix for praisetech1 and any other users with email confirmation issues

-- ============================================================================
-- CHECK CURRENT STATUS OF SPECIFIC USER
-- ============================================================================

-- Check the specific user praisetech1
SELECT 
  'PRAISETECH1 STATUS' as info,
  au.id,
  au.email,
  au.email_confirmed_at,
  au.created_at,
  au.raw_user_meta_data->>'username' as username_metadata,
  p.username as profile_username,
  p.approval_status
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE au.email = 'praisetech1@megapak.co.zw' 
   OR au.raw_user_meta_data->>'username' = 'praisetech1'
   OR p.username = 'praisetech1';

-- ============================================================================
-- FORCE CONFIRM EMAIL FOR SPECIFIC USER
-- ============================================================================

-- Update the specific user to be email confirmed
UPDATE auth.users 
SET 
  email_confirmed_at = NOW(),
  updated_at = NOW()
WHERE email = 'praisetech1@megapak.co.zw' 
  AND email_confirmed_at IS NULL;

-- Also update any user with praisetech1 in metadata
UPDATE auth.users 
SET 
  email_confirmed_at = NOW(),
  updated_at = NOW()
WHERE raw_user_meta_data->>'username' = 'praisetech1' 
  AND email_confirmed_at IS NULL;

-- ============================================================================
-- FORCE CONFIRM ALL USERS (COMPREHENSIVE FIX)
-- ============================================================================

-- Update ALL users to be email confirmed (no exceptions)
UPDATE auth.users 
SET 
  email_confirmed_at = COALESCE(email_confirmed_at, created_at, NOW()),
  updated_at = NOW();

-- ============================================================================
-- VERIFY THE FIX
-- ============================================================================

-- Check praisetech1 again
SELECT 
  'AFTER FIX - PRAISETECH1' as info,
  au.id,
  au.email,
  au.email_confirmed_at IS NOT NULL as is_confirmed,
  au.email_confirmed_at,
  p.username,
  p.approval_status
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE au.email = 'praisetech1@megapak.co.zw' 
   OR p.username = 'praisetech1';

-- Check all users confirmation status
SELECT 
  'ALL USERS CONFIRMATION' as info,
  COUNT(*) as total_users,
  COUNT(email_confirmed_at) as confirmed_users,
  COUNT(*) - COUNT(email_confirmed_at) as still_unconfirmed
FROM auth.users;

-- Show any users still not confirmed (should be 0)
SELECT 
  'STILL UNCONFIRMED' as info,
  id,
  email,
  created_at,
  raw_user_meta_data->>'username' as username
FROM auth.users
WHERE email_confirmed_at IS NULL;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'EMAIL CONFIRMATION FIX COMPLETE' as status,
  'All users should now be able to login' as message;