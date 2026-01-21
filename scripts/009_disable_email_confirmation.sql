-- DISABLE EMAIL CONFIRMATION FOR USERNAME-BASED AUTH
-- Since we're using username-based authentication, we don't need email confirmation

-- ============================================================================
-- MANUALLY CONFIRM ALL EXISTING USERS
-- ============================================================================

-- Update all auth users to be email confirmed
UPDATE auth.users 
SET 
  email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
  updated_at = NOW()
WHERE email_confirmed_at IS NULL;

-- ============================================================================
-- VERIFY THE FIX
-- ============================================================================

-- Check all users and their confirmation status
SELECT 
  'USER CONFIRMATION STATUS' as info,
  id,
  email,
  email_confirmed_at,
  created_at,
  raw_user_meta_data->>'username' as username
FROM auth.users
ORDER BY created_at DESC;

-- Count confirmed vs unconfirmed
SELECT 
  'CONFIRMATION SUMMARY' as info,
  COUNT(*) as total_users,
  COUNT(email_confirmed_at) as confirmed_users,
  COUNT(*) - COUNT(email_confirmed_at) as unconfirmed_users
FROM auth.users;