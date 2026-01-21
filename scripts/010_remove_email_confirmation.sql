-- COMPLETELY REMOVE EMAIL CONFIRMATION FROM THE SYSTEM
-- We use admin approval as our security mechanism, not email confirmation

-- ============================================================================
-- CONFIRM ALL EXISTING USERS (NO EMAIL CONFIRMATION NEEDED)
-- ============================================================================

-- Set all users as email confirmed since we don't use email confirmation
UPDATE auth.users 
SET 
  email_confirmed_at = COALESCE(email_confirmed_at, created_at, NOW()),
  updated_at = NOW()
WHERE email_confirmed_at IS NULL;

-- ============================================================================
-- UPDATE SIGNUP FUNCTION TO SKIP EMAIL CONFIRMATION
-- ============================================================================

-- Update the handle_new_user function to ensure users are created as confirmed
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
  
  -- Use metadata email if provided, otherwise use auth email
  user_email := COALESCE(user_email, NEW.email);
  
  -- Ensure the auth user is marked as email confirmed (no email confirmation needed)
  UPDATE auth.users 
  SET 
    email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
    updated_at = NOW()
  WHERE id = NEW.id AND email_confirmed_at IS NULL;
  
  -- Create profile with pending status (admin approval required)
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
    user_email, 
    user_username, 
    user_employee_id, 
    user_full_name, 
    user_phone,
    user_role, 
    'pending',  -- Admin approval required (our security mechanism)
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
-- VERIFY ALL USERS ARE EMAIL CONFIRMED
-- ============================================================================

-- Check that all users are now email confirmed
SELECT 
  'EMAIL CONFIRMATION STATUS' as info,
  COUNT(*) as total_users,
  COUNT(email_confirmed_at) as confirmed_users,
  COUNT(*) - COUNT(email_confirmed_at) as unconfirmed_users
FROM auth.users;

-- Show any users that are still not confirmed (should be 0)
SELECT 
  'UNCONFIRMED USERS' as info,
  id,
  email,
  created_at,
  raw_user_meta_data->>'username' as username
FROM auth.users
WHERE email_confirmed_at IS NULL;

-- ============================================================================
-- SHOW CURRENT USER STATUS
-- ============================================================================

-- Show all users with their auth and profile status
SELECT 
  'USER STATUS SUMMARY' as info,
  au.email,
  au.email_confirmed_at IS NOT NULL as email_confirmed,
  au.raw_user_meta_data->>'username' as username,
  p.approval_status,
  p.role,
  p.created_at
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
ORDER BY au.created_at DESC;

-- ============================================================================
-- SUCCESS MESSAGE
-- ============================================================================

SELECT 
  'EMAIL CONFIRMATION REMOVED' as status,
  'All users are now email confirmed automatically' as message,
  'Admin approval is the only security gate' as security_model;