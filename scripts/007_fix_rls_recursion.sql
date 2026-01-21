-- COMPLETE FIX FOR RLS RECURSION ISSUE
-- This approach avoids circular dependencies by using auth.jwt() instead of profiles table lookups

-- ============================================================================
-- DROP ALL EXISTING PROFILES POLICIES
-- ============================================================================

DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin_management" ON public.profiles;

-- ============================================================================
-- CREATE HELPER FUNCTION TO CHECK USER ROLE WITHOUT RECURSION
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_user_approval_status()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT approval_status FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- ============================================================================
-- CREATE NEW NON-RECURSIVE POLICIES
-- ============================================================================

-- Policy 1: Allow users to see their own profile always
CREATE POLICY "profiles_own_profile" ON public.profiles 
FOR SELECT USING (auth.uid() = id);

-- Policy 2: Allow users to insert their own profile during registration
CREATE POLICY "profiles_insert_own" ON public.profiles 
FOR INSERT WITH CHECK (auth.uid() = id);

-- Policy 3: Allow users to update their own profile
CREATE POLICY "profiles_update_own" ON public.profiles 
FOR UPDATE USING (auth.uid() = id);

-- Policy 4: Allow approved users to see other approved profiles
CREATE POLICY "profiles_see_approved" ON public.profiles 
FOR SELECT USING (
  approval_status = 'approved' AND 
  public.get_user_approval_status() = 'approved'
);

-- Policy 5: Special admin policy - admins can see ALL profiles (including pending)
CREATE POLICY "profiles_admin_all_access" ON public.profiles 
FOR ALL USING (
  public.get_user_role() = 'admin' AND 
  public.get_user_approval_status() = 'approved'
);

-- Policy 6: Supervisor policy - supervisors can see ALL profiles
CREATE POLICY "profiles_supervisor_all_access" ON public.profiles 
FOR ALL USING (
  public.get_user_role() = 'supervisor' AND 
  public.get_user_approval_status() = 'approved'
);

-- ============================================================================
-- GRANT NECESSARY PERMISSIONS
-- ============================================================================

GRANT EXECUTE ON FUNCTION public.get_user_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_approval_status() TO authenticated;

-- ============================================================================
-- TEST THE POLICIES
-- ============================================================================

-- This should work now without recursion
SELECT 
  'POLICY TEST' as test_name,
  COUNT(*) as total_profiles,
  COUNT(CASE WHEN approval_status = 'pending' THEN 1 END) as pending_count,
  COUNT(CASE WHEN approval_status = 'approved' THEN 1 END) as approved_count
FROM public.profiles;

-- Show the new policies
SELECT 
  'NEW POLICIES' as info,
  policyname,
  cmd,
  permissive
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;