-- FIX PROFILE CREATION ISSUE
-- Users are created in auth.users but profiles are not being created

-- ============================================================================
-- CHECK CURRENT SITUATION
-- ============================================================================

-- Check auth users vs profiles
SELECT 
  'AUTH USERS COUNT' as info,
  COUNT(*) as count
FROM auth.users;

SELECT 
  'PROFILES COUNT' as info,
  COUNT(*) as count
FROM public.profiles;

-- Show auth users without profiles
SELECT 
  'USERS WITHOUT PROFILES' as info,
  au.id,
  au.email,
  au.created_at,
  au.raw_user_meta_data->>'username' as username_metadata,
  au.raw_user_meta_data->>'full_name' as fullname_metadata
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE p.id IS NULL
ORDER BY au.created_at DESC;

-- ============================================================================
-- CHECK IF TRIGGER EXISTS
-- ============================================================================

SELECT 
  'TRIGGER CHECK' as info,
  trigger_name,
  event_manipulation,
  action_statement
FROM information_schema.triggers 
WHERE trigger_name = 'on_auth_user_created';

-- ============================================================================
-- RECREATE THE TRIGGER (in case it's missing or broken)
-- ============================================================================

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Recreate the function (improved version)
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
  -- Log the trigger execution
  RAISE LOG 'handle_new_user triggered for user: %', NEW.id;
  
  -- Extract data from metadata
  user_username := NEW.raw_user_meta_data->>'username';
  user_employee_id := NEW.raw_user_meta_data->>'employee_id';
  user_phone := NEW.raw_user_meta_data->>'phone_number';
  user_full_name := NEW.raw_user_meta_data->>'full_name';
  user_email := NEW.raw_user_meta_data->>'email';
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'artisan');
  
  -- Generate username from employee_id if username not provided
  IF user_username IS NULL OR user_username = '' THEN
    IF user_employee_id IS NOT NULL AND user_employee_id != '' THEN
      user_username := public.generate_username_from_employee_id(user_employee_id);
    ELSE
      -- Fallback: generate from email
      user_username := split_part(NEW.email, '@', 1);
    END IF;
  END IF;
  
  -- Ensure full name is provided
  IF user_full_name IS NULL OR user_full_name = '' THEN
    user_full_name := COALESCE(user_username, split_part(NEW.email, '@', 1));
  END IF;
  
  -- Use metadata email if provided, otherwise use auth email
  user_email := COALESCE(user_email, NEW.email);
  
  -- Insert profile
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
    'pending',
    NOW()
  );
  
  RAISE LOG 'Profile created successfully for user: % with username: %', NEW.id, user_username;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log detailed error but don't fail the auth process
    RAISE LOG 'Error creating profile for user %: % - %', NEW.id, SQLERRM, SQLSTATE;
    RETURN NEW;
END;
$function$;

-- Recreate the trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- MANUALLY CREATE PROFILES FOR EXISTING AUTH USERS
-- ============================================================================

-- Create profiles for existing auth users who don't have profiles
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
)
SELECT 
  au.id,
  COALESCE(au.raw_user_meta_data->>'email', au.email) as email,
  COALESCE(
    au.raw_user_meta_data->>'username', 
    split_part(au.email, '@', 1)
  ) as username,
  au.raw_user_meta_data->>'employee_id' as employee_id,
  COALESCE(
    au.raw_user_meta_data->>'full_name',
    au.raw_user_meta_data->>'username',
    split_part(au.email, '@', 1)
  ) as full_name,
  au.raw_user_meta_data->>'phone_number' as phone,
  COALESCE(au.raw_user_meta_data->>'role', 'artisan') as role,
  'pending' as approval_status,
  au.created_at
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE p.id IS NULL;

-- ============================================================================
-- VERIFY THE FIX
-- ============================================================================

-- Check counts after fix
SELECT 
  'AFTER FIX - AUTH USERS' as info,
  COUNT(*) as count
FROM auth.users;

SELECT 
  'AFTER FIX - PROFILES' as info,
  COUNT(*) as count
FROM public.profiles;

-- Show all profiles with their status
SELECT 
  'ALL PROFILES' as info,
  username,
  employee_id,
  full_name,
  role,
  approval_status,
  created_at
FROM public.profiles
ORDER BY created_at DESC;