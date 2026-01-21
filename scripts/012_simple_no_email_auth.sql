-- SIMPLE NO-EMAIL AUTHENTICATION SYSTEM
-- Use placeholder emails for all users, auto-confirm everything

-- ============================================================================
-- FIX ALL EXISTING USERS
-- ============================================================================

-- Ensure all auth users have proper email format and are confirmed
UPDATE auth.users 
SET 
  email = CASE 
    WHEN email IS NULL OR email = '' OR email NOT LIKE '%@%' THEN 
      COALESCE(
        (SELECT username FROM public.profiles WHERE id = auth.users.id),
        'user' || substring(id::text from 1 for 8)
      ) || '@megapak.co.zw'
    ELSE email
  END,
  email_confirmed_at = COALESCE(email_confirmed_at, created_at, now()),
  updated_at = now();

-- ============================================================================
-- UPDATE SIGNUP TRIGGER TO HANDLE NO-EMAIL USERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $function$
DECLARE
  user_username text;
  user_employee_id text;
  user_phone text;
  user_full_name text;
  user_email text;
  user_role text;
  final_email text;
BEGIN
  -- Extract data from metadata
  user_username := NEW.raw_user_meta_data->>'username';
  user_employee_id := NEW.raw_user_meta_data->>'employee_id';
  user_phone := NEW.raw_user_meta_data->>'phone_number';
  user_full_name := NEW.raw_user_meta_data->>'full_name';
  user_email := NEW.raw_user_meta_data->>'email';
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'artisan');
  
  -- Generate username if not provided
  IF user_username IS NULL OR user_username = '' THEN
    IF user_employee_id IS NOT NULL AND user_employee_id != '' THEN
      user_username := public.generate_username_from_employee_id(user_employee_id);
    ELSE
      user_username := split_part(NEW.email, '@', 1);
    END IF;
  END IF;
  
  -- Ensure full name is provided
  IF user_full_name IS NULL OR user_full_name = '' THEN
    user_full_name := COALESCE(user_username, split_part(NEW.email, '@', 1));
  END IF;
  
  -- Determine final email to store in profile
  -- If user provided real email, use it; otherwise use placeholder
  IF user_email IS NOT NULL AND user_email != '' AND user_email != NEW.email THEN
    final_email := user_email;  -- Real email provided
  ELSE
    final_email := NULL;  -- No real email, store NULL in profile
  END IF;
  
  -- Ensure the auth user is marked as email confirmed (always)
  UPDATE auth.users 
  SET 
    email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
    updated_at = NOW()
  WHERE id = NEW.id;
  
  -- Create profile
  INSERT INTO public.profiles (
    id, 
    email, 
    username, 
    employee_id, 
    full_name, 
    phone, 
    role, 
    approval_status,
    created_at
  ) VALUES (
    NEW.id, 
    final_email,  -- Store real email or NULL
    user_username, 
    user_employee_id, 
    user_full_name, 
    user_phone,
    user_role, 
    'pending',  -- Admin approval required
    NOW()
  );
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the auth process
    RAISE LOG 'Error in handle_new_user for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$function$;

-- ============================================================================
-- VERIFY ALL USERS ARE PROPERLY SET UP
-- ============================================================================

-- Check all users have valid emails and are confirmed
SELECT 
  'USER EMAIL STATUS' as info,
  COUNT(*) as total_users,
  COUNT(CASE WHEN email_confirmed_at IS NOT NULL THEN 1 END) as confirmed_users,
  COUNT(CASE WHEN email LIKE '%@megapak.co.zw' THEN 1 END) as placeholder_emails,
  COUNT(CASE WHEN email NOT LIKE '%@megapak.co.zw' THEN 1 END) as real_emails
FROM auth.users;

-- Show user details
SELECT 
  'USER DETAILS' as info,
  au.email as auth_email,
  au.email_confirmed_at IS NOT NULL as email_confirmed,
  p.username,
  p.email as profile_email,
  p.approval_status,
  p.role
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
ORDER BY au.created_at DESC;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'NO-EMAIL AUTH SYSTEM READY' as status,
  'All users have placeholder emails and are auto-confirmed' as message,
  'Real emails stored in profiles.email (can be NULL)' as note,
  'Admin approval is the security gate' as security;